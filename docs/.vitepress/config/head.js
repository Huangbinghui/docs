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
]