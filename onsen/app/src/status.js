// タトゥーの扱い(公式の決まり)の表示。決まり:「未確認」を OK と見せない。知らない値はすべて「未確認」として扱う。
// 引数は 層B の1件(公式の情報)か null。公式の情報が無い施設は「未確認」。
// 公式=塗りつぶしの札(色つき)。入った人の報告は reports.js で、線だけの札・色なしにする(形で混ざらないように。設計書 3-1)。
export const STATUS = {
  ok: { key: "statusOk", color: "#2E7D32", icon: "✓" },
  cover: { key: "statusCover", color: "#B26A00", icon: "◐" },
  private_only: { key: "statusPrivate", color: "#5E35B1", icon: "◐" },
  ng: { key: "statusNg", color: "#C62828", icon: "✕" },
  unverified: { key: "statusUnverified", color: "#757575", icon: "?" },
};
export const statusOf = (f) => (f && Object.prototype.hasOwnProperty.call(STATUS, f.tattoo) ? STATUS[f.tattoo] : STATUS.unverified);
// 「タトゥーOKだけ」の絞り込み。公式で OK と確かめたものだけ(未確認・条件つき・報告だけの施設は入れない)
export const isTattooOk = (f) => statusOf(f) === STATUS.ok;
// 公式の確認日が12か月を過ぎたか(過ぎたら「確認から1年以上」と出す。設計書 3-5)
export const monthsSince = (date, today = new Date()) => {
  const d = new Date(String(date) + (String(date).length === 7 ? "-01" : "") + "T00:00:00Z");
  if (Number.isNaN(d.getTime())) return Infinity;
  return (today.getUTCFullYear() - d.getUTCFullYear()) * 12 + (today.getUTCMonth() - d.getUTCMonth());
};
export const isStale = (date, today) => monthsSince(date, today) >= 12;
