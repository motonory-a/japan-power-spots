// 買い切り(RevenueCat)。形だけ用意してある。
// 鍵(RevenueCat の公開キー appl_…)はまだ入れていない。空のあいだは「準備中」と出て、買う画面は動かない。
// 鍵を入れる・商品を作るのは、App Store Connect と RevenueCat の設定が済んでから(総合担当が行う)。
// 端末の印(deviceId)を RevenueCat の利用者IDにして、サーバーが「買った人か」を確かめられるようにする。
import { useEffect, useState, useCallback } from "react";
import { Platform } from "react-native";
import { PRODUCT_ID, ENTITLEMENT, PRICE_FALLBACK } from "./config.js";

export const RC_KEYS = { ios: "", android: "" };
const RC_KEY = RC_KEYS[Platform.OS] || "";

let Purchases = null;
const load = () => {
  if (Purchases || !RC_KEY || Platform.OS === "web") return Purchases;
  try { Purchases = require("react-native-purchases").default; } catch { Purchases = null; }
  return Purchases;
};
const owns = (info) => !!info?.entitlements?.active?.[ENTITLEMENT];

export function usePurchases(deviceId) {
  const [pkg, setPkg] = useState(null);
  const [own, setOwn] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const can = !!RC_KEY && Platform.OS !== "web" && !!deviceId;

  useEffect(() => {
    if (!can) return;
    (async () => {
      try {
        const P = load(); if (!P) return;
        P.configure({ apiKey: RC_KEY, appUserID: deviceId });
        const o = await P.getOfferings();
        setPkg((o.current?.availablePackages || []).find((p) => p.product?.identifier === PRODUCT_ID) || null);
        setOwn(owns(await P.getCustomerInfo()));
      } catch {}
    })();
  }, [can, deviceId]);

  const buy = useCallback(async () => {
    const P = load(); if (!pkg || !P || busy) return;
    setBusy(true); setMsg("");
    try { const r = await P.purchasePackage(pkg); const o = owns(r?.customerInfo); setOwn(o); setMsg(o ? "bought" : ""); }
    catch (e) { if (!e?.userCancelled) setMsg("buyFailed"); }
    setBusy(false);
  }, [pkg, busy]);

  const restore = useCallback(async () => {
    const P = load(); if (!P || busy) return;
    setBusy(true); setMsg("");
    try { const o = owns(await P.restorePurchases()); setOwn(o); setMsg(o ? "restored" : "nothingToRestore"); }
    catch { setMsg("restoreFailed"); }
    setBusy(false);
  }, [busy]);

  const price = pkg?.product?.priceString || PRICE_FALLBACK;
  // msg は文言のキー(画面側で t(lang, msg) にして出す)
  return { can, ready: can && !!pkg, own, busy, msg, buy, restore, price };
}
