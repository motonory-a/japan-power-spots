// 設定。鍵(RevenueCat の公開キーなど)はここに書かない(purchases.js の RC_KEYS に、公開の準備ができてから入れる)。
// このアプリは外へ何も送らない。通信するのは買い物のとき(Apple と RevenueCat)だけ。地図・公式ページ・メールは外のアプリで開く。
export const APP_NAME = "Onsen Ready"; // 仮の名前(報告書の名前の候補を見て、代表が決める)
// 名前が決まったら true にする。false のあいだは本番ビルドが止まる(scripts/check_release.mjs)
export const NAME_DECIDED = false;
export const SITE = "https://motonory-a.github.io/japan-power-spots/onsen/legal/";
export const PRIVACY_URL = `${SITE}privacy.html`;
export const TERMS_URL = `${SITE}terms.html`;
export const CONTACT_EMAIL = "info@ryuride.co.jp";
// 買い切り(App Store Connect と RevenueCat で同じ名前で作る)
export const PRODUCT_ID = "jp.co.ryuride.onsen.full";
export const ENTITLEMENT = "full";
export const PRICE_FALLBACK = "$5.99";
// 無料で見られる地域。ほかの地域と、受付カードの全部は買い切りで使える。
export const FREE_REGIONS = ["tokyo", "hakone"];
