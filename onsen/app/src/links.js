// 外のアプリで開く住所(地図・公式ページ・メール)。地図は施設名と住所で探す(今のアプリと同じく外部の地図アプリで開く)。
import { CONTACT_EMAIL } from "./config.js";
const q = (f) => encodeURIComponent(`${f.name_ja} ${f.address_ja}`);
export const appleMaps = (f) => `https://maps.apple.com/?q=${q(f)}`;
export const googleMaps = (f) => `https://www.google.com/maps/search/?api=1&query=${q(f)}`;
// 「情報が古い」を知らせる:メールのアプリを開くだけ(アプリからは送らない。送るかどうかは利用者が決める)
export const reportMail = (f) =>
  `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`[Onsen app] Outdated info: ${f.id}`)}&body=${encodeURIComponent(
    `Place: ${f.name_en} (${f.name_ja})\nID: ${f.id}\nLast checked in the app: ${f.checked}\n\nWhat has changed? (A link to the official page helps.)\n`,
  )}`;
// 出典の住所から場所(ホスト名)を取り出す。React Native の URL は hostname が使えないことがあるので、文字で取り出す。
export const hostOf = (url) => (String(url).match(/^https:\/\/([^/?#:]+)/) || [])[1] || "";
