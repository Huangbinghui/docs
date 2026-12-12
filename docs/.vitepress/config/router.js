/**
 * 路由配置
 *
 * 侧边栏由 docs/ 的目录结构自动生成（见 config/tree.js），
 * 新增或删除文章不需要再手工维护这一份列表。
 */
import { buildSidebar } from "./tree.js";

// 侧边栏
export const sidebar = buildSidebar();

// 顶部导航栏
export const nav = [
  { text: "主页", link: "/" },
  { text: "后端", link: "/后端/" },
  { text: "前端", link: "/前端/" },
  { text: "AI", link: "/AI/" },
  { text: "工具", link: "/工具/" },
  { text: "兴趣", link: "/兴趣/" },
  { text: "成长", link: "/成长/" },
  { text: "归档", link: "/归档/Archive" },
  { text: "关于", link: "/关于/me" },
];
