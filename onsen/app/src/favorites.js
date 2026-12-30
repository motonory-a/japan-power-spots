import { File, Paths } from "expo-file-system";
const file = () => new File(Paths.document, "saved-onsen-v1.json");
export function loadIds() {
  const f = file();
  return f.exists ? JSON.parse(f.textSync()) : [];
}
export function storeIds(ids) {
  const f = file();
  if (ids.length) f.write(JSON.stringify(ids));
  else if (f.exists) f.delete();
}
