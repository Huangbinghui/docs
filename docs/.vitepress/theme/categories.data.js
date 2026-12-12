import { buildCategoryTree } from "../config/tree.js";

/**
 * 分类树数据加载器
 *
 * 浏览器端的首页、归档页、文章元信息共用这一份数据，
 * 与 config/tree.js 在构建期扫描的是同一份文件系统。
 */
export default {
  watch: ["../../../docs/**/*.md"],
  load() {
    return buildCategoryTree();
  },
};
