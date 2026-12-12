import fs from 'node:fs';
import path from 'node:path';
import parseFrontmatter from 'gray-matter';

// 不计入归档的页面
const excludedFiles = ['index.md', 'tags.md', 'archives.md', 'Archive.md', 'me.md'];

// 去掉围栏代码块，避免把代码里的 # 注释误认成标题
function stripCodeBlocks(content) {
  return content.replace(/```[\s\S]*?(?:```|$)/g, '');
}

// 取正文里的第一个一级标题，取不到时回退到文件名
function extractHeading(content, fallback) {
  const match = stripCodeBlocks(content).match(/^\s{0,3}#\s+(.+?)\s*#*\s*$/m);
  if (!match) return fallback;
  const heading = match[1]
    .replace(/`([^`]*)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .trim();
  return heading || fallback;
}

// 清理一段正文里的 markdown 标记
function cleanBlock(block) {
  return block
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/[*_~]{1,3}/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

// 取正文里的第一段文字作为摘要，跳过标题、列表、引用、表格等结构
function extractSummary(content, limit = 80) {
  const blocks = stripCodeBlocks(content)
    .split(/\n{2,}/)
    .map((item) => item.trim())
    .filter((item) => {
      if (!item) return false;
      if (/^#{1,6}\s/.test(item)) return false;          // 标题
      if (/^([-*+]|\d+\.)\s/.test(item)) return false;   // 列表
      if (/^>/.test(item)) return false;                   // 引用
      if (/^\|/.test(item)) return false;                  // 表格
      if (/^<!--/.test(item)) return false;                // 注释
      if (/^<[^>]+>/.test(item)) return false;             // HTML 标签
      return true;
    })
    .map(cleanBlock)
    .filter(Boolean);

  if (!blocks.length) return '';
  // 优先取足够长的一段，避免挑到 "安装" 这类残句
  const summary = blocks.find((item) => item.length >= 6) || blocks[0];
  return summary.length > limit ? summary.slice(0, limit) + '…' : summary;
}

/**
 * 解析 frontmatter 里的日期
 *
 * 'YYYY-MM-DD' 按本地时区解析，避免在 UTC 时区下偏一天。
 */
function parseDate(value) {
  if (!value) return null;
  if (value instanceof Date) return value.getTime();
  const text = String(value).trim();
  const matched = text.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (matched) {
    return new Date(
      Number(matched[1]),
      Number(matched[2]) - 1,
      Number(matched[3])
    ).getTime();
  }
  const time = new Date(text).getTime();
  return Number.isNaN(time) ? null : time;
}

export default {
  watch: ['../../../docs/**/*.md'],
  load(watchedFiles) {
    // 排除不必要文件
    const articleFiles = watchedFiles.filter(file => {
      const filename = path.basename(file);
      if (excludedFiles.includes(filename)) return false;
      // 下划线开头的是模板或草稿，不计入归档
      if (filename.startsWith("_")) return false;
      return true;
    });
    // 解析文章 Frontmatter
    return articleFiles.map(articleFile => {
      const articleContent = fs.readFileSync(articleFile, 'utf-8');
      const stats = fs.statSync(articleFile);
      const filename = path.basename(articleFile);
      const { data, content } = parseFrontmatter(articleContent);
      const relativePath = articleFile
        .substring(articleFile.lastIndexOf('/docs/') + 6)
        .replace(/\.md$/, '');
      const title = filename.replace(/\.md$/, '');
      return {
        ...data,
        path: relativePath,
        // 归档排序用 frontmatter 的写作日期，没有才退回文件时间
        timestamp: parseDate(data.date) ?? stats.ctime,
        mtime: stats.mtime,
        title,
        heading: extractHeading(content, title),
        summary:
          typeof data.description === 'string'
            ? data.description
            : extractSummary(content),
        category: relativePath.split('/')[0],
      };
    });
  },
};
