const key = "saved-onsen-v1";
export const loadIds = () => JSON.parse(localStorage.getItem(key) ?? "[]");
export function storeIds(ids) {
  if (ids.length) localStorage.setItem(key, JSON.stringify(ids));
  else localStorage.removeItem(key);
}
