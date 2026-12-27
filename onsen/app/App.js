// 温泉えらびと入り方(英語名 Onsen Ready。代表の決定 2026-12-20)
// 海外の旅行者向け。タトゥーの扱い(公式の出典と最終確認日つき)・受付カード(日英と読み上げ)・入浴の作法・泉質の英語解説。
// AIは使わない。データはアプリの中だけ(電波なしで読める)。外へ何も送らない。地図・公式ページ・メールは外のアプリで開く。
// 無料:一部の地域と受付カード2枚。買い切り:全地域と受付カードすべて。
import React, { useState, useMemo } from "react";
import { SafeAreaView, ScrollView, View, Text, TextInput, Pressable, StyleSheet, Linking } from "react-native";
import { StatusBar } from "expo-status-bar";
import * as Localization from "expo-localization";
import * as Speech from "expo-speech";
import { LANGS, LANG_LABEL, t, pickLang } from "./src/i18n.js";
import { visibleCatalog, STATUS, statusOf, isTattooOk } from "./src/status.js";
import { appleMaps, googleMaps, reportMail, hostOf } from "./src/links.js";
import { PRIVACY_URL, TERMS_URL, CONTACT_EMAIL, SHOW_TATTOO_NG, FREE_REGIONS } from "./src/config.js";
import { usePurchases } from "./src/purchases.js";
import { CARDS, SPEECH_LANG } from "./src/data/cards.js";
import { STEPS } from "./src/data/etiquette.js";
import visitEnglish from "./src/data/visitEnglish.json";
import ALL_PLACES from "./src/data/facilities.json";
import SPRINGS from "./src/data/springs.json";

import { loadIds, storeIds } from "./src/favorites";
import { matches, validIds, visitDates, mapPage } from "./src/placeFilter.js";

const C = { teal: "#0F5E63", paper: "#F6F3EC", ink: "#1D2321", sub: "#5C6461", line: "#DCD6C8", white: "#FFFFFF" };
const open = (url) => Linking.openURL(url).catch(() => {});

function Btn({ label, onPress, kind = "main", disabled }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} disabled={disabled}
      style={[s.btn, kind === "main" ? s.btnMain : s.btnSub, disabled && { opacity: 0.4 }]}>
      <Text style={kind === "main" ? s.btnMainText : s.btnSubText}>{label}</Text>
    </Pressable>
  );
}
function Chip({ label, on, onPress }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={[s.chip, on && s.chipOn]}>
      <Text style={[s.chipText, on && { color: C.white }]}>{label}</Text>
    </Pressable>
  );
}
const DATA = visibleCatalog(ALL_PLACES, SHOW_TATTOO_NG);

function Badge({ lang, f }) {
  return (
    <View style={{ flexShrink: 1, alignItems: "flex-start" }}>
      <Policy lang={lang} f={f} />
      <Text style={f.visit.access === "dayVisit" ? s.note : s.warn}>{t(lang, f.visit.access)}</Text>
    </View>
  );
}

function Policy({ lang, f }) {
  const st = statusOf(f);
  if (st === STATUS.conditional) return (
    <View style={{ flexShrink: 1 }}>
      <Text style={[s.badgeText, { color: st.color }]}>{st.icon} {t(lang, st.key)}</Text>
      {f.id === "tokyo-thermaeyu" && <Text style={s.body}>{t(lang, "shinjukuRule")}</Text>}
      {f.id === "hakone-tenzan" && <Text style={s.body}>{t(lang, "tenzanRule")}</Text>}
    </View>
  );
  return (
    <View style={[s.badge, { borderColor: st.color }]}>
      <Text style={[s.badgeText, { color: st.color }]}>{st.icon} {t(lang, st.key)}</Text>
    </View>
  );
}

