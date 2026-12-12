import { base } from "./base.js";

export const head = [
    ["link", {rel: "icon", href: base + "favicon.ico"}],
    [
        "link",
        {
            rel: "icon",
            type: "image/png",
            size: "16x16",
            href: base + "favicon-16x16.png",
        },
    ],
    [
        "link",
        {
            rel: "icon",
            type: "image/png",
            size: "32x32",
            href: base + "favicon-32x32.png",
        },
    ],
    [
        "link",
        {
            rel: "apple-touch-icon",
            type: "image/png",
            size: "32x32",
            href: base + "apple-touch-icon.png",
        },
    ],
    // 侧边栏折叠状态提前落盘，避免刷新时先渲染出侧边栏再收起
    [
        "script",
        {},
        `try {
  if (localStorage.getItem('docs:sidebar-collapsed') === '1') {
    document.documentElement.classList.add('vp-sidebar-collapsed')
  }
} catch (e) {}`,
    ],
]