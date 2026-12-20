// 外のアプリで開く住所(地図・公式ページ・メール)。
// 地図:場所(緯度経度)が分かる施設はその場所で、分からない施設は名前と住所で探す。
import { CONTACT_EMAIL } from "./config.js";
const has = (f) => typeof f?.lat === "number" && typeof f?.lon === "number";
const q = (f) => encodeURIComponent(`${f.name_ja} ${f.address_ja || ""}`.trim());
export const appleMaps = (f) => `https://maps.apple.com/?q=${q(f)}${has(f) ? `&ll=${f.lat},${f.lon}` : ""}`;
export const googleMaps = (f) => `https://www.google.com/maps/search/?api=1&query=${has(f) ? `${f.lat},${f.lon}` : q(f)}`;
// 「まちがいを知らせる」:メールのアプリを開くだけ(アプリからは送らない。送るかどうかは利用者が決める)
export const reportMail = (f, official) =>
  `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`[Onsen app] Correction: ${f.id}`)}&body=${encodeURIComponent(
    `Place: ${f.name_en || f.name_ja} (${f.name_ja})\nID: ${f.id}\nOfficial info last checked in the app: ${official?.checked || "-"}\n\nWhat is wrong or has changed? (A link to the official page helps.)\n`,
  )}`;
// 出典の住所から場所(ホスト名)を取り出す。React Native の URL は hostname が使えないことがあるので、文字で取り出す。
export const hostOf = (url) => (String(url).match(/^https:\/\/([^/?#:]+)/) || [])[1] || "";
// 公式サイト(OSM などにある住所)は http/https のものだけ開く
export const safeWeb = (u) => (/^https?:\/\/[^\s]+$/.test(String(u || "")) ? u : "");
