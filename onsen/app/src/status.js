// タトゥーの扱いの表示。決まり:「未確認」を OK と見せない。知らない値はすべて「未確認」として扱う。
export const STATUS = {
  ok: { key: "statusOk", color: "#2E7D32", icon: "✓" },
  conditional: { key: "statusConditional", color: "#B26A00", icon: "◐" },
  cover: { key: "statusCover", color: "#B26A00", icon: "◐" },
  private_only: { key: "statusPrivate", color: "#5E35B1", icon: "◐" },
  ng: { key: "statusNg", color: "#C62828", icon: "✕" },
  unverified: { key: "statusUnverified", color: "#616161", icon: "?" },
};
export const statusOf = (f) => (f && Object.prototype.hasOwnProperty.call(STATUS, f.tattoo) ? STATUS[f.tattoo] : STATUS.unverified);
// 「タトゥーOKだけ」の絞り込み。公式で OK と確かめたものだけ(未確認・条件つきは入れない)
export const isTattooOk = (f) => statusOf(f) === STATUS.ok;
