// Omikuji Lens(おみくじレンズ)
// 撮る → 読む → 結果(吉凶・項目ごとの意味・結ぶ/持ち帰る)。読めないときは「自分で選ぶ」(電波なしで動く)。
// お守り(2026-12-20 追加):撮る → 読む(種類・文字・寺社名は信頼度つき)→ 持ち方・避けること・返納の案内 → マイお守り帳(端末の中だけ)。
//   回数はおみくじと合算(サーバーが数える)。1年後のお知らせはユーザーが選んだときだけ。
// 当社は占わない。紙に書いてあることを訳して説明するだけ。
// 写真を外のAIに送るのは、同意の画面で「同意する」を押した後だけ(Apple の決まり 5.1.2)。
import React, { useEffect, useState, useCallback, useRef } from "react";
import { SafeAreaView, ScrollView, View, Text, Pressable, ActivityIndicator, Linking } from "react-native";
import * as Localization from "expo-localization";
import * as ImagePicker from "expo-image-picker";
import * as SecureStore from "expo-secure-store";
import { LANGS, LANG_LABEL, t, pickLang } from "./src/i18n.js";
import { FORTUNES, SECTIONS, PHRASES, fortuneByKey, sectionByKey } from "./src/dict.js";
import { PRIVACY_URL, TERMS_URL, PAID_PER_DAY } from "./src/config.js";
import { getDeviceId, loadConsent, saveConsent } from "./src/device.js";
import { preparePhoto, readPhoto, fetchStatus } from "./src/api.js";
import { usePurchases } from "./src/purchases.js";
import { C, Btn, s } from "./src/ui.js";
import { OmamoriResult, OmamoriManual, OmamoriBook } from "./src/OmamoriScreens.js";
import { entryFromResult, omamoriByKey } from "./src/omamori.js";
import { book } from "./src/omamoriDevice.js";

const LANG_KEY = "omikujiLang";
const ASKED_KEY = "omikujiConsentAsked";

// サーバーの答えを、画面の文言キーにする
const REASON_TEXT = { low_confidence: "lowConfidence", not_omikuji: "notOmikuji", not_ready: "notReady", offline: "offline", free_used_up: "freeUsedUp", free_paused: "notReady", day_limit: "dayLimit", too_large: "lowConfidence" };
// お守りのときだけ言い方を変えるもの(ほかはおみくじと同じ)
const REASON_TEXT_OMAMORI = { ...REASON_TEXT, low_confidence: "omaLowConfidence", not_omamori: "omaNotOmamori", too_large: "omaLowConfidence" };

function Ladder({ lang, current }) {
  return (
    <View style={s.card}>
      <Text style={s.h2}>{t(lang, "ladderTitle")}</Text>
      {FORTUNES.map((f) => (
        <View key={f.key} style={[s.rung, f.key === current && s.rungOn]}>
          <Text style={[s.rungKanji, f.key === current && { color: "#fff" }]}>{f.kanji}</Text>
          <Text style={[s.rungName, f.key === current && { color: "#fff" }]}>{f.name[lang]}</Text>
        </View>
      ))}
      <Text style={s.note}>{t(lang, "ladderNote")}</Text>
    </View>
  );
}

function After({ lang }) {
  return (
    <View style={s.card}>
      <Text style={s.h2}>{t(lang, "afterTitle")}</Text>
      <Text style={s.body}>{t(lang, "afterBody")}</Text>
      <Text style={s.body}>・{t(lang, "afterTie")}</Text>
      <Text style={s.body}>・{t(lang, "afterKeep")}</Text>
    </View>
  );
}

function Links({ lang }) {
  return (
    <View style={s.links}>
      <Text style={s.link} onPress={() => Linking.openURL(PRIVACY_URL)}>{t(lang, "privacy")}</Text>
      <Text style={s.link} onPress={() => Linking.openURL(TERMS_URL)}>{t(lang, "terms")}</Text>
    </View>
  );
}

