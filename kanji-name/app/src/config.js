// 設定。鍵(RevenueCat の公開キーなど)はここに書かない(purchases.js の RC_KEYS に、公開の準備ができてから入れる)。
// このアプリは外へ何も送らない(名前は端末の中だけで使う)。通信するのは、買い物のとき(Apple と RevenueCat)だけ。
export const APP_NAME = "Zen Name"; // 代表の決定(2026-12-20)。全言語でこの名前のまま
export const APP_SUBTITLE = "Your Name in Japanese Kanji"; // 副題(英語)。画面の副題は i18n.js の subtitle(各言語)
export const SITE = "https://motonory-a.github.io/japan-power-spots/kanji-name/legal/";
export const PRIVACY_URL = `${SITE}privacy.html`;
export const TERMS_URL = `${SITE}terms.html`;
export const CONTACT_EMAIL = "info@ryuride.co.jp";
// 買い切り(App Store Connect と RevenueCat で同じ名前で作る)
export const PRODUCT_ID = "jp.co.ryuride.kanjiname.full";
export const ENTITLEMENT = "full";
export const PRICE_FALLBACK = "$2.99";
// 無料で見られる案の数と、買った後に見られる案の数
export const FREE_COUNT = 3;
export const FULL_COUNT = 10;
// カードの柄。free=true は無料。ほかは買い切りで使える。色だけの図形で描く(絵の素材は使わない)。
export const CARD_STYLES = [
  { id: "scroll", free: true, kind: "scroll", bg: "#F5EEDF", frame: "#7A5A3A", rod: "#3B2A1E", ink: "#1E1A17", seal: "#B7282E" },
  { id: "seal", free: true, kind: "seal", bg: "#F7F1E3", frame: "#B7282E", ink: "#B7282E", seal: "#B7282E" },
  { id: "indigo", free: false, kind: "scroll", bg: "#F1F2F6", frame: "#1F2B4D", rod: "#11182B", ink: "#14182A", seal: "#B7282E" },
  { id: "gold", free: false, kind: "seal", bg: "#1E1A17", frame: "#C9A227", ink: "#C9A227", seal: "#C9A227" },
  { id: "sakura", free: false, kind: "scroll", bg: "#FFF5F7", frame: "#D97A93", rod: "#7A3346", ink: "#3A1E26", seal: "#C2185B" },
  { id: "ink", free: false, kind: "seal", bg: "#FFFFFF", frame: "#1E1A17", ink: "#1E1A17", seal: "#1E1A17" },
];
