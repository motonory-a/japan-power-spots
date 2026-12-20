// Zen Name(副題 Your Name in Japanese Kanji。代表の決定 2026-12-20)
// 外国の人が名前(英字)を入れると、音が近く意味の良い漢字の当て字を出す。AIは使わない(アプリの中の辞書だけ・電波なしで動く)。
// 名前は端末の外に出さない。保存もしない(画面を閉じれば消える)。
// 無料:3案と、カードの柄2つ。買い切り:最大10案と、カードの柄すべて。
import React, { useState, useRef, useMemo } from "react";
import { SafeAreaView, ScrollView, View, Text, TextInput, Pressable, StyleSheet, ActivityIndicator, Linking, KeyboardAvoidingView, Platform } from "react-native";
import { StatusBar } from "expo-status-bar";
import * as Localization from "expo-localization";
import { useFonts } from "expo-font";
import * as Sharing from "expo-sharing";
import { captureRef } from "react-native-view-shot";
import { LANGS, LANG_LABEL, t, pickLang } from "./src/i18n.js";
import { makeKanjiNames } from "./src/engine/explain.js";
import { nameToKana } from "./src/engine/generate.js";
import { APP_NAME, PRIVACY_URL, TERMS_URL, CONTACT_EMAIL, FREE_COUNT, FULL_COUNT, CARD_STYLES } from "./src/config.js";
import { usePurchases } from "./src/purchases.js";
import { NameCard, FONT, CARD_W, CARD_H } from "./src/card/Card.js";

const C = { red: "#B7282E", paper: "#F7F1E3", ink: "#1E1A17", sub: "#6B5E4B", line: "#E2D6BF", gold: "#C9A227" };

