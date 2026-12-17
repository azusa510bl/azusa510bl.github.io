// Decap CMS GitHub OAuth 代理（Cloudflare Workers，零依赖）
// 所需环境变量（通过 `wrangler secret put` 或 Cloudflare 控制台设置，切勿写进代码）：
//   GITHUB_CLIENT_ID
//   GITHUB_CLIENT_SECRET
// 可选环境变量（见 wrangler.toml）：
//   ALLOWED_DOMAINS  逗号分隔的允许回调域名，默认 azusa510bl.github.io

const STATE_COOKIE = 'decap_oauth_state';
const ALLOWED_SCOPES = new Set(['repo', 'public_repo']);

function parseDomains(env) {
  return (env.ALLOWED_DOMAINS || 'azusa510bl.github.io')
    .split(',')
    .map((s) => s.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, ''))
    .filter(Boolean);
}

function randomHex(bytes = 24) {
  const buf = new Uint8Array(bytes);
  crypto.getRandomValues(buf);
  return [...buf].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function timingSafeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function getCookie(request, name) {
  const header = request.headers.get('Cookie') || '';
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    if (part.slice(0, idx).trim() === name) return decodeURIComponent(part.slice(idx + 1).trim());
  }
  return '';
}

function safeJson(value) {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

function renderCallback(status, payload, origins) {
  const nonce = randomHex(16);
  const message = `authorization:github:${status}:${JSON.stringify(payload)}`;
  const html = `<!doctype html>
<html lang="zh-CN">
<head><meta charset="utf-8"><title>GitHub 登录</title></head>
<body>
<p>${status === 'success' ? '登录成功，正在返回后台…' : '登录失败，请关闭此窗口后重试。'}</p>
<script nonce="${nonce}">
(function () {
  var allowedOrigins = ${safeJson(origins)};
  var message = ${safeJson(message)};
  if (!window.opener) return;
  window.addEventListener('message', function (e) {
    if (allowedOrigins.indexOf(e.origin) === -1) return;
    window.opener.postMessage(message, e.origin);
    window.close();
  }, false);
  for (var i = 0; i < allowedOrigins.length; i++) {
    window.opener.postMessage('authorizing:github', allowedOrigins[i]);
  }
})();
</script>
</body>
</html>`;

  return new Response(html, {
    status: status === 'success' ? 200 : 400,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'Content-Security-Policy': `default-src 'none'; script-src 'nonce-${nonce}';`,
      'Set-Cookie': `${STATE_COOKIE}=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0`,
    },
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname, searchParams, origin } = url;

    if (request.method !== 'GET') {
      return new Response('Method Not Allowed', { status: 405 });
    }

    if (pathname === '/' || pathname === '') {
      return new Response('Decap CMS GitHub OAuth proxy is running.', {
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      });
    }

    const domains = parseDomains(env);
    const origins = domains.map((d) => `https://${d}`);

    if (pathname === '/auth') {
      const provider = searchParams.get('provider');
      if (provider !== 'github') {
        return new Response('Unsupported provider', { status: 400 });
      }
      const siteId = (searchParams.get('site_id') || '').trim().toLowerCase();
      if (siteId && !domains.includes(siteId)) {
        return new Response('Forbidden site_id', { status: 403 });
      }
      const scope = (searchParams.get('scope') || 'repo').trim();
      if (!ALLOWED_SCOPES.has(scope)) {
        return new Response('Unsupported scope', { status: 400 });
      }
      if (!env.GITHUB_CLIENT_ID) {
        return new Response('Server misconfigured: missing GITHUB_CLIENT_ID', { status: 500 });
      }

      const state = randomHex(24);
      const authUrl = new URL('https://github.com/login/oauth/authorize');
      authUrl.searchParams.set('client_id', env.GITHUB_CLIENT_ID);
      authUrl.searchParams.set('redirect_uri', `${origin}/callback`);
      authUrl.searchParams.set('scope', scope);
      authUrl.searchParams.set('state', state);

      return new Response(null, {
        status: 302,
        headers: {
          Location: authUrl.toString(),
          'Cache-Control': 'no-store',
          'Set-Cookie': `${STATE_COOKIE}=${state}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=600`,
        },
      });
    }

    if (pathname === '/callback') {
      const err = searchParams.get('error');
      if (err) {
        const desc = searchParams.get('error_description') || err;
        return renderCallback('error', { error: err, error_description: desc }, origins);
      }

      const code = searchParams.get('code') || '';
      const state = searchParams.get('state') || '';
      const cookieState = getCookie(request, STATE_COOKIE);
      if (!code || !state || !timingSafeEqual(state, cookieState)) {
        return renderCallback('error', { error: 'invalid_state' }, origins);
      }
      if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET) {
        return renderCallback('error', { error: 'server_misconfigured' }, origins);
      }

      const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          'User-Agent': 'decap-cms-oauth-proxy',
        },
        body: JSON.stringify({
          client_id: env.GITHUB_CLIENT_ID,
          client_secret: env.GITHUB_CLIENT_SECRET,
          code,
          redirect_uri: `${origin}/callback`,
        }),
      });

      if (!tokenRes.ok) {
        return renderCallback('error', { error: `github_http_${tokenRes.status}` }, origins);
      }

      const data = await tokenRes.json();
      if (!data.access_token) {
        return renderCallback(
          'error',
          { error: data.error || 'token_exchange_failed', error_description: data.error_description || '' },
          origins,
        );
      }

      return renderCallback('success', { token: data.access_token, provider: 'github' }, origins);
    }

    return new Response('Not Found', { status: 404 });
  },
};
