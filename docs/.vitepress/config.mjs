import { defineConfig } from "vitepress";
import { base } from "./config/base.js";
import { themeConfig } from "./config/theme.js";
import { head } from "./config/head.js";
import { withMermaid } from "vitepress-plugin-mermaid";
import { markdown } from "./config/markdown.js";
import { vite } from "./config/vite.js";

// https://vitepress.dev/reference/site-config
export default withMermaid(
  defineConfig({
    base,
    lang: "zh-CN",
    title: "herberth",
    description: "herberth 技术博客",
    lastUpdated: true,
    head,
    themeConfig,
    markdown,
    vite,
    mermaid: {
      // refer https://mermaid.js.org/config/setup/modules/mermaidAPI.html#mermaidapi-configuration-defaults for options
    },
    // optionally set additional config for plugin itself with MermaidPluginConfig
    mermaidPlugin: {
      class: "mermaid my-class", // set additional css classes for parent container
    },
    // 开启死链检查：只放行文档里用于演示的两个示例链接
    ignoreDeadLinks: [/^\/foo\//, /\/blog\/img\/test\.png$/],
  })
);