function Unlock({ lang, pur }) {
  if (pur.own) return <Text style={s.note}>{t(lang, "owned")}</Text>;
  return (
    <View style={s.notice}>
      <Text style={s.h3}>{t(lang, "unlockTitle")}</Text>
      <Text style={s.body}>{t(lang, "unlockBody")}</Text>
      {pur.ready ? <Btn label={t(lang, "buy", { price: pur.price })} onPress={pur.buy} disabled={pur.busy} />
        : <Text style={s.note}>{t(lang, "comingSoon")}</Text>}
      {pur.can && <Btn kind="sub" label={t(lang, "restore")} onPress={pur.restore} disabled={pur.busy} />}
      {!!pur.msg && <Text style={s.note}>{t(lang, pur.msg)}</Text>}
    </View>
  );
}

function Places({ lang, pur, page, setPage, region, setRegion, setFacility, query, setQuery, saved, savedOnly, setSavedOnly }) {
  const [onlyOk, setOnlyOk] = useState(false);
  const canSee = (r) => pur.own || FREE_REGIONS.includes(r);
  if (!region && (page !== null || query.trim() || savedOnly)) {
    const list = matches(DATA, query, savedOnly, saved, canSee);
    const {items,current,pages}=mapPage(list,page ?? 0);
    return <View>
      <Text style={s.h1}>{t(lang,"mapList")}</Text>
      {searchBar()}
      <Btn kind="sub" label={t(lang,"back")} onPress={() => { setQuery(""); setSavedOnly(false); setPage(null); }} />
      {!list.length && <Text style={s.body}>{t(lang,"noPlaces")}</Text>}
      <Text style={s.note}>{t(lang,"placesCount",{n:list.length})}</Text>
      {items.map(f => <View style={s.card} key={f.id}>
        <Pressable accessibilityRole="button" style={[s.row, { flexDirection: "column", alignItems: "stretch" }]} onPress={() => setFacility(f.id)}>
          <Badge lang={lang} f={f} />
          <Text style={s.rowTitle}>{f.name_en} ›</Text>
          <Text style={s.note}>{f.name_ja}</Text>
          <Text style={s.note}>{f.address_ja}</Text>
          {f.address_from === "municipality" && <Text style={s.note}>{t(lang,"cityOnly")}</Text>}
        </Pressable>
        <Btn kind="sub" label={t(lang,"openAppleMaps")} onPress={() => open(appleMaps(f))} />
        <Btn kind="sub" label={t(lang,"openGoogleMaps")} onPress={() => open(googleMaps(f))} />
      </View>)}
      {pages>1 && <View>
        <Text style={s.label}>{current+1} / {pages}</Text>
        <Btn kind="sub" label={t(lang,"prevPage")} onPress={()=>setPage(current-1)} disabled={!current} />
        <Btn label={t(lang,"nextPage")} onPress={()=>setPage(current+1)} disabled={current+1>=pages} />
      </View>}
    </View>;
  }
  function searchBar() {
    return <View>
      <TextInput style={[s.card,s.body]} accessibilityLabel={t(lang,"searchPlaces")}
        placeholder={t(lang,"searchPlaces")} value={query} onChangeText={setQuery}
        maxLength={90} autoCorrect={false} autoCapitalize="none" />
      <Chip label={t(lang,"savedPlaces")} on={savedOnly} onPress={()=>setSavedOnly(!savedOnly)} />
    </View>;
  }
  if (!region) {
    return (
      <View>
        {searchBar()}
        <Btn label={t(lang,"mapList")} onPress={()=>setPage(0)} />
        <Text style={s.lead}>{t(lang, "tagline")}</Text>
        <Text style={s.h2}>{t(lang, "regionsTitle")}</Text>
        {DATA.regions.map((r) => {
          const n = DATA.facilities.filter((f) => f.region === r.id).length;
          return (
            <Pressable key={r.id} accessibilityRole="button" style={s.row} onPress={() => setRegion(r.id)}>
              <View style={{ flex: 1 }}>
                <Text style={s.rowTitle}>{r.name_en}</Text>
                <Text style={s.note}>{r.name_ja} · {t(lang, "placesCount", { n })}</Text>
              </View>
              {!canSee(r.id) && <Text style={s.lock}>🔒 {t(lang, "locked")}</Text>}
            </Pressable>
          );
        })}
        <Text style={s.note}>{t(lang, "offline")}</Text>
      </View>
    );
  }
  const r = DATA.regions.find((x) => x.id === region);
  if (!canSee(region)) {
    return (
      <View>
        <Btn kind="sub" label={t(lang, "back")} onPress={() => setRegion(null)} />
        <Text style={s.h1}>{r.name_en}</Text>
        <Text style={s.body}>{t(lang, "lockedRegion")}</Text>
        <Unlock lang={lang} pur={pur} />
      </View>
    );
  }
  const list = DATA.facilities.filter((f) => f.region === region && (!onlyOk || isTattooOk(f)));
  return (
    <View>
      <Btn kind="sub" label={t(lang, "back")} onPress={() => setRegion(null)} />
      <Text style={s.h1}>{r.name_en}</Text>
      <View style={s.grid}>
        <Chip label={t(lang, "filterAll")} on={!onlyOk} onPress={() => setOnlyOk(false)} />
        <Chip label={t(lang, "filterTattooOk")} on={onlyOk} onPress={() => setOnlyOk(true)} />
      </View>
      {list.map((f) => (
        <Pressable key={f.id} accessibilityRole="button" style={[s.row, { flexDirection: "column", alignItems: "stretch" }]} onPress={() => setFacility(f.id)}>
          <View>
            <Text style={s.rowTitle}>{f.name_en}</Text>
            <Text style={s.note}>{f.name_ja}</Text>
          </View>
          <Badge lang={lang} f={f} />
        </Pressable>
      ))}
    </View>
  );
}