// 同意の画面(写真を外のAIに送る前)
function Consent({ lang, onAgree, onLater }) {
  return (
    <ScrollView contentContainerStyle={s.page}>
      <Text style={s.h1}>{t(lang, "consentTitle")}</Text>
      <View style={s.card}><Text style={s.body}>{t(lang, "notFortune")}</Text></View>
      <View style={s.card}><Text style={s.body}>{t(lang, "consentBody")}</Text></View>
      <Btn label={t(lang, "consentAgree")} onPress={onAgree} />
      <Btn kind="sub" label={t(lang, "consentLater")} onPress={onLater} />
      <Links lang={lang} />
    </ScrollView>
  );
}

function Result({ lang, result, onBack }) {
  const f = fortuneByKey(result.fortune?.key);
  return (
    <ScrollView contentContainerStyle={s.page}>
      <Text style={s.h1}>{t(lang, "resultTitle")}</Text>
      <View style={s.card}>
        <Text style={s.label}>{t(lang, "fortuneLabel")}</Text>
        {f ? (<><Text style={s.big}>{f.kanji}</Text><Text style={s.body}>{f.romaji} — {f.name[lang]}</Text></>)
          : (<Text style={s.body}>{result.fortune?.original ? result.fortune.original : t(lang, "noFortune")}</Text>)}
        {!!result.number && <Text style={s.note}>{t(lang, "numberLabel")}: {result.number}</Text>}
      </View>
      {f && <Ladder lang={lang} current={f.key} />}
      {result.sections?.length > 0 && <Text style={s.h2}>{t(lang, "sectionsTitle")}</Text>}
      {(result.sections || []).map((sec, i) => {
        const d = sectionByKey(sec.key);
        return (
          <View key={i} style={s.card}>
            <Text style={s.h3}>{d.name[lang]}{d.kanji ? `  ${d.kanji}` : ""}</Text>
            <Text style={s.note}>{t(lang, "original")}: {sec.original}{sec.reading ? ` (${sec.reading})` : ""}</Text>
            <Text style={s.body}>{sec.meaning}</Text>
          </View>
        );
      })}
      {!!result.poem?.original && (
        <View style={s.card}>
          <Text style={s.h2}>{t(lang, "poemTitle")}</Text>
          <Text style={s.note}>{result.poem.original}</Text>
          <Text style={s.body}>{result.poem.meaning}</Text>
        </View>
      )}
      {(result.unreadable || []).length > 0 && (
        <View style={s.card}>
          <Text style={s.h3}>{t(lang, "unreadable")}</Text>
          {result.unreadable.map((u, i) => <Text key={i} style={s.body}>・{u}</Text>)}
        </View>
      )}
      <After lang={lang} />
      <Text style={s.note}>{t(lang, "notFortune")}</Text>
      <Btn kind="sub" label={t(lang, "back")} onPress={onBack} />
    </ScrollView>
  );
}

// 自分で選ぶ(読めないとき・電波が無いとき。無料で何回でも)
function Manual({ lang, onBack, message }) {
  const [fk, setFk] = useState(null);
  const [sk, setSk] = useState(null);
  return (
    <ScrollView contentContainerStyle={s.page}>
      <Text style={s.h1}>{t(lang, "manualTitle")}</Text>
      {!!message && <View style={s.notice}><Text style={s.body}>{message}</Text></View>}
      <Text style={s.h2}>{t(lang, "manualStep1")}</Text>
      <View style={s.grid}>
        {FORTUNES.map((f) => (
          <Pressable key={f.key} onPress={() => setFk(f.key)} style={[s.chip, fk === f.key && s.chipOn]}>
            <Text style={[s.chipText, fk === f.key && { color: "#fff" }]}>{f.kanji}</Text>
          </Pressable>
        ))}
      </View>
      {fk && <Ladder lang={lang} current={fk} />}
      <Text style={s.h2}>{t(lang, "manualStep2")}</Text>
      <View style={s.grid}>
        {SECTIONS.map((x) => (
          <Pressable key={x.key} onPress={() => setSk(x.key)} style={[s.chip, sk === x.key && s.chipOn]}>
            <Text style={[s.chipText, sk === x.key && { color: "#fff" }]}>{x.kanji}</Text>
          </Pressable>
        ))}
      </View>
      {sk && (() => { const d = sectionByKey(sk); return (
        <View style={s.card}><Text style={s.h3}>{d.name[lang]}  {d.kanji} ({d.romaji})</Text><Text style={s.body}>{d.about[lang]}</Text></View>
      ); })()}
      <View style={s.card}>
        <Text style={s.h2}>{t(lang, "phrasesTitle")}</Text>
        {PHRASES.map((p) => <Text key={p.jp} style={s.body}>{p.jp} ({p.romaji}) — {p.mean[lang]}</Text>)}
      </View>
      <After lang={lang} />
      <Btn kind="sub" label={t(lang, "back")} onPress={onBack} />
    </ScrollView>
  );
}

