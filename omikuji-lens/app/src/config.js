// 置き場所の設定。鍵はここに書かない。
// API_URL:中継サーバーの住所。アプリ全体でここ1か所だけ(ほかのファイルに住所を書かない。テストで確かめている)。
//   今は仮の値(空)。空のあいだは写真を送らず「自分で選ぶ」だけ動く。
//   差し替えは手で書かずに次のコマンドで行う(https か・最後に / が無いかを確かめてから書き換える):
//     node scripts/set_api_url.mjs https://omikuji-lens-api.<workers.dev 名>.workers.dev
//   本番ビルド(EAS production)は、ここが空のままだと scripts/check_release.mjs が止める。
export const API_URL = "";
// プライバシーポリシーと利用規約(GitHub Pages で公開される場所)
export const SITE = "https://motonory-a.github.io/japan-power-spots/omikuji-lens/legal/";
export const PRIVACY_URL = `${SITE}privacy.html`;
export const TERMS_URL = `${SITE}terms.html`;
// 買い切りの商品(App Store Connect と RevenueCat で同じ名前で作る)
export const PRODUCT_ID = "omikuji_trip_pass";
export const ENTITLEMENT = "trip_pass";
export const PRICE_FALLBACK = "$3.99";
export const FREE_TOTAL = 3;
export const PAID_PER_DAY = 30;
// 写真を送る前に縮める大きさ(長い辺。設計書 3-2)
export const MAX_EDGE = 1568;
// 同意の版。同意の中身を変えたら上げる(もう一度同意を取り直す)
export const CONSENT_V = 1;
