// スポット検索の言葉を増やす(2026-12-25 見回り係。改良の候補13「県名・地域名でも検索」)
// 今の検索は、選んだ言語の県名でしか県を探せなかった。
// ここでは、どの言語を選んでいても、英語の県名・日本語の県名・地方名(各言語)で探せるようにする。
// 県の番号は全国地方公共団体コード(content.json の pref と同じ 01〜47)。

const JA_PREFS = {
  "01": "北海道", "02": "青森県", "03": "岩手県", "04": "宮城県", "05": "秋田県",
  "06": "山形県", "07": "福島県", "08": "茨城県", "09": "栃木県", "10": "群馬県",
  "11": "埼玉県", "12": "千葉県", "13": "東京都", "14": "神奈川県", "15": "新潟県",
  "16": "富山県", "17": "石川県", "18": "福井県", "19": "山梨県", "20": "長野県",
  "21": "岐阜県", "22": "静岡県", "23": "愛知県", "24": "三重県", "25": "滋賀県",
  "26": "京都府", "27": "大阪府", "28": "兵庫県", "29": "奈良県", "30": "和歌山県",
  "31": "鳥取県", "32": "島根県", "33": "岡山県", "34": "広島県", "35": "山口県",
  "36": "徳島県", "37": "香川県", "38": "愛媛県", "39": "高知県", "40": "福岡県",
  "41": "佐賀県", "42": "長崎県", "43": "熊本県", "44": "大分県", "45": "宮崎県",
  "46": "鹿児島県", "47": "沖縄県",
};

// 地方(8地方区分。三重は近畿=関西に入れる)。言葉は英・日・韓・中(繁体・簡体)をまとめて持つ。
const REGIONS = [
  { from: 1, to: 1, words: "Hokkaido 北海道 홋카이도" },
  { from: 2, to: 7, words: "Tohoku 東北 도호쿠 东北" },
  { from: 8, to: 14, words: "Kanto 関東 關東 关东 간토" },
  { from: 15, to: 23, words: "Chubu 中部 주부 Hokuriku 北陸 Koshinetsu Tokai 東海 东海" },
  { from: 24, to: 30, words: "Kansai Kinki 関西 近畿 關西 关西 간사이 긴키" },
  { from: 31, to: 35, words: "Chugoku 中国地方 中國地方 中国地区 주고쿠" },
  { from: 36, to: 39, words: "Shikoku 四国 四國 시코쿠" },
  { from: 40, to: 46, words: "Kyushu 九州 규슈" },
  { from: 47, to: 47, words: "Okinawa 沖縄 沖繩 冲绳 오키나와 Kyushu 九州" },
];

function regionWords(pref) {
  const n = Number(pref);
  const r = REGIONS.find((x) => n >= x.from && n <= x.to);
  return r ? r.words : "";
}

// 検索の対象になる言葉(県の英語名・日本語名・「県」「府」を外した形・地方名)
function prefWords(pref, englishName) {
  const ja = JA_PREFS[pref] || "";
  const short = ja === "北海道" ? ja : ja.replace(/[都府県]$/, "");
  // 「東京都」は中に「京都」を含み、「京都」で探すと東京も出てしまうので、東京は「東京」だけにする
  const full = pref === "13" ? "" : ja;
  return [englishName || "", full, short, regionWords(pref)].join(" ");
}

// 検索欄の言葉を、比べる形にそろえる(2026-12-25 品質テスト係)
// 「東京都」は上の理由で検索の言葉に入れていないため、そのままでは0件になる。
// 入力が都道府県の正式名(「東京都」「三重県」など)ちょうどのときだけ、「都」「府」「県」を外して探す。
// 「京都」のような短い形はそのまま(「京」にはしない)。
function searchTerm(query) {
  const q = String(query || "").trim();
  const isPref = Object.values(JA_PREFS).includes(q) && q !== "北海道";
  return (isPref ? q.replace(/[都府県]$/, "") : q).toLowerCase();
}

module.exports = { JA_PREFS, REGIONS, regionWords, prefWords, searchTerm };
