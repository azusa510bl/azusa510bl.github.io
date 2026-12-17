// 站点全局配置 —— 按需修改
export const SITE = {
  title: '我的博客',
  description: '记录技术、生活与思考',
  author: '博主',
  url: 'https://azusa510-gt.github.io', // 站点域名（影响 RSS / sitemap）
  lang: 'zh-CN',
  pageSize: 8, // 首页每页文章数
  social: {
    github: 'https://github.com/azusa510-gt',
    email: 'mailto:you@example.com',
  },
};

// 评论系统：Giscus（基于 GitHub Discussions，免费、无需服务器）
// 到 https://giscus.app 生成配置后填入；repo 留空则不显示评论区
export const GISCUS = {
  repo: '', // 例如 'yourname/your-blog'
  repoId: '',
  category: 'Announcements',
  categoryId: '',
  mapping: 'pathname',
  lang: 'zh-CN',
};
