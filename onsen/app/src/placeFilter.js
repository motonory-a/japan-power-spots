const fold = text => text.normalize("NFKC").toLowerCase().replace(/\s+/g, "");
export function matches(data, query, savedOnly, saved, canSee) {
  const term = fold(query);
  return data.facilities.filter(f => {
    if (!canSee(f.region) || (savedOnly && !saved.includes(f.id))) return false;
    const r = data.regions.find(x => x.id === f.region);
    return [f.name_en, f.name_ja, r.name_ja, r.name_en].some(v => fold(v).includes(term));
  });
}
export function validIds(data, ids) {
  if (!Array.isArray(ids)) throw new Error("Invalid list");
  return data.facilities.filter(f => ids.includes(f.id)).map(f => f.id);
}