function Facility({ lang, f, onBack, selected, toggle }) {
  const st = statusOf(f);
  // Use the exact source text as a key so edits never inherit an old price.
  const detail = key => {
    const raw = f.visit[key];
    if (lang !== "en") return raw;
    return visitEnglish[key][raw] ?? "Translation pending. Check the official site. " + raw;
  };
  const {hours,price}=visitDates(f.visit.asOf);
  const dated = d => d.undated ? t(lang,"unknownCopy")+" · "+d.date :
    d.copy ? t(lang,"copyLabel")+" · "+d.date : t(lang,"checkedLabel",{date:d.date});
  const src = DATA.sources[hostOf(f.source)] || {};
  return (
    <View>
      <Btn kind="sub" label={t(lang, "back")} onPress={onBack} />
      <View style={s.notice}>
        <Text style={s.label}>{t(lang, "policyTitle")}</Text>
        <Badge lang={lang} f={f} />
      </View>
      <Text style={s.h1}>{f.name_en}</Text>
      <Text style={s.jaName}>{f.name_ja}</Text>
      {st === STATUS.unverified && <Text style={s.body}>{t(lang, "statusUnverifiedHelp")}</Text>}
      <Text style={s.body}>{f.note_en}</Text>
      <Text style={s.note}>{t(lang, "notesInEnglish")}</Text>
      <Btn kind="sub" label={t(lang,selected?"removeSaved":"saveHere")} onPress={toggle} />
      <View style={s.card}>
        <Text style={s.h3}>{t(lang, "sourceLabel")}</Text>
        <Text style={s.body}>{src.publisher}</Text>
        <Text style={s.note}>{t(lang, "checkedLabel", { date: f.checked })}</Text>
        <Btn kind="sub" label={t(lang, "openSource")} onPress={() => open(f.source)} />
      </View>
      <View style={s.card}>
        <Text style={s.h3}>{t(lang, "visitInfo")}</Text>
        <Text style={s.label}>{t(lang,"hoursLabel")}</Text>
        <Text style={s.note}>{dated(hours)}</Text>
        <Text style={s.body}>{detail("hours")}</Text>
        <Text style={s.label}>{t(lang,"closedLabel")}</Text>
        <Text style={s.body}>{detail("closed")}</Text>
        <Text style={s.label}>{t(lang,"priceLabel")}</Text>
        <Text style={s.note}>{dated(price)}</Text>
        <Text style={s.body}>{detail("adult")}</Text>
        {lang === "ja" && <Text style={s.note}>{f.visit.asOf}</Text>}
        <Btn kind="sub" label={t(lang, "visitLink")} onPress={() => open(f.visit.source)} />
      </View>
      <Text style={s.warn}>{t(lang, "changeWarning")}</Text>
      <Text style={s.h3}>{t(lang, "addressLabel")}</Text>
      {f.address_from === "municipality" && <Text style={s.note}>{t(lang, "cityOnly")}</Text>}
      <Text style={s.body} selectable>{f.address_ja}</Text>
      <Btn label={t(lang, "openAppleMaps")} onPress={() => open(appleMaps(f))} />
      <Btn kind="sub" label={t(lang, "openGoogleMaps")} onPress={() => open(googleMaps(f))} />
      <Btn kind="sub" label={t(lang, "reportOutdated")} onPress={() => open(reportMail(f))} />
    </View>
  );
}

