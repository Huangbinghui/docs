/**
 * 站点分类元数据 —— 全站唯一数据源
 *
 * key 与 docs/ 下的顶层目录名一致，同时作为 URL 路径。
 * 侧边栏、首页分类卡片、归档页分类筛选、分类索引页都从这里取数据，
 * 新增分类只需要在这里加一条并建同名目录。
 */
export const categories = [
  {
    key: "后端",
    icon: "server",
    description: "Linux 命令、Oracle、Spring Boot、Netty 与设计模式",
  },
  {
    key: "前端",
    icon: "code",
    description: "TypeScript 与样式工程的实践记录",
  },
  {
    key: "AI",
    icon: "sparkles",
    description: "AI 编程工具的用法、提示词与踩坑复盘",
  },
  {
    key: "工具",
    icon: "tool",
    description: "开发工具、效率工具、文档工具与创意工具",
  },
  {
    key: "兴趣",
    icon: "book",
    description: "经管、心理等工作与生活之外的阅读思考",
  },
  {
    key: "成长",
    icon: "growth",
    description: "读书笔记，以及把经验沉淀成方法的过程",
  },
];

/** 分类 key 列表，顺序与导航一致 */
export const categoryKeys = categories.map((item) => item.key);
