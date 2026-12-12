/**
 * 扫描 docs/ 目录，生成文章树、侧边栏与分类统计
 *
 * 只在 Node 端运行（VitePress 配置与数据加载器）。
 * 浏览器端通过 theme/categories.data.js 拿到序列化后的结果，
 * 因此页面与侧边栏永远来自同一份文件系统扫描结果。
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import parseFrontmatter from "gray-matter";
import { categories as categoryMeta } from "./categories.js";

/** 站点内容根目录（docs/） */
export const docsRoot = fileURLToPath(new URL("../../", import.meta.url));

/** 不作为文章收录的目录 */
const ignoredDirs = new Set([".vitepress", "public", "node_modules", "归档", "关于"]);

/** 不作为文章收录的文件名 */
const ignoredFiles = new Set(["me.md", "Archive.md"]);

/** 去掉代码块，避免把代码里的 # 注释误认成标题 */
function stripCodeBlocks(content) {
  return content.replace(/```[\s\S]*?(?:```|$)/g, "");
}

/** 取正文里的第一个一级标题 */
function extractHeading(content, fallback) {
  const match = stripCodeBlocks(content).match(/^\s{0,3}#\s+(.+?)\s*#*\s*$/m);
  if (!match) return fallback;
  const heading = match[1]
    .replace(/`([^`]*)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .trim();
  return heading || fallback;
}

/** 文件名转标题：1、xxx → 1. xxx */
export function titleFromFilename(filename) {
  return filename
    .replace(/\.md$/, "")
    .replace(/^(\d+)、/, "$1. ");
}

/**
 * 读取一篇文章
 *
 * @param {string} file 绝对路径
 * @param {string} relPath 相对 docs/ 的路径，例如 后端/框架/Netty/1、xxx
 * @param {string} relDir 所在目录的相对路径
 */
function readArticle(file, relPath, relDir) {
  const content = fs.readFileSync(file, "utf-8");
  const stats = fs.statSync(file);
  const { data } = parseFrontmatter(content);
  const filename = path.basename(file);
  const fallback = titleFromFilename(filename);
  const isIndex = filename === "index.md";
  const routePath = relPath.replace(/\.md$/, "");
  return {
    type: "file",
    path: routePath,
    /** 目录的 index.md 是落地页，不计入文章数 */
    isIndex,
    title: data.title || fallback,
    heading: extractHeading(content, fallback),
    description: data.description || "",
    categories: Array.isArray(data.categories) ? data.categories : [],
    tags: Array.isArray(data.tags) ? data.tags : [],
    date: data.date || "",
    /** 侧边栏用的路由（VitePress 会补 .html） */
    link: isIndex ? `/${relDir}/` : `/${routePath}`,
    /** 手写 href 时用的完整地址 */
    url: isIndex ? `/${relDir}/` : `/${routePath}.html`,
    mtime: stats.mtime.toISOString(),
    ctime: stats.ctime.toISOString(),
  };
}

/**
 * 扫描一个目录
 *
 * @param {string} dir 绝对路径
 * @param {string} relDir 相对 docs/ 的目录路径
 * @param {boolean} isRoot 是否是分类根目录
 */
function scanDir(dir, relDir, isRoot) {
  const entries = fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((entry) => !entry.name.startsWith("."));

  const files = [];
  const dirs = [];

  for (const entry of entries) {
    const abs = path.join(dir, entry.name);
    const rel = relDir ? `${relDir}/${entry.name}` : entry.name;

    if (entry.isDirectory()) {
      if (ignoredDirs.has(entry.name)) continue;
      dirs.push(scanDir(abs, rel, false));
      continue;
    }

    if (!entry.name.endsWith(".md")) continue;
    if (ignoredFiles.has(entry.name)) continue;
    // 下划线开头的是模板或草稿，不进侧边栏
    if (entry.name.startsWith("_")) continue;
    // 分类根目录的 index.md 是分类首页，由分类本身承载
    if (isRoot && entry.name === "index.md") continue;

    files.push(readArticle(abs, rel, relDir));
  }

  const byTitle = (a, b) => {
    const isAscii = (text) => /^[\x20-\x7F]/.test(text);
    if (isAscii(a.title) !== isAscii(b.title)) return isAscii(a.title) ? -1 : 1;
    return a.title.localeCompare(b.title, "zh-Hans-CN");
  };
  files.sort(byTitle);
  dirs.sort(byTitle);

  return {
    type: "dir",
    path: relDir,
    title: relDir ? relDir.split("/").pop() : relDir,
    files,
    dirs,
  };
}

/** 统计目录树里的文章数量 */
export function countArticles(tree) {
  if (!tree) return 0;
  // 目录的 index.md 是落地页，不算文章
  const files = tree.files.filter((file) => !file.isIndex).length;
  return files + tree.dirs.reduce((total, dir) => total + countArticles(dir), 0);
}

/**
 * 生成全站分类树
 *
 * @returns {Array} 每个分类包含 key / label / link / icon / description / count / tree
 */
export function buildCategoryTree() {
  return categoryMeta.map((meta) => {
    const abs = path.join(docsRoot, meta.key);
    if (!fs.existsSync(abs)) {
      return {
        key: meta.key,
        label: meta.key,
        link: `/${meta.key}/`,
        icon: meta.icon,
        description: meta.description,
        count: 0,
        tree: null,
      };
    }
    const tree = scanDir(abs, meta.key, true);
    return {
      key: meta.key,
      label: meta.key,
      link: `/${meta.key}/`,
      icon: meta.icon,
      description: meta.description,
      count: countArticles(tree),
      tree,
    };
  });
}

/** 把目录树转成侧边栏条目 */
function buildSidebarItems(tree) {
  const items = [];
  for (const dir of tree.dirs) {
    items.push({
      text: dir.title,
      collapsed: true,
      items: buildSidebarItems(dir),
    });
  }
  for (const file of tree.files) {
    items.push({ text: file.title, link: file.link });
  }
  return items;
}

/**
 * 生成侧边栏配置
 *
 * @returns {Object} 形如 { "/后端/": [{ text: "后端", items: [...] }] }
 */
export function buildSidebar() {
  const sidebar = {};
  for (const category of buildCategoryTree()) {
    if (!category.tree) continue;
    sidebar[`/${category.key}/`] = [
      {
        text: category.key,
        items: buildSidebarItems(category.tree),
      },
    ];
  }
  return sidebar;
}
