/**
 * 统一补全笔记的 frontmatter
 *
 * 做三件事：
 * 1. 从各分类 index.md 里捞回每篇文章的一句话描述，写进 frontmatter.description
 * 2. 给所有文章补 title / categories / date（已有 typora 等字段原样保留）
 * 3. 把分类索引页改成 <CategoryArticles /> 自动列表，避免手工维护
 *
 * 用法：node scripts/normalize-frontmatter.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import matter from "gray-matter";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const contentRoot = path.join(repoRoot, "docs");

const CATEGORIES = ["后端", "前端", "AI", "工具", "兴趣", "成长"];
const IGNORED_DIRS = new Set([".vitepress", "public", "node_modules", "归档", "关于"]);
const IGNORED_FILES = new Set(["me.md", "Archive.md"]);

/** 文件名转标题：1、xxx → 1. xxx */
function titleFromFilename(filename) {
  return filename
    .replace(/\.md$/, "")
    .replace(/^(\d+)、/, "$1. ");
}

/** 递归收集所有 md 文件 */
function collectFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".")) continue;
    const abs = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (IGNORED_DIRS.has(entry.name)) continue;
      collectFiles(abs, out);
      continue;
    }
    if (entry.name.endsWith(".md")) out.push(abs);
  }
  return out;
}

/** 执行 git 并按行返回输出，出错时返回空数组 */
function gitLines(args) {
  try {
    const out = execFileSync("git", args, {
      cwd: repoRoot,
      encoding: "utf-8",
      maxBuffer: 64 * 1024 * 1024,
    }).trim();
    return out ? out.split("\n") : [];
  } catch {
    return [];
  }
}

/**
 * git 索引里的路径表
 *
 * 工作区路径由文件系统给出（macOS 上可能是 NFD），
 * 索引里的路径是 NFC，所以两边都规范化成 NFC 再比对。
 */
let trackedCache = null;
function trackedPaths() {
  if (trackedCache) return trackedCache;
  const out = execFileSync("git", ["ls-files", "-z"], {
    cwd: repoRoot,
    encoding: "utf-8",
    maxBuffer: 64 * 1024 * 1024,
  });
  trackedCache = new Map();
  for (const item of out.split("\0")) {
    if (!item) continue;
    trackedCache.set(item.normalize("NFC"), item);
  }
  return trackedCache;
}

/** 计算文件的 git blob 哈希 */
function blobHash(file) {
  try {
    return execFileSync("git", ["hash-object", file], {
      cwd: repoRoot,
      encoding: "utf-8",
    }).trim();
  } catch {
    return "";
  }
}

/**
 * 取文件最早的历史日期
 *
 * 三级回退：
 * 1. 文件在 git 索引里 —— 跟随重命名找最早提交
 * 2. 文件被改名或移动过 —— 用内容哈希找它最早出现的提交
 * 3. 从未进入版本库 —— 用文件创建时间
 */
function fileDate(file) {
  const relative = path.relative(repoRoot, file);

  const indexPath = trackedPaths().get(relative.normalize("NFC"));
  if (indexPath) {
    const dates = gitLines(["log", "--follow", "--format=%as", "--", indexPath]);
    if (dates.length) return dates[dates.length - 1];
  }

  const sha = blobHash(file);
  if (sha) {
    const dates = gitLines(["log", "--all", "--find-object=" + sha, "--format=%as"]);
    if (dates.length) return dates[dates.length - 1];
  }

  const stats = fs.statSync(file);
  const born = stats.birthtime ?? stats.ctime;
  return born.toISOString().slice(0, 10);
}

/** 第一步：从分类索引页里收集每篇文章的描述 */
function collectDescriptions() {
  const descriptions = new Map();

  for (const category of CATEGORIES) {
    const indexFile = path.join(contentRoot, category, "index.md");
    if (!fs.existsSync(indexFile)) continue;

    const content = fs.readFileSync(indexFile, "utf-8");
    const pattern = /^\s*-\s*\[[^\]]+\]\(([^)]+)\)\s*(?:-\s*(.+))?$/gm;
    let match;

    while ((match = pattern.exec(content)) !== null) {
      const [, link, description] = match;
      if (!description) continue;

      const relative = decodeURIComponent(link.trim()).replace(/^\.\//, "");
      const target = path.join(contentRoot, category, relative);
      const withExt = target.endsWith(".md") ? target : target + ".md";
      descriptions.set(withExt, description.trim());
    }
  }

  return descriptions;
}

/** 第二步：补全 frontmatter */
function normalizeFrontmatter(descriptions) {
  const files = collectFiles(contentRoot).filter((file) => {
    const relative = path.relative(contentRoot, file);
    const parts = relative.split(path.sep);
    if (IGNORED_FILES.has(path.basename(file))) return false;
    // 分类根目录的 index.md 是分类首页
    if (parts.length === 2 && parts[1] === "index.md") return false;
    return true;
  });

  let changed = 0;

  for (const file of files) {
    const raw = fs.readFileSync(file, "utf-8");
    const { data, content } = matter(raw);
    const relative = path.relative(contentRoot, file);
    const category = relative.split(path.sep)[0];
    const filename = path.basename(file);

    const frontmatter = { ...data };
    frontmatter.title = data.title || titleFromFilename(filename);
    frontmatter.categories =
      Array.isArray(data.categories) && data.categories.length
        ? data.categories
        : [category];
    frontmatter.date = refreshDates || !data.date ? fileDate(file) : data.date;

    const description = data.description || descriptions.get(file);
    if (description) frontmatter.description = description;

    const next = matter.stringify(content, frontmatter);
    if (next !== raw) {
      fs.writeFileSync(file, next);
      changed += 1;
    }
  }

  return { total: files.length, changed };
}

/** 第三步：分类索引页改成自动列表 */
function rewriteCategoryPages() {
  for (const category of CATEGORIES) {
    const indexFile = path.join(contentRoot, category, "index.md");
    if (!fs.existsSync(indexFile)) continue;

    const raw = fs.readFileSync(indexFile, "utf-8");
    const { content } = matter(raw);
    const heading = content.match(/^#\s+(.+)$/m);
    const title = heading ? heading[1].trim() : category;
    const intro = content
      .split("\n")
      .slice(1)
      .map((line) => line.trim())
      .find((line) => line && !line.startsWith("#") && !line.startsWith("-") && !line.startsWith("<"));

    const next = [
      "---",
      "title: " + title,
      "---",
      "",
      "# " + title,
      "",
      intro || ("收录 " + title + " 相关文档。"),
      "",
      '<CategoryArticles category="' + category + '" />',
      "",
    ].join("\n");

    fs.writeFileSync(indexFile, next);
  }
}

// --refresh-dates 强制用历史提交日期重算所有文章的 date，
// 默认只补齐缺失的 date，避免覆盖手工指定的值
const refreshDates = process.argv.includes("--refresh-dates");

const descriptions = collectDescriptions();
const result = normalizeFrontmatter(descriptions);
rewriteCategoryPages();

console.log(
  `frontmatter 已检查 ${result.total} 篇文章，更新 ${result.changed} 篇，描述 ${descriptions.size} 条`
);
