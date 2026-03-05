/**
 * 路由配置
 */

// 前端
export const frontend = [
  {
    text: "编程语言",
    collapsed: true,
    items: [
      { text: "TypeScript", link: "/前端/编程语言/TypeScript" },
    ],
  },
  {
    text: "样式",
    collapsed: true,
    items: [
      { text: "SCSS", link: "/前端/样式/SCSS" },
    ],
  },
];

// 后端
export const backend = [
  {
    text: "Linux",
    collapsed: true,
    items: [
      {
        text: "命令",
        collapsed: true,
        items: [
          { text: "less", link: "/后端/Linux/命令/less" },
          { text: "pgrep", link: "/后端/Linux/命令/pgrep" },
          { text: "sed", link: "/后端/Linux/命令/sed" },
          { text: "xargs", link: "/后端/Linux/命令/xargs" },
        ],
      },
      {
        text: "运维",
        collapsed: true,
        items: [
          { text: "运维笔记", link: "/后端/Linux/运维/运维" },
        ],
      },
    ],
  },
  {
    text: "操作系统",
    collapsed: true,
    items: [
      { text: "GDB", link: "/后端/操作系统/GDB" },
    ],
  },
  {
    text: "数据库",
    collapsed: true,
    items: [
      {
        text: "Oracle",
        collapsed: true,
        items: [
          { text: "dump 命令", link: "/后端/数据库/oracle/dump命令" },
          { text: "服务启停", link: "/后端/数据库/oracle/服务启停" },
        ],
      },
    ],
  },
  {
    text: "框架",
    collapsed: true,
    items: [
      {
        text: "Spring Boot",
        collapsed: true,
        items: [
          { text: "CommandLineRunner", link: "/后端/框架/Spring Boot/CommandLineRunner" },
          { text: "BeanPostProcessor", link: "/后端/框架/Spring Boot/BeanPostProcessor" },
          { text: "InitializingBean", link: "/后端/框架/Spring Boot/InitializingBean" },
          { text: "字段校验", link: "/后端/框架/Spring Boot/Validation" },
          { text: "常用注解", link: "/后端/框架/Spring Boot/常用注解" },
        ],
      },
      {
        text: "Netty",
        collapsed: true,
        items: [
          {
            text: "概念及体系结构",
            collapsed: true,
            items: [
              { text: "第1章 异步和事件驱动", link: "/后端/框架/Netty/1、Netty异步和事件驱动" },
              { text: "第2章 第一个应用程序", link: "/后端/框架/Netty/2、你的第一个Netty应用程序" },
              { text: "第3章 组件和设计", link: "/后端/框架/Netty/3、Netty的组件和设计" },
              { text: "第4章 传输", link: "/后端/框架/Netty/4、传输" },
              { text: "第5章 ByteBuf", link: "/后端/框架/Netty/5、ByteBuf" },
              { text: "第6章 ChannelHandler", link: "/后端/框架/Netty/6、ChannelHandler和ChannelPipeline" },
              { text: "第7章 EventLoop", link: "/后端/框架/Netty/7、EventLoop和线程模型" },
              { text: "第8章 引导", link: "/后端/框架/Netty/8、引导" },
              { text: "第9章 单元测试", link: "/后端/框架/Netty/9、单元测试" },
            ],
          },
          {
            text: "编解码器",
            collapsed: true,
            items: [
              { text: "第10章 编解码器框架", link: "/后端/框架/Netty/10、编解码器" },
              { text: "第11章 预置 ChannelHandler", link: "/后端/框架/Netty/11、预置的ChannelHandler和编解码器" },
            ],
          },
          {
            text: "网络协议",
            collapsed: true,
            items: [
              { text: "第12章 WebSocket", link: "/后端/框架/Netty/12、WebSocket" },
              { text: "第13章 UDP广播", link: "/后端/框架/Netty/13、使用UDP广播事件" },
            ],
          },
          {
            text: "案例研究",
            collapsed: true,
            items: [
              { text: "第14章 案例研究一", link: "/后端/框架/Netty/14、案例研究一" },
              { text: "第15章 案例研究二", link: "/后端/框架/Netty/15、案例研究二" },
            ],
          },
        ],
      },
    ],
  },
  {
    text: "设计模式",
    collapsed: true,
    items: [
      {
        text: "原则",
        collapsed: true,
        items: [
          { text: "SOLID原则", link: "/后端/设计模式/原则/SOLID原则" },
        ],
      },
      {
        text: "模式",
        collapsed: true,
        items: [
          { text: "前言", link: "/后端/设计模式/模式/前言" },
          { text: "交给子类", link: "/后端/设计模式/模式/交给子类" },
          { text: "适应设计模式", link: "/后端/设计模式/模式/适应设计模式" },
        ],
      },
      {
        text: "UML",
        collapsed: true,
        items: [
          { text: "类图", link: "/后端/设计模式/UML/类图" },
        ],
      },
    ],
  },
];

