import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'posts'>;

/** 拼接站点内链接，自动带上 base 路径（适配 GitHub Pages 子路径部署） */
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');
export function url(path = ''): string {
  return `${BASE}/${path.replace(/^\//, '')}`;
}
/** 去掉 base 后的当前路径 */
export function stripBase(pathname: string): string {
  return BASE && pathname.startsWith(BASE) ? pathname.slice(BASE.length) || '/' : pathname;
}

/** 获取所有已发布文章（生产环境过滤草稿），按发布时间倒序 */
export async function getPosts(): Promise<Post[]> {
  const posts = await getCollection('posts', ({ data }) => (import.meta.env.PROD ? !data.draft : true));
  return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

export function formatDate(d: Date): string {
  return d.toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' });
}

/** 估算阅读时长：中文约 400 字/分钟，英文约 200 词/分钟 */
export function readingTime(body = ''): number {
  const text = body.replace(/```[\s\S]*?```/g, '').replace(/<[^>]+>/g, '');
  const cjk = (text.match(/[\u4e00-\u9fa5]/g) || []).length;
  const words = (text.replace(/[\u4e00-\u9fa5]/g, ' ').match(/[A-Za-z0-9]+/g) || []).length;
  return Math.max(1, Math.round(cjk / 400 + words / 200));
}

/** 统计 key 出现次数，返回按数量倒序的数组 */
export function countBy(posts: Post[], pick: (p: Post) => string[]): [string, number][] {
  const map = new Map<string, number>();
  posts.forEach((p) => pick(p).forEach((k) => map.set(k, (map.get(k) || 0) + 1)));
  return [...map.entries()].sort((a, b) => b[1] - a[1]);
}
