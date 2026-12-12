/**
 * 错题本数据加载器
 *
 * 扫描 docs/成长/错题本/ 下的条目，一条一个文件，
 * 读取 frontmatter 里的 date / categories / tags / root_cause / status，
 * 供索引页按根因类型分组，并统计还没掌握的条目。
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import parseFrontmatter from "gray-matter";

/** 错题本目录 */
const mistakesRoot = fileURLToPath(new URL("../../成长/错题本/", import.meta.url));

/** 取正文里的第一个一级标题 */
function extractHeading(content, fallback) {
  const match = content.match(/^\s{0,3}#\s+(.+?)\s*#*\s*$/m);
  return match ? match[1].trim() : fallback;
}

/** 取「现象（L1 …）」那一行，作为列表摘要 */
function extractSignal(content) {
  const match = content.match(/^现象[^：:]*[：:]\s*(.+)$/m);
  return match ? match[1].trim() : "";
}

export default {
  watch: ["../../../docs/成长/错题本/*.md"],
  load() {
    if (!fs.existsSync(mistakesRoot)) return [];

    const entries = [];
    for (const filename of fs.readdirSync(mistakesRoot)) {
      if (!filename.endsWith(".md")) continue;
      // index.md 是索引页，下划线开头的是模板
      if (filename === "index.md" || filename.startsWith("_")) continue;

      const file = path.join(mistakesRoot, filename);
      const content = fs.readFileSync(file, "utf-8");
      const { data } = parseFrontmatter(content);
      const fallback = filename.replace(/\.md$/, "");

      entries.push({
        file: filename,
        // 优先用正文的一级标题，其次是 frontmatter 里的 title
        title: extractHeading(content, data.title || fallback),
        date: data.date || "",
        rootCause: data.root_cause || "待归类",
        status: data.status || "未掌握",
        tags: Array.isArray(data.tags) ? data.tags : [],
        description: data.description || extractSignal(content),
        link: `/成长/错题本/${fallback}.html`,
      });
    }

    // 最近的排在前面
    return entries.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  },
};