function Settings({ lang, setLang, consent, onWithdraw, onConsent, pur, onBack }) {
  return (
    <ScrollView contentContainerStyle={s.page}>
      <Text style={s.h1}>{t(lang, "settings")}</Text>
      <Text style={s.h2}>{t(lang, "chooseLang")}</Text>
      <View style={s.grid}>
        {LANGS.map((l) => (
          <Pressable key={l} onPress={() => setLang(l)} style={[s.chip, lang === l && s.chipOn]}>
            <Text style={[s.chipText, lang === l && { color: "#fff" }]}>{LANG_LABEL[l]}</Text>
          </Pressable>
        ))}
      </View>
      <View style={s.card}>
        <Text style={s.h2}>{t(lang, "passTitle")}</Text>
        <Text style={s.body}>{t(lang, "passBody", { n: PAID_PER_DAY })}</Text>
        {pur.own ? <Text style={s.body}>{t(lang, "owned")}</Text>
          : pur.ready ? <Btn label={t(lang, "buy", { price: pur.price })} onPress={pur.buy} disabled={pur.busy} />
          : <Text style={s.note}>{t(lang, "comingSoon")}</Text>}
        {pur.can && <Btn kind="sub" label={t(lang, "restore")} onPress={pur.restore} disabled={pur.busy} />}
        {!!pur.msg && <Text style={s.note}>{t(lang, pur.msg)}</Text>}
      </View>
      {consent ? <Btn kind="sub" label={t(lang, "consentWithdraw")} onPress={onWithdraw} />
        : <Btn kind="sub" label={t(lang, "consentTitle")} onPress={onConsent} />}
      <Links lang={lang} />
      <Btn kind="sub" label={t(lang, "back")} onPress={onBack} />
    </ScrollView>
  );
}

