// 中継サーバーとのやりとり。写真を送るのは readPhoto だけ。同意が無いときは送らない。
// kind:読むものの種類("omikuji" / "omamori")。回数はサーバーで合算して数える。
import * as ImageManipulator from "expo-image-manipulator";
import { API_URL, MAX_EDGE } from "./config.js";

// 写真を縮めて、位置などの付属情報(Exif)を落とした JPEG にする(作り直すので付属情報は付かない)
export async function preparePhoto(uri, width, height) {
  const long = Math.max(width || 0, height || 0);
  const actions = long > MAX_EDGE ? [width >= height ? { resize: { width: MAX_EDGE } } : { resize: { height: MAX_EDGE } }] : [];
  const out = await ImageManipulator.manipulateAsync(uri, actions, { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG, base64: true });
  return out.base64;
}

export const KINDS = ["omikuji", "omamori"];
export async function readPhoto({ consent, deviceId, lang, kind = "omikuji", base64 }) {
  if (!consent) return { ok: false, reason: "no_consent", fallback: "manual" };
  if (!KINDS.includes(kind)) return { ok: false, reason: "bad_kind", fallback: "manual" };
  if (!API_URL) return { ok: false, reason: "not_ready", fallback: "manual" };
  try {
    const r = await fetch(`${API_URL}/read`, {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ deviceId, lang, kind, image: base64, mime: "image/jpeg" }),
    });
    const d = await r.json().catch(() => ({}));
    if (r.ok && d.ok) return d;
    return { ok: false, reason: d.reason || d.error || "server_error", status: d.status, fallback: "manual" };
  } catch { return { ok: false, reason: "offline", fallback: "manual" }; }
}

export async function fetchStatus(deviceId) {
  if (!API_URL) return null;
  try { const r = await fetch(`${API_URL}/status?deviceId=${encodeURIComponent(deviceId)}`); return r.ok ? await r.json() : null; } catch { return null; }
}
