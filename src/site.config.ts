// 站点全局配置 —— 按需修改
export const SITE = {
  title: '我的博客',
  description: '记录技术、生活与思考',
  author: '博主',
  url: 'https://azusa510bl.github.io', // 站点域名（影响 RSS / sitemap）
  lang: 'zh-CN',
  pageSize: 8, // 首页每页文章数
  // 首页左侧个人介绍卡片
  profile: {
    avatar: '', // 头像图片 URL 或 /images/avatar.jpg；留空显示作者名首字
    role: '个人博主',
    bio: '记录技术学习、项目实践与生活随想。欢迎常来逛逛。',
    location: '', // 例如 '上海'，留空不显示
    tags: ['技术', '笔记', '生活'],
  },
  social: {
    github: 'https://github.com/azusa510-gt',
    email: 'mailto:you@example.com',
  },
};

// 评论系统：Giscus（基于 GitHub Discussions，免费、无需服务器）
// 到 https://giscus.app 生成配置后填入；repo 留空则不显示评论区
export const GISCUS = {
  repo: 'azusa510bl/azusa510bl.github.io',
  repoId: 'R_kgDOWXSxgQ',
  category: 'Announcements',
  categoryId: 'DIC_kwDOWXSxgc4DNtq-',
  mapping: 'pathname',
  lang: 'zh-CN',
};
