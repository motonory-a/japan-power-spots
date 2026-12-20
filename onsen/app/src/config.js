// 設定。鍵(RevenueCat の公開キーなど)はここに書かない(purchases.js の RC_KEYS に、公開の準備ができてから入れる)。
// このアプリは外へ何も送らない。通信するのは買い物のとき(Apple と RevenueCat)と、地図の絵(iPhone 標準の地図)だけ。
export const APP_NAME = "Onsen Ready"; // 英語名(代表の決定 2026-12-20)
export const SITE = "https://motonory-a.github.io/japan-power-spots/onsen/legal/";
export const PRIVACY_URL = `${SITE}privacy.html`;
export const TERMS_URL = `${SITE}terms.html`;
export const CONTACT_EMAIL = "info@ryuride.co.jp";
// 土台データ(層A)の公開場所と、OSM の出典表示(ODbL。設計書 1-3)
export const DATA_URL = "https://github.com/motonory-a/japan-power-spots/tree/main/onsen/data/a";
export const OSM_COPYRIGHT_URL = "https://www.openstreetmap.org/copyright";
export const ODBL_URL = "https://opendatacommons.org/licenses/odbl/1-0/";
export const OSM_CREDIT = "© OpenStreetMap contributors";
// 買い切り(App Store Connect と RevenueCat で同じ名前で作る)
export const PRODUCT_ID = "jp.co.ryuride.onsen.full";
export const ENTITLEMENT = "full";
export const PRICE_FALLBACK = "$5.99";
// 値段(代表の決定 ⑥ 2026-12-20):海外 5.99ドル、日本 480〜600円の範囲。実際の値段は App Store Connect の国別の設定で決まる。
// アプリに表示する値段は App Store から受け取ったもの(priceString)を使う。
export const PRICE_PLAN = { usd: 5.99, jpy_min: 480, jpy_max: 600 };
// 無料と買い切りの線引き(代表の決定 ⑤ 2026-12-20)
//  無料:全国の地図・一覧・名前で探す・各施設の公式の状態(見るだけ)・報告の件数・受付カード2枚・入浴の作法・データとライセンス
//  買い切り:絞り込み(タトゥーの条件・種類・報告あり)・報告の内訳・受付カードすべて・泉質の解説
export const PAID_FEATURES = ["filters", "reportBreakdown", "allCards", "springs"];
export const FREE_FEATURES = ["map", "list", "search", "officialStatus", "reportCount", "freeCards", "manners", "dataLicense"];
export const canUse = (feature, own) => FREE_FEATURES.includes(feature) || (!!own && PAID_FEATURES.includes(feature));