function Cards({ lang, pur }) {
  const [playing, setPlaying] = useState(null);
  const play = (c) => {
    Speech.stop();
    setPlaying(c.id);
    Speech.speak(c.ja, { language: SPEECH_LANG, rate: 0.9, onDone: () => setPlaying(null), onStopped: () => setPlaying(null), onError: () => setPlaying(null) });
  };
  const stop = () => { Speech.stop(); setPlaying(null); };
  return (
    <View>
      <Text style={s.h1}>{t(lang, "cardsTitle")}</Text>
      <Text style={s.note}>{t(lang, "cardsHint")}</Text>
      {CARDS.map((c) => {
        const ok = c.free || pur.own;
        return (
          <View key={c.id} style={s.card}>
            {ok ? (
              <>
                <Text style={s.cardJa}>{c.ja}</Text>
                <Text style={s.body}>{c.en}</Text>
                {playing === c.id ? <Btn kind="sub" label={t(lang, "stop")} onPress={stop} />
                  : <Btn label={t(lang, "speak")} onPress={() => play(c)} />}
              </>
            ) : (
              <>
                <Text style={s.body}>{c.en}</Text>
                <Text style={s.lock}>🔒 {t(lang, "lockedCard")}</Text>
              </>
            )}
          </View>
        );
      })}
      <Unlock lang={lang} pur={pur} />
    </View>
  );
}

function Manners({ lang }) {
  return (
    <View>
      <Text style={s.h1}>{t(lang, "mannersTitle")}</Text>
      {STEPS.map((x, i) => (
        <View key={x.id} style={s.step}>
          <Text style={s.stepNo}>{i + 1}</Text>
          <Text style={[s.body, { flex: 1 }]}>{x[lang] || x.en}</Text>
        </View>
      ))}
      <Text style={s.note}>{t(lang, "mannersNote")}</Text>
    </View>
  );
}

function Springs({ lang }) {
  return (
    <View>
      <Text style={s.h1}>{t(lang, "springsTitle")}</Text>
      <Text style={s.note}>{t(lang, "springsNote")}</Text>
      <Text style={s.warn}>{t(lang, "notMedical")}</Text>
      {SPRINGS.types.map((x) => (
        <View key={x.id} style={s.card}>
          <Text style={s.h3}>{x.name_en} · {x.name_ja}</Text>
          <Text style={s.body}>{x.about_en}</Text>
          <Text style={s.label}>{t(lang, "listedLabel")}</Text>
          <Text style={s.note}>{x.listed_en.length ? x.listed_en.join(" / ") : t(lang, "noneListed")}</Text>
        </View>
      ))}
      <View style={s.card}>
        <Text style={s.h3}>{t(lang, "generalListed")}</Text>
        {SPRINGS.general_listed_en.map((g) => <Text key={g} style={s.note}>• {g}</Text>)}
      </View>
      <Text style={s.link} onPress={() => open(SPRINGS.source.url)}>{SPRINGS.source.publisher} ({SPRINGS.source.date})</Text>
    </View>
  );
}