function Btn({ label, onPress, kind = "main", disabled }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} disabled={disabled}
      style={[s.btn, kind === "main" ? s.btnMain : s.btnSub, disabled && { opacity: 0.4 }]}>
      <Text style={kind === "main" ? s.btnMainText : s.btnSubText}>{label}</Text>
    </Pressable>
  );
}
function Chip({ label, on, onPress, locked }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={[s.chip, on && s.chipOn]}>
      <Text style={[s.chipText, on && { color: "#fff" }]}>{locked ? "🔒 " : ""}{label}</Text>
    </Pressable>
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

function Unlock({ lang, pur, hidden }) {
  if (pur.own) return null;
  return (
    <View style={s.notice}>
      <Text style={s.h3}>{t(lang, "unlockTitle")}</Text>
      {hidden > 0 && <Text style={s.body}>{t(lang, "moreLocked", { n: hidden })}</Text>}
      <Text style={s.body}>{t(lang, "unlockBody", { n: FULL_COUNT })}</Text>
      {pur.ready ? <Btn label={t(lang, "buy", { price: pur.price })} onPress={pur.buy} disabled={pur.busy} />
        : <Text style={s.note}>{t(lang, "comingSoon")}</Text>}
      {pur.can && <Btn kind="sub" label={t(lang, "restore")} onPress={pur.restore} disabled={pur.busy} />}
      {!!pur.msg && <Text style={s.note}>{t(lang, pur.msg)}</Text>}
    </View>
  );
}

function Candidate({ lang, c, onCard }) {
  const [open, setOpen] = useState(false);
  return (
    <View style={s.card}>
      <Text style={s.kanji}>{c.kanji}</Text>
      <Text style={s.note}>{t(lang, "readingLabel")}: {c.readingRomaji} ({c.readingKana})</Text>
      <Text style={s.body}>{c.together}</Text>
      <Text style={s.body}>{c.theme}</Text>
      {open && c.parts.map((p, i) => (
        <View key={i} style={s.part}>
          <Text style={s.partKanji}>{p.kanji}</Text>
          <View style={{ flex: 1 }}>
            <Text style={s.partMeaning}>{p.meaning}</Text>
            <Text style={s.note}>{p.reading} ({p.readingKana}) · {p.readingType}</Text>
            <Text style={s.note}>{p.soundNote}</Text>
          </View>
        </View>
      ))}
      <View style={s.row}>
        <Btn kind="sub" label={t(lang, open ? "hideMeanings" : "showMeanings")} onPress={() => setOpen(!open)} />
        <Btn kind="main" label={t(lang, "makeCard")} onPress={() => onCard(c)} />
      </View>
    </View>
  );
}

function CardScreen({ lang, c, name, pur, onBack }) {
  const [vertical, setVertical] = useState(true);
  const [designId, setDesignId] = useState("scroll");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const ref = useRef(null);
  const design = CARD_STYLES.find((d) => d.id === designId) || CARD_STYLES[0];
  const choose = (d) => { if (!d.free && !pur.own) { setMsg(t(lang, "lockedDesign")); return; } setMsg(""); setDesignId(d.id); };
  const share = async () => {
    setBusy(true); setMsg("");
    try {
      if (!(await Sharing.isAvailableAsync())) { setMsg(t(lang, "shareUnavailable")); setBusy(false); return; }
      const uri = await captureRef(ref, { format: "png", quality: 1, result: "tmpfile", width: CARD_W * 4, height: CARD_H * 4 });
      await Sharing.shareAsync(uri, { mimeType: "image/png", UTI: "public.png" });
    } catch { setMsg(t(lang, "shareFailed")); }
    setBusy(false);
  };
  return (
    <ScrollView contentContainerStyle={s.page}>
      <Text style={s.h1}>{t(lang, "cardTitle")}</Text>
      <View style={{ alignItems: "center" }}>
        <View ref={ref} collapsable={false}>
          <NameCard candidate={c} design={design} vertical={vertical} name={name} romaji={`${c.readingRomaji} · ${c.readingKana}`} />
        </View>
      </View>
      <View style={s.grid}>
        <Chip label={t(lang, "vertical")} on={vertical} onPress={() => setVertical(true)} />
        <Chip label={t(lang, "horizontal")} on={!vertical} onPress={() => setVertical(false)} />
      </View>
      <Text style={s.h2}>{t(lang, "designLabel")}</Text>
      <View style={s.grid}>
        {CARD_STYLES.map((d) => <Chip key={d.id} label={t(lang, `design_${d.id}`)} on={designId === d.id} locked={!d.free && !pur.own} onPress={() => choose(d)} />)}
      </View>
      {!!msg && <Text style={s.note}>{msg}</Text>}
      <Btn label={t(lang, "share")} onPress={share} disabled={busy} />
      <Unlock lang={lang} pur={pur} hidden={0} />
      <Btn kind="sub" label={t(lang, "back")} onPress={onBack} />
    </ScrollView>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts({ [FONT]: require("./assets/fonts/YujiSyuku-KanjiName.ttf") });
  const [lang, setLang] = useState(pickLang(Localization.getLocales?.() || []));
  const [screen, setScreen] = useState("home");
  const [name, setName] = useState("");
  const [sound, setSound] = useState("");
  const [showSound, setShowSound] = useState(false);
  const [feel, setFeel] = useState(null); // null=名前から自動、"any" / "f" / "m"
  const [card, setCard] = useState(null);
  const pur = usePurchases();
  const limit = pur.own ? FULL_COUNT : FREE_COUNT;

  const away = screen !== "home";
  // 案を作るのは「見る」を押した後だけ(打っている途中では作らない)
  const result = useMemo(() => (away && name.trim() ? makeKanjiNames(name, { sound, style: feel, max: FULL_COUNT }) : null), [name, sound, feel, away]);
  // 雰囲気の初期値は、名前の辞書の性別の傾向から(利用者が押せば変わる)
  const autoFeel = useMemo(() => { const k = nameToKana(name); return k?.g === "f" ? "f" : k?.g === "m" ? "m" : "any"; }, [name]);

  if (!fontsLoaded) return <SafeAreaView style={s.root}><ActivityIndicator style={{ marginTop: 80 }} color={C.red} /></SafeAreaView>;

  const shown = result?.ok ? result.candidates.slice(0, limit) : [];
  const hidden = result?.ok ? Math.max(0, result.candidates.length - shown.length) : 0;
  const feelValue = feel || autoFeel;

  return (
    <SafeAreaView style={s.root}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        {screen === "home" && (
          <ScrollView contentContainerStyle={s.page} keyboardShouldPersistTaps="handled">
            <Text style={s.title}>{APP_NAME}</Text>
            <Text style={s.subtitle}>{t(lang, "subtitle")}</Text>
            <Text style={s.body}>{t(lang, "tagline")}</Text>
            <Text style={s.label}>{t(lang, "nameLabel")}</Text>
            <TextInput style={s.input} value={name} onChangeText={setName} placeholder={t(lang, "namePlaceholder")}
              autoCapitalize="words" autoCorrect={false} autoComplete="off" maxLength={40} returnKeyType="go"
              onSubmitEditing={() => name.trim() && setScreen("results")} />
            <Text style={s.label}>{t(lang, "feelLabel")}</Text>
            <View style={s.grid}>
              {[["any", "feelAny"], ["f", "feelF"], ["m", "feelM"]].map(([v, k]) => <Chip key={v} label={t(lang, k)} on={feelValue === v} onPress={() => setFeel(v)} />)}
            </View>
            {showSound ? (
              <View style={s.card}>
                <Text style={s.label}>{t(lang, "soundLabel")}</Text>
                <TextInput style={s.input} value={sound} onChangeText={setSound} placeholder={t(lang, "soundPlaceholder")} autoCapitalize="none" autoCorrect={false} maxLength={60} />
                <Text style={s.note}>{t(lang, "soundHelp")}</Text>
              </View>
            ) : <Text style={s.link} onPress={() => setShowSound(true)}>{t(lang, "soundToggle")}</Text>}
            <Btn label={t(lang, "make")} onPress={() => setScreen("results")} disabled={!name.trim()} />
            <Text style={s.note}>{t(lang, "offline")}</Text>
            <View style={s.row}>
              <Btn kind="sub" label={t(lang, "aboutTitle")} onPress={() => setScreen("about")} />
              <Btn kind="sub" label={t(lang, "settings")} onPress={() => setScreen("settings")} />
            </View>
            <Links lang={lang} />
          </ScrollView>
        )}
        {screen === "results" && (
          <ScrollView contentContainerStyle={s.page}>
            <Text style={s.h1}>{t(lang, "resultsTitle")}</Text>
            {!result?.ok ? (
              <View style={s.notice}><Text style={s.body}>{t(lang, "unreadable")}</Text></View>
            ) : (
              <>
                <Text style={s.body}>{t(lang, "heardAs", { kana: result.kana, romaji: result.kanaRomaji })}</Text>
                {result.ignored.length > 0 && <Text style={s.note}>{t(lang, "firstNameOnly", { word: result.word })}</Text>}
                {lang !== "en" && <Text style={s.note}>{t(lang, "englishNote")}</Text>}
                {shown.map((c) => <Candidate key={c.kanji} lang={lang} c={c} onCard={(x) => { setCard(x); setScreen("card"); }} />)}
                <Unlock lang={lang} pur={pur} hidden={hidden} />
              </>
            )}
            <View style={s.card}>
              <Text style={s.label}>{t(lang, "soundToggle")}</Text>
              <TextInput style={s.input} value={sound} onChangeText={setSound} placeholder={t(lang, "soundPlaceholder")} autoCapitalize="none" autoCorrect={false} maxLength={60} />
              <Text style={s.note}>{t(lang, "soundHelp")}</Text>
            </View>
            <Text style={s.note}>{t(lang, "aboutBody1")}</Text>
            <Btn kind="sub" label={t(lang, "newName")} onPress={() => { setSound(""); setFeel(null); setScreen("home"); }} />
          </ScrollView>
        )}
        {screen === "card" && card && <CardScreen lang={lang} c={card} name={name.trim().split(/\s+/)[0]} pur={pur} onBack={() => setScreen("results")} />}
        {screen === "about" && (
          <ScrollView contentContainerStyle={s.page}>
            <Text style={s.h1}>{t(lang, "aboutTitle")}</Text>
            {["aboutBody1", "aboutBody2", "aboutBody3", "offline"].map((k) => <View key={k} style={s.card}><Text style={s.body}>{t(lang, k)}</Text></View>)}
            <Btn kind="sub" label={t(lang, "back")} onPress={() => setScreen("home")} />
          </ScrollView>
        )}
        {screen === "settings" && (
          <ScrollView contentContainerStyle={s.page}>
            <Text style={s.h1}>{t(lang, "settings")}</Text>
            <Text style={s.h2}>{t(lang, "language")}</Text>
            <View style={s.grid}>
              {LANGS.map((l) => <Chip key={l} label={LANG_LABEL[l]} on={lang === l} onPress={() => setLang(l)} />)}
            </View>
            {pur.own ? <View style={s.card}><Text style={s.body}>{t(lang, "owned")}</Text></View> : <Unlock lang={lang} pur={pur} hidden={0} />}
            <Text style={s.h2}>{t(lang, "contact")}</Text>
            <Text style={s.link} onPress={() => Linking.openURL(`mailto:${CONTACT_EMAIL}`)}>{CONTACT_EMAIL}</Text>
            <Links lang={lang} />
            <Btn kind="sub" label={t(lang, "back")} onPress={() => setScreen("home")} />
          </ScrollView>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.paper },
  page: { padding: 20, paddingBottom: 48, gap: 12 },
  title: { fontSize: 30, fontWeight: "800", color: C.red, marginTop: 8 },
  h1: { fontSize: 24, fontWeight: "800", color: C.ink },
  h2: { fontSize: 18, fontWeight: "700", color: C.ink, marginTop: 4 },
  h3: { fontSize: 16, fontWeight: "700", color: C.red },
  label: { fontSize: 14, color: C.sub, fontWeight: "600" },
  subtitle: { fontSize: 15, fontWeight: "600", color: C.sub, marginTop: -4 },
  body: { fontSize: 16, lineHeight: 24, color: C.ink },
  note: { fontSize: 13, lineHeight: 19, color: C.sub },
  input: { backgroundColor: "#fff", borderWidth: 1, borderColor: C.line, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 18, color: C.ink },
  card: { backgroundColor: "#fff", borderRadius: 12, padding: 16, gap: 8, borderWidth: 1, borderColor: C.line },
  notice: { backgroundColor: "#FFF4D6", borderRadius: 12, padding: 14, gap: 8, borderWidth: 1, borderColor: C.gold },
  kanji: { fontFamily: FONT, fontSize: 48, color: C.ink, letterSpacing: 4 },
  part: { flexDirection: "row", gap: 12, alignItems: "center", borderTopWidth: 1, borderTopColor: C.line, paddingTop: 8 },
  partKanji: { fontFamily: FONT, fontSize: 34, color: C.red, width: 44, textAlign: "center" },
  partMeaning: { fontSize: 16, fontWeight: "700", color: C.ink },
  row: { flexDirection: "row", gap: 10, flexWrap: "wrap" },
  btn: { borderRadius: 12, paddingVertical: 14, paddingHorizontal: 16, alignItems: "center", flexGrow: 1 },
  btnMain: { backgroundColor: C.red },
  btnSub: { backgroundColor: "#fff", borderWidth: 1, borderColor: C.red },
  btnMainText: { color: "#fff", fontSize: 17, fontWeight: "700" },
  btnSubText: { color: C.red, fontSize: 16, fontWeight: "600" },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { borderWidth: 1, borderColor: C.red, borderRadius: 20, paddingVertical: 8, paddingHorizontal: 14, backgroundColor: "#fff" },
  chipOn: { backgroundColor: C.red },
  chipText: { fontSize: 15, color: C.red },
  links: { flexDirection: "row", gap: 20, justifyContent: "center", marginTop: 8 },
  link: { color: C.sub, textDecorationLine: "underline", fontSize: 14 },
});
