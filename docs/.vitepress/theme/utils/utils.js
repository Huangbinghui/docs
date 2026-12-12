import { withBase } from "vitepress";

/**
 * 归档页地址（自动带上站点 base）
 */
export function getArchivePage() {
  return withBase("/归档/Archive.html");
}

/**
 * 构造归档页筛选链接，例如 /docs/归档/Archive.html?year=2026
 *
 * @param paramName 参数名
 * @param paramValue 参数值
 */
export function archiveLink(paramName, paramValue) {
  const page = getArchivePage();
  if (!paramName) return page;
  return page + "?" + paramName + "=" + encodeURIComponent(paramValue);
}

/**
 * 生肖图片地址（自动带上站点 base）
 */
export function zodiacSrc(year) {
  const y = String(year).replace("年", "");
  return withBase("/chinese-zodiac/" + getChineseZodiac(y) + ".svg");
}

export function getChineseZodiac(year) {
  const zodiac = [
    "monkey",
    "rooster",
    "dog",
    "pig",
    "rat",
    "ox",
    "tiger",
    "rabbit",
    "dragon",
    "snake",
    "horse",
    "goat",
  ];
  return zodiac[year % 12];
}

export function getChineseZodiacAlias(year) {
  const zodiacAlias = [
    "猴",
    "鸡",
    "狗",
    "猪",
    "鼠",
    "牛",
    "虎",
    "兔",
    "龙",
    "蛇",
    "马",
    "羊",
  ];
  return zodiacAlias[year % 12];
}