function Settings({ lang, setLang, pur }) {
  return (
    <View>
      <Text style={s.h1}>{t(lang, "settings")}</Text>
      <Text style={s.h3}>{t(lang, "language")}</Text>
      <View style={s.grid}>{LANGS.map((l) => <Chip key={l} label={LANG_LABEL[l]} on={l === lang} onPress={() => setLang(l)} />)}</View>
      <Text style={s.h3}>{t(lang, "aboutTitle")}</Text>
      <Text style={s.body}>{t(lang, "aboutBody1")}</Text>
      <Text style={s.body}>{t(lang, "aboutBody2")}</Text>
      <Unlock lang={lang} pur={pur} />
      <View style={s.links}>
        <Text style={s.link} onPress={() => open(PRIVACY_URL)}>{t(lang, "privacy")}</Text>
        <Text style={s.link} onPress={() => open(TERMS_URL)}>{t(lang, "terms")}</Text>
        <Text style={s.link} onPress={() => open(`mailto:${CONTACT_EMAIL}`)}>{t(lang, "contact")}</Text>
      </View>
      <Text style={s.note}>{t(lang, "offline")}</Text>
    </View>
  );
}

const TABS = [["places", "tabPlaces"], ["cards", "tabCards"], ["manners", "tabManners"], ["springs", "tabSprings"], ["settings", "settings"]];