export default function App() {
  const [lang, setLangState] = useState(pickLang(Localization.getLocales?.() || []));
  const [screen, setScreen] = useState("loading");
  const [consent, setConsent] = useState(false);
  const [deviceId, setDeviceId] = useState(null);
  const [status, setStatus] = useState(null);
  const [result, setResult] = useState(null);
  const [message, setMessage] = useState("");
  const [after, setAfter] = useState(null); // 同意・作法のあとに開くもの("camera" / "library")
  const [mannersSeen, setMannersSeen] = useState(false);
  const [omaMannersSeen, setOmaMannersSeen] = useState(false);
  const [target, setTarget] = useState("omikuji"); // 読むもの("omikuji" / "omamori")
  const [omaResult, setOmaResult] = useState(null);
  const [omaSaved, setOmaSaved] = useState(false);
  const [bookList, setBookList] = useState([]);
  const [bookMsg, setBookMsg] = useState("");
  const pur = usePurchases(deviceId);

  useEffect(() => { (async () => {
    try { const l = await SecureStore.getItemAsync(LANG_KEY); if (LANGS.includes(l)) setLangState(l); } catch {}
    const id = await getDeviceId(); setDeviceId(id);
    const agreed = await loadConsent(); setConsent(agreed);
    let asked = null; try { asked = await SecureStore.getItemAsync(ASKED_KEY); } catch {}
    setStatus(await fetchStatus(id));
    // 初めて開いたとき(まだ答えていない)は同意の画面から始まる
    setScreen(!agreed && !asked ? "consent" : "home");
  })(); }, []);

  const setLang = useCallback((l) => { setLangState(l); SecureStore.setItemAsync(LANG_KEY, l).catch(() => {}); }, []);
  const markAsked = () => SecureStore.setItemAsync(ASKED_KEY, "1").catch(() => {});

  const openPicker = useCallback(async (kind, what = "omikuji") => {
    const perm = kind === "camera" ? await ImagePicker.requestCameraPermissionsAsync() : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) { setScreen("home"); return; }
    const opts = { mediaTypes: ["images"], quality: 1, exif: false };
    const r = kind === "camera" ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
    if (r.canceled || !r.assets?.[0]) { setScreen("home"); return; }
    const a = r.assets[0];
    setScreen("reading");
    let out;
    try { out = await readPhoto({ consent, deviceId, lang, kind: what, base64: await preparePhoto(a.uri, a.width, a.height) }); }
    catch { out = { ok: false, reason: "low_confidence" }; }
    if (out.status) setStatus(out.status);
    if (out.ok && what === "omamori") { setOmaResult(out.result); setOmaSaved(false); setScreen("omamoriResult"); return; }
    if (out.ok) { setResult(out.result); setScreen("result"); return; }
    const key = (what === "omamori" ? REASON_TEXT_OMAMORI : REASON_TEXT)[out.reason] || "notReady";
    setMessage(t(lang, key, { n: PAID_PER_DAY }));
    setScreen(what === "omamori" ? "omamoriManual" : "manual");
  }, [consent, deviceId, lang]);

  // 撮る/選ぶ:同意が無ければ同意の画面へ。初回は作法の一言を出してから開く
  const start = (kind, what = "omikuji") => {
    setAfter(kind); setTarget(what);
    if (!consent) { setScreen("consent"); return; }
    if (what === "omamori") {
      // お守りは「受けたあと、自分の手元で撮る」の案内を先に出す
      if (!omaMannersSeen) { setScreen("omamoriManners"); return; }
      openPicker(kind, "omamori"); return;
    }
    if (!mannersSeen) { setScreen("manners"); return; }
    openPicker(kind);
  };

  // マイお守り帳(端末の中だけ)
  const reminderTexts = (e) => ({ title: t(lang, "reminderTitle"), body: t(lang, "reminderBody", { type: omamoriByKey(e.typeKey).name[lang] }) });
  const REMIND_MSG = { denied: "omaRemindDenied", past: "omaRemindPast", failed: "omaRemindFailed" };
  const openBook = async () => { setBookMsg(""); setBookList(await book.list()); setScreen("omamoriBook"); };
  // 「保存」の2度押しで同じお守りが2件入らないように、保存中は受け付けない
  const savingOma = useRef(false);
  const saveOmamori = async () => {
    if (savingOma.current || omaSaved) return; savingOma.current = true;
    try { await book.add(entryFromResult(omaResult, { lang })); setOmaSaved(true); } finally { savingOma.current = false; }
  };
  const onRemind = async (id, on) => {
    const r = await book.setReminder(id, on, { texts: reminderTexts });
    setBookList(r.list || (await book.list()));
    setBookMsg(r.ok ? (on ? t(lang, "omaRemindSet", { date: r.at ? r.at.toLocaleDateString() : "" }) : "") : t(lang, REMIND_MSG[r.reason] || "omaRemindPast"));
  };
  const onShift = async (id, months) => {
    const r = await book.shiftReceived(id, months, { texts: reminderTexts });
    setBookList(r.list || (await book.list()));
    // 日付をずらしてお知らせを入れ直せなかったときは、そのことを伝える
    setBookMsg(r.ok && r.reminder && r.reminder !== "moved" ? t(lang, REMIND_MSG[r.reminder] || "omaRemindPast") : "");
  };
  const onDelete = async (id) => { setBookList(await book.remove(id)); setBookMsg(""); };

  if (screen === "loading") return <SafeAreaView style={s.root}><ActivityIndicator style={{ marginTop: 80 }} color={C.red} /></SafeAreaView>;

  const left = status ? (status.paid ? t(lang, "paidLeft", { n: status.dayLeft }) : t(lang, "freeLeft", { n: status.freeLeft })) : "";

  return (
    <SafeAreaView style={s.root}>
      {screen === "consent" && (
        <Consent lang={lang}
          onAgree={async () => { await saveConsent(true); setConsent(true); markAsked(); setScreen(after ? (target === "omamori" ? "omamoriManners" : "manners") : "home"); }}
          onLater={() => { markAsked(); setAfter(null); setScreen("home"); }} />
      )}
      {screen === "home" && (
        <ScrollView contentContainerStyle={s.page}>
          <Text style={s.title}>Omikuji Lens</Text>
          <Text style={s.body}>{t(lang, "tagline")}</Text>
          <View style={s.card}><Text style={s.body}>{t(lang, "notFortune")}</Text></View>
          {!!left && <Text style={s.note}>{left}</Text>}
          <Btn label={t(lang, "scan")} onPress={() => start("camera")} />
          <Btn kind="sub" label={t(lang, "pickPhoto")} onPress={() => start("library")} />
          <Btn label={t(lang, "omaScan")} onPress={() => start("camera", "omamori")} />
          <Btn kind="sub" label={t(lang, "omaBook")} onPress={openBook} />
          <Btn kind="sub" label={t(lang, "manual")} onPress={() => { setMessage(""); setScreen("manual"); }} />
          <Btn kind="sub" label={t(lang, "settings")} onPress={() => setScreen("settings")} />
          <Links lang={lang} />
        </ScrollView>
      )}
      {screen === "manners" && (
        <ScrollView contentContainerStyle={s.page}>
          <Text style={s.h1}>{t(lang, "mannersTitle")}</Text>
          {["manners1", "manners2", "manners3"].map((k) => <View key={k} style={s.card}><Text style={s.body}>{t(lang, k)}</Text></View>)}
          <Btn label={t(lang, "mannersOk")} onPress={() => { setMannersSeen(true); openPicker(after || "camera"); }} />
          <Btn kind="sub" label={t(lang, "back")} onPress={() => setScreen("home")} />
        </ScrollView>
      )}
      {screen === "omamoriManners" && (
        <ScrollView contentContainerStyle={s.page}>
          <Text style={s.h1}>{t(lang, "omaMannersTitle")}</Text>
          {["omaManners1", "omaManners2", "omaManners3"].map((k) => <View key={k} style={s.card}><Text style={s.body}>{t(lang, k)}</Text></View>)}
          <Btn label={t(lang, "mannersOk")} onPress={() => { setOmaMannersSeen(true); openPicker(after || "camera", "omamori"); }} />
          <Btn kind="sub" label={t(lang, "back")} onPress={() => setScreen("home")} />
        </ScrollView>
      )}
      {screen === "reading" && (
        <View style={[s.page, { alignItems: "center" }]}><ActivityIndicator size="large" color={C.red} /><Text style={s.body}>{t(lang, target === "omamori" ? "omaReading" : "reading")}</Text></View>
      )}
      {screen === "result" && result && <Result lang={lang} result={result} onBack={() => setScreen("home")} />}
      {screen === "manual" && <Manual lang={lang} message={message} onBack={() => setScreen("home")} />}
      {screen === "omamoriResult" && omaResult && <OmamoriResult lang={lang} result={omaResult} saved={omaSaved} onSave={saveOmamori} onBack={() => setScreen("home")} />}
      {screen === "omamoriManual" && <OmamoriManual lang={lang} message={message} onBack={() => setScreen("home")} />}
      {screen === "omamoriBook" && <OmamoriBook lang={lang} list={bookList} msg={bookMsg} onShift={onShift} onRemind={onRemind} onDelete={onDelete} onBack={() => setScreen("home")} />}
      {screen === "settings" && (
        <Settings lang={lang} setLang={setLang} consent={consent} pur={pur}
          onWithdraw={async () => { await saveConsent(false); setConsent(false); }}
          onConsent={() => setScreen("consent")} onBack={() => setScreen("home")} />
      )}
    </SafeAreaView>
  );
}
