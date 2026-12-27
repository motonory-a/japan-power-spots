const fold = text => text.normalize("NFKC").toLowerCase().replace(/\s+/g, "");
export function matches(data, query, savedOnly, saved, canSee) {
  const term = fold(query);
  return data.facilities.filter(f => {
    if (!canSee(f.region) || (savedOnly && !saved.includes(f.id))) return false;
    const r = data.regions.find(x => x.id === f.region);
    return [f.name_en, f.name_ja, f.address_ja || "", r.name_ja, r.name_en].some(v => fold(v).includes(term));
  });
}
export function validIds(data, ids) {
  if (!Array.isArray(ids)) throw new Error("Invalid list");
  return data.facilities.filter(f => ids.includes(f.id)).map(f => f.id);
}


// DUET-126 の原表では料金と時間の出典日が異なることがある。
// 未知の表記は推定した日付を表示せず、原表の注記に戻す。
export function visitDates(asOf) {
  const dates = asOf.match(/\d{4}-\d{2}-\d{2}/g) || [];
  const [a,b] = dates;
  const copied = asOf.includes("写し");
  const checked = date => ({date, copy:false});
  const snapshot = date => ({date, copy:true});
  if (asOf === a) return {hours:checked(a), price:checked(a)};
  if (asOf.startsWith("日付不明の写し")) {
    const unknown = {date:a, copy:true, undated:true};
    return {hours:unknown,price:unknown};
  }
  if (copied && a && dates.length === 1) return {hours:snapshot(a), price:snapshot(a)};
  if (b && asOf.includes("の写し(料金)・")) return {hours:snapshot(b), price:snapshot(a)};
  if (b && asOf.includes("(料金は")) return {hours:checked(a), price:snapshot(b)};
  if (b && asOf.includes("(時間・料金は")) return {hours:snapshot(b), price:snapshot(b)};
  if (b && asOf.includes("(市のページは")) return {hours:snapshot(b), price:snapshot(b)};
  return {hours:{date:asOf}, price:{date:asOf}};
}
export function mapPage(rows, index) {
  const size = 12;
  const pages = Math.max(1,Math.ceil(rows.length / size));
  const current = Math.max(0,Math.min(index,pages-1));
  return {current,pages,items:rows.slice(current*size,(current+1)*size)};
}