// 工具
export const tools = [
  {
    text: "开发工具",
    collapsed: true,
    items: [
      { text: "IDEA HTTP 客户端", link: "/工具/开发工具/IDEA HTTP 客户端" },
      {
        text: "Vim",
        collapsed: true,
        items: [
          { text: "基本使用", link: "/工具/开发工具/vim/VIM使用" },
        ],
      },
    ],
  },
  {
    text: "效率工具",
    collapsed: true,
    items: [
      { text: "dd", link: "/工具/效率工具/dd" },
      { text: "openssl", link: "/工具/效率工具/openssl" },
      { text: "rclone", link: "/工具/效率工具/rclone" },
    ],
  },
  {
    text: "文档工具",
    collapsed: true,
    items: [
      {
        text: "VitePress",
        collapsed: true,
        items: [
          { text: "开始", link: "/工具/文档工具/vitepress/开始" },
          { text: "Markdown", link: "/工具/文档工具/vitepress/Markdown" },
          { text: "在Markdown使用Vue", link: "/工具/文档工具/vitepress/在Markdown使用Vue" },
        ],
      },
      {
        text: "Typora",
        collapsed: true,
        items: [
          { text: "YAML Front Matter", link: "/工具/文档工具/typora/yaml-front-matter" },
        ],
      },
    ],
  },
  {
    text: "创意工具",
    collapsed: true,
    items: [
      {
        text: "Manim",
        collapsed: true,
        items: [
          { text: "入门", link: "/工具/创意工具/manim/index" },
          { text: "位置与坐标", link: "/工具/创意工具/manim/物体位置与坐标变换" },
        ],
      },
      {
        text: "Sketch",
        collapsed: true,
        items: [
          { text: "基本操作", link: "/工具/创意工具/sketch/基本操作" },
        ],
      },
    ],
  },
];

// AI
export const ai = [
  {
    text: "AI 工具",
    collapsed: true,
    items: [
      { text: "Claude Code", link: "/AI/ClaudeCode" },
    ],
  },
];

// 兴趣
export const interest = [
  {
    text: "经管",
    collapsed: true,
    items: [
      { text: "卓有成效的管理者", link: "/兴趣/经管/卓有成效的管理者" },
    ],
  },
];

// 侧边栏
export const sidebar = {
  "/前端/": [
    {
      text: "前端",
      items: frontend,
    },
  ],
  "/后端/": [
    {
      text: "后端",
      items: backend,
    },
  ],
  "/AI/": [
    {
      text: "AI",
      items: ai,
    },
  ],
  "/兴趣/": [
    {
      text: "兴趣",
      items: interest,
    },
  ],
  "/工具/": [
    {
      text: "工具",
      items: tools,
    },
  ],
};

// 顶部导航栏
export const nav = [
  { text: "主页", link: "/" },
  { text: "后端", link: "/后端/" },
  { text: "前端", link: "/前端/" },
  { text: "AI", link: "/AI/" },
  { text: "工具", link: "/工具/" },
  { text: "兴趣", link: "/兴趣/" },
  { text: "归档", link: "/归档/Archive" },
];