export default function App() {
  const [lang, setLang] = useState(() => pickLang(Localization.getLocales?.() || []));
  const [tab, setTab] = useState("places");
  const [region, setRegion] = useState(null);
  const [facilityId, setFacility] = useState(null);
  const [page,setPage] = useState(null);
  const [query,setQuery] = useState("");
  const [savedOnly,setSavedOnly] = useState(false);
  const [saved,setSaved] = useState(() => {
    try { return validIds(ALL_PLACES,loadIds()); } catch { return null; }
  });
  const [failed,setFailed] = useState(false);
  function toggle() {
    if (!saved || !facility) return;
    const ids = saved.includes(facility.id) ? saved.filter(id=>id!==facility.id) : [...saved,facility.id];
    try { storeIds(ids); setSaved(ids); setFailed(false); }
    catch { setFailed(true); }
  }
  const pur = usePurchases();
  const facility = useMemo(() => DATA.facilities.find((f) => f.id === facilityId) || null, [facilityId]);
  const go = (x) => { setTab(x); setFacility(null); if (x !== "places") Speech.stop(); };
  return (
    <SafeAreaView style={s.safe}>
      <StatusBar style="dark" />
      <ScrollView key={facilityId || region || (tab==="places" && page>0 ? "map"+page : tab)} keyboardShouldPersistTaps="handled" contentContainerStyle={s.page}>
        {(failed || !saved) && <Text accessibilityRole="alert" style={s.warn}>{t(lang,"saveError")}</Text>}
        {tab === "places" && (facility && (pur.own || FREE_REGIONS.includes(facility.region))
          ? <Facility lang={lang} f={facility} selected={saved?.includes(facility.id)} toggle={toggle} onBack={() => setFacility(null)} />
          : <Places lang={lang} pur={pur} page={page} setPage={setPage} region={region} setRegion={setRegion} setFacility={setFacility} query={query} setQuery={q=>{setQuery(q); setPage(0);}} saved={saved || []} savedOnly={savedOnly} setSavedOnly={on=>{setSavedOnly(on); setPage(0);}} />)}
        {tab === "cards" && <Cards lang={lang} pur={pur} />}
        {tab === "manners" && <Manners lang={lang} />}
        {tab === "springs" && <Springs lang={lang} />}
        {tab === "settings" && <Settings lang={lang} setLang={setLang} pur={pur} />}
      </ScrollView>
      <View style={s.tabs}>
        {TABS.map(([id, key]) => (
          <Pressable key={id} accessibilityRole="button" onPress={() => go(id)} style={s.tab}>
            <Text style={[s.tabText, tab === id && s.tabOn]} numberOfLines={2}>{t(lang, key)}</Text>
          </Pressable>
        ))}
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.paper },
  page: { padding: 20, paddingBottom: 40 },
  lead: { fontSize: 17, lineHeight: 25, color: C.ink, marginBottom: 8 },
  h1: { fontSize: 24, fontWeight: "700", color: C.ink, marginVertical: 10 },
  h2: { fontSize: 19, fontWeight: "700", color: C.ink, marginTop: 16, marginBottom: 8 },
  h3: { fontSize: 16, fontWeight: "700", color: C.ink, marginTop: 10, marginBottom: 4 },
  jaName: { fontSize: 16, color: C.sub, marginBottom: 6 },
  body: { fontSize: 15, lineHeight: 22, color: C.ink, marginVertical: 4 },
  note: { fontSize: 13, lineHeight: 19, color: C.sub, marginVertical: 3 },
  warn: { fontSize: 13, lineHeight: 19, color: "#7A4B00", backgroundColor: "#FFF4DD", padding: 10, borderRadius: 8, marginVertical: 8 },
  label: { fontSize: 13, fontWeight: "700", color: C.sub, marginTop: 6 },
  row: { flexDirection: "row", alignItems: "center", backgroundColor: C.white, borderRadius: 12, padding: 14, marginVertical: 5, borderWidth: 1, borderColor: C.line },
  rowTitle: { fontSize: 16, fontWeight: "600", color: C.ink },
  lock: { fontSize: 13, color: C.sub, marginLeft: 8 },
  badge: { borderWidth: 1.5, borderRadius: 14, paddingHorizontal: 10, paddingVertical: 4, alignSelf: "flex-start", marginLeft: 8, marginVertical: 4 },
  badgeText: { fontSize: 13, fontWeight: "700" },
  card: { backgroundColor: C.white, borderRadius: 12, padding: 14, marginVertical: 8, borderWidth: 1, borderColor: C.line },
  cardJa: { fontSize: 26, lineHeight: 38, fontWeight: "700", color: C.ink, marginBottom: 6 },
  notice: { backgroundColor: "#E8F1F0", borderRadius: 12, padding: 14, marginVertical: 12 },
  step: { flexDirection: "row", alignItems: "flex-start", marginVertical: 6 },
  stepNo: { width: 30, height: 30, borderRadius: 15, backgroundColor: C.teal, color: C.white, textAlign: "center", lineHeight: 30, fontWeight: "700", marginRight: 10, overflow: "hidden" },
  grid: { flexDirection: "row", flexWrap: "wrap", marginVertical: 6 },
  chip: { borderWidth: 1, borderColor: C.teal, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 6, margin: 4 },
  chipOn: { backgroundColor: C.teal },
  chipText: { color: C.teal, fontSize: 14 },
  btn: { borderRadius: 10, paddingVertical: 12, paddingHorizontal: 16, marginVertical: 5, alignItems: "center" },
  btnMain: { backgroundColor: C.teal },
  btnSub: { backgroundColor: C.white, borderWidth: 1, borderColor: C.teal },
  btnMainText: { color: C.white, fontSize: 15, fontWeight: "700" },
  btnSubText: { color: C.teal, fontSize: 15, fontWeight: "600" },
  links: { flexDirection: "row", flexWrap: "wrap", marginVertical: 10 },
  link: { color: C.teal, textDecorationLine: "underline", marginRight: 16, marginVertical: 4, fontSize: 14 },
  tabs: { flexDirection: "row", borderTopWidth: 1, borderColor: C.line, backgroundColor: C.white },
  tab: { flex: 1, minHeight: 44, paddingVertical: 10, alignItems: "center", justifyContent: "center" },
  tabText: { fontSize: 12, color: C.sub, textAlign: "center" },
  tabOn: { color: C.teal, fontWeight: "700" },
});
