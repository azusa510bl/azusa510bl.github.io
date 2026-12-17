// 站点全局配置：实际内容存放在 src/data/site.json，可在 /admin 后台「站点设置」中直接修改
import raw from './data/site.json';

type RawSite = {
  title?: string;
  logoTag?: string;
  description?: string;
  statusLabel?: string;
  author?: string;
  url?: string;
  lang?: string;
  pageSize?: number;
  profile?: {
    avatar?: string;
    code?: string;
    status?: string;
    role?: string;
    bio?: string;
    location?: string;
    tags?: string[];
  };
  social?: {
    github?: string;
    email?: string;
  };
};

const data = raw as RawSite;
const rawEmail = (data.social?.email || '').trim();
const rawGithub = (data.social?.github || '').trim();
const candidateUrl = (data.url || '').trim().replace(/\/+$/, '');
let safeUrl = 'https://azusa510bl.github.io';
try {
  if (candidateUrl && /^https?:\/\//i.test(candidateUrl)) {
    new URL(candidateUrl);
    safeUrl = candidateUrl;
  }
} catch {}
const safePageSize = Number(data.pageSize);

export const SITE = {
  title: (data.title || '').trim() || '我的博客',
  logoTag: (data.logoTag || '').trim(),
  description: (data.description || '').trim(),
  statusLabel: (data.statusLabel || '').trim(),
  author: (data.author || '').trim() || '博主',
  url: safeUrl,
  lang: (data.lang || '').trim() || 'zh-CN',
  pageSize: Number.isFinite(safePageSize) && safePageSize >= 1 ? Math.floor(safePageSize) : 8,
  profile: {
    avatar: (data.profile?.avatar || '').trim(),
    code: (data.profile?.code || '').trim(),
    status: (data.profile?.status || '').trim(),
    role: (data.profile?.role || '').trim(),
    bio: (data.profile?.bio || '').trim(),
    location: (data.profile?.location || '').trim(),
    tags: Array.isArray(data.profile?.tags)
      ? data.profile.tags.map((t) => String(t).trim()).filter(Boolean)
      : [],
  },
  social: {
    github: /^https?:\/\//i.test(rawGithub) ? rawGithub : '',
    email: rawEmail ? (rawEmail.startsWith('mailto:') ? rawEmail : `mailto:${rawEmail}`) : '',
  },
};

// 评论系统：Giscus（基于 GitHub Discussions，免费、无需服务器）
export const GISCUS = {
  repo: 'azusa510bl/azusa510bl.github.io',
  repoId: 'R_kgDOWXSxgQ',
  category: 'Announcements',
  categoryId: 'DIC_kwDOWXSxgc4DNtq-',
  mapping: 'pathname',
  lang: 'zh-CN',
};
