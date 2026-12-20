// 温泉えらびと入り方(英語名 Onsen Ready。代表の決定 2026-12-20)
// 全国の温泉・銭湯・足湯の地図と一覧。タトゥーの扱いは「公式の決まり」(出典と確認日つき)と「入った人の報告」(件数だけ)を分けて出す。
// 受付カード(日英と読み上げ)・入浴の作法・泉質の解説。日本語と英語は全画面に対応。
// AIは使わない。データはアプリの中だけ(電波なしで読める)。外へ何も送らない。地図の絵だけは iPhone 標準の地図(電波が要る)。
// 無料:地図・一覧・名前で探す・公式の状態・報告の件数・受付カード2枚・入り方。買い切り:絞り込み・報告の内訳・カードすべて・泉質の解説。
import React, { useState, useMemo, useRef } from "react";
import { SafeAreaView, ScrollView, FlatList, View, Text, TextInput, Pressable, StyleSheet, Linking } from "react-native";
import { StatusBar } from "expo-status-bar";
import * as Localization from "expo-localization";
import * as Speech from "expo-speech";
import MapView, { Marker } from "react-native-maps";
import { LANGS, LANG_LABEL, t, pickLang } from "./src/i18n.js";
import { STATUS, statusOf, isTattooOk, isStale } from "./src/status.js";
import { summarize, adviceKey, needsDeskHelp } from "./src/reports.js";
import { markersFor, zoomInto, JAPAN } from "./src/map.js";
import { ALL, BY_ID, PREFS, SOURCES, OSM_BASE, TOTALS, tattooApplies, officialOf, reportsOf, isVerified, hasMap, nameOf, subNameOf, prefName, sortForList, searchByName, countByPref } from "./src/places.js";
import { appleMaps, googleMaps, reportMail, hostOf, safeWeb } from "./src/links.js";
import { PRIVACY_URL, TERMS_URL, CONTACT_EMAIL, DATA_URL, OSM_COPYRIGHT_URL, ODBL_URL, OSM_CREDIT, canUse } from "./src/config.js";
import { usePurchases } from "./src/purchases.js";
import { CARDS, SPEECH_LANG } from "./src/data/cards.js";
import { STEPS } from "./src/data/etiquette.js";
import SPRINGS from "./src/data/springs.json";

const C = { teal: "#0F5E63", paper: "#F6F3EC", ink: "#1D2321", sub: "#5C6461", line: "#DCD6C8", white: "#FFFFFF", navy: "#34495E" };
const open = (url) => Linking.openURL(url).catch(() => {});
const KIND_KEY = { onsen: "kindOnsen", sento: "kindSento", super_sento: "kindSuperSento", lodging_onsen: "kindLodging", sand_bath: "kindSand", foot_bath: "kindFoot", bath: "kindBath" };
const kindLabel = (lang, k) => t(lang, KIND_KEY[k] || "kindBath");
const MAP_POINTS = ALL.filter(hasMap).map((p) => ({ id: p.id, lat: p.lat, lon: p.lon, verified: isVerified(p) }));
const NOT_ON_MAP = ALL.length - MAP_POINTS.length;
const PREF_COUNT = countByPref();
const PREF_VERIFIED = ALL.filter(isVerified).reduce((m, p) => ((m[p.pref] = (m[p.pref] || 0) + 1), m), {});
// 絞り込み(買い切り)。タトゥーの条件は公式で確かめたものだけで判断する(報告だけの施設は「報告あり」の別の絞り込み)
const FILTERS = {
  ok: (p) => isTattooOk(officialOf(p)),
  cover: (p) => statusOf(officialOf(p)) === STATUS.cover,
  private: (p) => statusOf(officialOf(p)) === STATUS.private_only,
  reports: (p) => summarize(reportsOf(p)).total > 0,
};

function Btn({ label, onPress, kind = "main", disabled }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} disabled={disabled}
      style={[s.btn, kind === "main" ? s.btnMain : s.btnSub, disabled && { opacity: 0.4 }]}>
      <Text style={kind === "main" ? s.btnMainText : s.btnSubText}>{label}</Text>
    </Pressable>
  );
}
function Chip({ label, on, onPress, disabled }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} disabled={disabled} style={[s.chip, on && s.chipOn, disabled && { opacity: 0.45 }]}>
      <Text style={[s.chipText, on && { color: C.white }]}>{label}</Text>
    </Pressable>
  );
}
// 公式の決まり:塗りつぶしの札(色つき)。公式の情報が無ければ灰色の「未確認」。
function OfficialBadge({ lang, official, short }) {
  const st = statusOf(official);
  const label = st === STATUS.unverified && short ? t(lang, "statusUnverifiedShort") : t(lang, st.key);
  if (st === STATUS.unverified) return <View style={s.badgeGray}><Text style={s.badgeGrayText}>{st.icon} {label}</Text></View>;
  return <View style={[s.badgeFill, { backgroundColor: st.color }]}><Text style={s.badgeFillText}>{st.icon} {label}</Text></View>;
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

// ---- 地図(全国。無料) ----
function MapScreen({ lang, openPlace }) {
  const [region, setRegion] = useState(JAPAN);
  const ref = useRef(null);
  const marks = useMemo(() => markersFor(MAP_POINTS, region), [region]);
  return (
    <View style={{ flex: 1 }}>
      <MapView ref={ref} style={{ flex: 1 }} initialRegion={JAPAN} onRegionChangeComplete={setRegion}
        showsUserLocation={false} showsPointsOfInterest={false} rotateEnabled={false} pitchEnabled={false}>
        {marks.map((m) => {
          if (m.type === "group") {
            return (
              <Marker key={"g" + m.key} coordinate={{ latitude: m.lat, longitude: m.lon }} tracksViewChanges={false}
                onPress={() => ref.current?.animateToRegion(zoomInto(m, region), 300)}>
                <View style={s.group}><Text style={s.groupText}>{m.count}</Text></View>
              </Marker>
            );
          }
          const p = BY_ID.get(m.id);
          const st = statusOf(officialOf(p));
          return (
            <Marker key={m.id} coordinate={{ latitude: m.lat, longitude: m.lon }} tracksViewChanges={false}
              pinColor={m.verified ? st.color : "#9E9E9E"} title={nameOf(p, lang)}
              description={tattooApplies(p) ? t(lang, st === STATUS.unverified ? "statusUnverifiedShort" : st.key) : kindLabel(lang, p.kind)}
              onCalloutPress={() => openPlace(p.id)} />
          );
        })}
      </MapView>
      <Pressable accessibilityRole="link" onPress={() => open(OSM_COPYRIGHT_URL)} style={s.credit}>
        <Text style={s.creditText}>{OSM_CREDIT}</Text>
      </Pressable>
      <View style={s.mapInfo}>
        <Text style={s.note}>{t(lang, "mapHint")}</Text>
        <Text style={s.note}>{t(lang, "mapNeedsNetwork")}</Text>
        {NOT_ON_MAP > 0 && <Text style={s.note}>{t(lang, "mapNoLocation", { n: NOT_ON_MAP })}</Text>}
      </View>
    </View>
  );
}

// ---- 一覧(都道府県・名前で探す。無料/絞り込みは買い切り) ----
function PlaceRow({ lang, p, onPress }) {
  const sub = [kindLabel(lang, p.kind), prefName(p.pref, lang), p.city].filter(Boolean).join(" · ");
  return (
    <Pressable accessibilityRole="button" style={s.row} onPress={onPress}>
      <View style={{ flex: 1 }}>
        <Text style={s.rowTitle}>{nameOf(p, lang)}</Text>
        {!!subNameOf(p, lang) && <Text style={s.note}>{subNameOf(p, lang)}</Text>}
        <Text style={s.note}>{sub}</Text>
      </View>
      {tattooApplies(p) && <OfficialBadge lang={lang} official={officialOf(p)} short />}
    </Pressable>
  );
}

function PlacesScreen({ lang, pur, openPlace }) {
  const [pref, setPref] = useState(null); // null=都道府県の一覧 / "verified"=公式確認済み / "13" など
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState(null); // ok / cover / private / reports(買い切り)
  const [kind, setKind] = useState(null); // 種類(買い切り)
  const paid = canUse("filters", pur.own);
  const listMode = !!pref || q.trim().length > 0 || !!filter || !!kind;
  const list = useMemo(() => {
    if (!listMode) return [];
    let xs = q.trim() ? searchByName(q, ALL, 2000) : ALL;
    if (pref === "verified") xs = xs.filter(isVerified);
    else if (pref) xs = xs.filter((p) => p.pref === pref);
    if (paid && filter) xs = xs.filter(FILTERS[filter]);
    if (paid && kind) xs = xs.filter((p) => p.kind === kind);
    return sortForList(xs, lang);
  }, [listMode, q, pref, filter, kind, paid, lang]);
  const LIMIT = 300;
  const shown = list.slice(0, LIMIT);
  const header = (
    <View>
      {!pref && <Text style={s.lead}>{t(lang, "tagline", { n: TOTALS.places, m: TOTALS.verified })}</Text>}
      {!!pref && <Btn kind="sub" label={t(lang, "back")} onPress={() => setPref(null)} />}
      {!!pref && <Text style={s.h1}>{pref === "verified" ? t(lang, "verifiedTitle") : prefName(pref, lang)}</Text>}
      <TextInput style={s.input} value={q} onChangeText={setQ} placeholder={t(lang, "searchPlaceholder")} clearButtonMode="while-editing" autoCorrect={false} />
      <Text style={s.h3}>{t(lang, "filtersTitle")}{paid ? "" : `  🔒 ${t(lang, "locked")}`}</Text>
      <View style={s.grid}>
        <Chip label={t(lang, "filterAll")} on={paid && !filter} disabled={!paid} onPress={() => setFilter(null)} />
        {[["ok", "filterTattooOk"], ["cover", "filterCover"], ["private", "filterPrivate"], ["reports", "filterReports"]].map(([id, key]) => (
          <Chip key={id} label={t(lang, key)} on={paid && filter === id} disabled={!paid} onPress={() => setFilter(filter === id ? null : id)} />
        ))}
      </View>
      <View style={s.grid}>
        <Chip label={t(lang, "kindAll")} on={paid && !kind} disabled={!paid} onPress={() => setKind(null)} />
        {Object.keys(KIND_KEY).map((k) => <Chip key={k} label={kindLabel(lang, k)} on={paid && kind === k} disabled={!paid} onPress={() => setKind(kind === k ? null : k)} />)}
      </View>
      {paid ? (filter && filter !== "reports" ? <Text style={s.note}>{t(lang, "filterFromVerified", { n: TOTALS.verified })}</Text> : null)
        : <Text style={s.note}>{t(lang, "filtersLocked")}</Text>}
      {listMode && list.length === 0 && <Text style={s.body}>{t(lang, "searchNone")}</Text>}
      {listMode && list.length > LIMIT && <Text style={s.note}>{t(lang, "searchMore", { n: LIMIT })}</Text>}
      {!listMode && <Text style={s.h2}>{t(lang, "prefsTitle")}</Text>}
    </View>
  );
  if (listMode) {
    return (
      <FlatList data={shown} keyExtractor={(p) => p.id} contentContainerStyle={s.page} ListHeaderComponent={header} keyboardShouldPersistTaps="handled"
        initialNumToRender={20} windowSize={7} renderItem={({ item }) => <PlaceRow lang={lang} p={item} onPress={() => openPlace(item.id)} />}
        ListFooterComponent={paid ? null : <Unlock lang={lang} pur={pur} />} />
    );
  }
  const rows = [{ code: "verified" }, ...PREFS];
  return (
    <FlatList data={rows} keyExtractor={(r) => r.code} contentContainerStyle={s.page} ListHeaderComponent={header} keyboardShouldPersistTaps="handled"
      renderItem={({ item: r }) => (
        <Pressable accessibilityRole="button" style={s.row} onPress={() => setPref(r.code)}>
          <View style={{ flex: 1 }}>
            <Text style={s.rowTitle}>{r.code === "verified" ? t(lang, "verifiedTitle") : lang === "ja" ? r.ja : r.en}</Text>
            {r.code !== "verified" && lang !== "ja" && <Text style={s.note}>{r.ja}</Text>}
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={s.note}>{t(lang, "placesCount", { n: r.code === "verified" ? TOTALS.verified : PREF_COUNT[r.code] || 0 })}</Text>
            {r.code !== "verified" && !!PREF_VERIFIED[r.code] && <Text style={s.note}>{t(lang, "verifiedCount", { n: PREF_VERIFIED[r.code] })}</Text>}
          </View>
        </Pressable>
      )}
      ListFooterComponent={<Text style={s.note}>{t(lang, "offline")}</Text>} />
  );
}

// ---- 施設の画面:公式の決まり(塗りつぶし)と入った人の報告(線だけ)を分けて並べる(設計書 3-1) ----
function Facility({ lang, p, pur, onBack, goCards }) {
  const official = officialOf(p);
  const st = statusOf(official);
  const sum = summarize(reportsOf(p));
  const advice = adviceKey(official, sum);
  const src = official ? SOURCES[hostOf(official.source)] || {} : {};
  const note = official ? (lang === "ja" ? official.note_ja : official.note_en) : "";
  const web = safeWeb(p.website);
  return (
    <ScrollView contentContainerStyle={s.page}>
      <Btn kind="sub" label={t(lang, "back")} onPress={onBack} />
      <Text style={s.h1}>{nameOf(p, lang)}</Text>
      {!!subNameOf(p, lang) && <Text style={s.jaName}>{subNameOf(p, lang)}</Text>}
      <Text style={s.note}>{[kindLabel(lang, p.kind), prefName(p.pref, lang), p.city].filter(Boolean).join(" · ")}</Text>
      {!tattooApplies(p) ? <Text style={s.body}>{t(lang, "footBathNote")}</Text> : (
        <>
          <Text style={s.h2}>{t(lang, "officialTitle")}</Text>
          <OfficialBadge lang={lang} official={official} />
          {st === STATUS.unverified && <Text style={s.body}>{t(lang, "statusUnverifiedHelp")}</Text>}
          {!!official && (
            <View style={s.card}>
              <Text style={s.body}>{note}</Text>
              {lang !== "ja" && lang !== "en" && <Text style={s.note}>{t(lang, "notesInEnglish")}</Text>}
              <Text style={s.h3}>{t(lang, "sourceLabel")}</Text>
              <Text style={s.body}>{src.publisher}</Text>
              <Text style={s.note}>{t(lang, "checkedLabel", { date: official.checked })}</Text>
              {isStale(official.checked) && <Text style={s.warnText}>{t(lang, "checkedOld")}</Text>}
              <Btn kind="sub" label={t(lang, "openSource")} onPress={() => open(official.source)} />
            </View>
          )}
          <Text style={s.h2}>{t(lang, "reportsTitle")}</Text>
          <View style={s.reportBox}>
            {sum.total > 0 ? (
              <>
                <Text style={s.reportText}>{t(lang, "reportsCount", { n: sum.total, from: sum.from, to: sum.to })}</Text>
                {sum.faded > 0 && <Text style={s.note}>{t(lang, "reportsFaded", { n: sum.faded })}</Text>}
                {canUse("reportBreakdown", pur.own)
                  ? <Text style={s.note}>{t(lang, "reportsBreakdown", { a: sum.counts.asked_allowed, b: sum.counts.covered_allowed, c: sum.counts.redirected_private, d: sum.counts.refused })}</Text>
                  : <Text style={s.note}>🔒 {t(lang, "reportsLocked")}</Text>}
              </>
            ) : <Text style={s.reportText}>{t(lang, "reportsNone")}</Text>}
            {sum.old > 0 && <Text style={s.note}>{t(lang, "reportsOld", { n: sum.old })}</Text>}
            <Text style={s.note}>{t(lang, "reportsHelp")}</Text>
            <Text style={s.note}>{t(lang, "reportsSoon")}</Text>
          </View>
          <Text style={s.advice}>{t(lang, advice)}</Text>
          {needsDeskHelp(advice) && (
            <View style={s.card}>
              <Text style={s.h3}>{t(lang, "deskHelpTitle")}</Text>
              <Btn label={t(lang, "deskHelpCards")} onPress={goCards} />
              <Text style={s.note}>{t(lang, "deskHelpCover")}</Text>
              <Text style={s.note}>{t(lang, "deskHelpPrivate")}</Text>
            </View>
          )}
          <Text style={s.warn}>{t(lang, "changeWarning")}</Text>
        </>
      )}
      <Text style={s.h3}>{t(lang, "addressLabel")}</Text>
      <Text style={s.body} selectable>{p.address_ja || t(lang, "addressNone")}</Text>
      {!hasMap(p) && <Text style={s.note}>{t(lang, "noLocation")}</Text>}
      <Btn label={t(lang, "openAppleMaps")} onPress={() => open(appleMaps(p))} />
      <Btn kind="sub" label={t(lang, "openGoogleMaps")} onPress={() => open(googleMaps(p))} />
      {!!web && <Btn kind="sub" label={t(lang, "openWebsite")} onPress={() => open(web)} />}
      <Btn kind="sub" label={t(lang, "reportWrong")} onPress={() => open(reportMail(p, official))} />
      <Text style={s.note}>{t(lang, p.origin === "ryuride" ? "creditOwn" : "creditOsm")}</Text>
    </ScrollView>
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
    <ScrollView contentContainerStyle={s.page}>
      <Text style={s.h1}>{t(lang, "cardsTitle")}</Text>
      <Text style={s.note}>{t(lang, "cardsHint")}</Text>
      {CARDS.map((c) => {
        const ok = c.free || canUse("allCards", pur.own);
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
                <Text style={s.body}>{lang === "ja" ? c.ja : c.en}</Text>
                <Text style={s.lock}>🔒 {t(lang, "lockedCard")}</Text>
              </>
            )}
          </View>
        );
      })}
      <Unlock lang={lang} pur={pur} />
    </ScrollView>
  );
}

function Springs({ lang, pur, onBack }) {
  const ja = lang === "ja";
  return (
    <ScrollView contentContainerStyle={s.page}>
      <Btn kind="sub" label={t(lang, "back")} onPress={onBack} />
      <Text style={s.h1}>{t(lang, "springsTitle")}</Text>
      <Text style={s.note}>{t(lang, "springsNote")}</Text>
      <Text style={s.warn}>{t(lang, "notMedical")}</Text>
      {!canUse("springs", pur.own) ? (
        <>
          <Text style={s.body}>🔒 {t(lang, "springsLocked")}</Text>
          <Unlock lang={lang} pur={pur} />
        </>
      ) : (
        <>
          {SPRINGS.types.map((x) => (
            <View key={x.id} style={s.card}>
              <Text style={s.h3}>{ja ? `${x.name_ja}(${x.name_en})` : `${x.name_en} · ${x.name_ja}`}</Text>
              <Text style={s.body}>{ja ? x.about_ja : x.about_en}</Text>
              <Text style={s.label}>{t(lang, "listedLabel")}</Text>
              <Text style={s.note}>{(ja ? x.listed_ja : x.listed_en).length ? (ja ? x.listed_ja : x.listed_en).join(" / ") : t(lang, "noneListed")}</Text>
            </View>
          ))}
          <View style={s.card}>
            <Text style={s.h3}>{t(lang, "generalListed")}</Text>
            {(ja ? SPRINGS.general_listed_ja : SPRINGS.general_listed_en).map((g) => <Text key={g} style={s.note}>• {g}</Text>)}
          </View>
        </>
      )}
      <Text style={s.link} onPress={() => open(SPRINGS.source.url)}>{ja ? SPRINGS.source.publisher_ja : SPRINGS.source.publisher} ({SPRINGS.source.date})</Text>
    </ScrollView>
  );
}

function Manners({ lang, pur }) {
  const [springs, setSprings] = useState(false);
  if (springs) return <Springs lang={lang} pur={pur} onBack={() => setSprings(false)} />;
  return (
    <ScrollView contentContainerStyle={s.page}>
      <Text style={s.h1}>{t(lang, "mannersTitle")}</Text>
      {STEPS.map((x, i) => (
        <View key={x.id} style={s.step}>
          <Text style={s.stepNo}>{i + 1}</Text>
          <Text style={[s.body, { flex: 1 }]}>{x[lang] || x.en}</Text>
        </View>
      ))}
      <Text style={s.note}>{t(lang, "mannersNote")}</Text>
      <Btn kind="sub" label={t(lang, "openSprings")} onPress={() => setSprings(true)} />
    </ScrollView>
  );
}

function Settings({ lang, setLang, pur }) {
  return (
    <ScrollView contentContainerStyle={s.page}>
      <Text style={s.h1}>{t(lang, "settings")}</Text>
      <Text style={s.h3}>{t(lang, "language")}</Text>
      <View style={s.grid}>{LANGS.map((l) => <Chip key={l} label={LANG_LABEL[l]} on={l === lang} onPress={() => setLang(l)} />)}</View>
      <Text style={s.h3}>{t(lang, "aboutTitle")}</Text>
      <Text style={s.body}>{t(lang, "aboutBody1")}</Text>
      <Text style={s.body}>{t(lang, "aboutBody2")}</Text>
      <Text style={s.body}>{t(lang, "aboutBody3")}</Text>
      <Text style={s.h3}>{t(lang, "dataTitle")}</Text>
      <Text style={s.body}>{t(lang, "dataBody1")}</Text>
      <Text style={s.body}>{t(lang, "dataBody2")}</Text>
      <Text style={s.body}>{t(lang, "dataBody3")}</Text>
      <Text style={s.note}>{t(lang, "dataCounts", { n: TOTALS.places, m: TOTALS.verified, date: (OSM_BASE || "-").slice(0, 10) })}</Text>
      <View style={s.links}>
        <Text style={s.link} onPress={() => open(OSM_COPYRIGHT_URL)}>{t(lang, "openOsmCopyright")}</Text>
        <Text style={s.link} onPress={() => open(ODBL_URL)}>{t(lang, "openOdbl")}</Text>
        <Text style={s.link} onPress={() => open(DATA_URL)}>{t(lang, "openData")}</Text>
      </View>
      <Unlock lang={lang} pur={pur} />
      <View style={s.links}>
        <Text style={s.link} onPress={() => open(PRIVACY_URL)}>{t(lang, "privacy")}</Text>
        <Text style={s.link} onPress={() => open(TERMS_URL)}>{t(lang, "terms")}</Text>
        <Text style={s.link} onPress={() => open(`mailto:${CONTACT_EMAIL}`)}>{t(lang, "contact")}</Text>
      </View>
      <Text style={s.note}>{t(lang, "offline")}</Text>
    </ScrollView>
  );
}

const TABS = [["map", "tabMap"], ["places", "tabPlaces"], ["cards", "tabCards"], ["manners", "tabManners"], ["settings", "settings"]];

export default function App() {
  const [lang, setLang] = useState(() => pickLang(Localization.getLocales?.() || []));
  const [tab, setTab] = useState("map");
  const [placeId, setPlace] = useState(null);
  const pur = usePurchases();
  const place = placeId ? BY_ID.get(placeId) || null : null;
  const go = (x) => { setTab(x); setPlace(null); if (x !== "cards") Speech.stop(); };
  const openPlace = (id) => { setPlace(id); setTab("places"); };
  return (
    <SafeAreaView style={s.safe}>
      <StatusBar style="dark" />
      <View style={{ flex: 1 }}>
        {tab === "map" && <MapScreen lang={lang} openPlace={openPlace} />}
        {tab === "places" && (place
          ? <Facility lang={lang} p={place} pur={pur} onBack={() => setPlace(null)} goCards={() => go("cards")} />
          : <PlacesScreen lang={lang} pur={pur} openPlace={openPlace} />)}
        {tab === "cards" && <Cards lang={lang} pur={pur} />}
        {tab === "manners" && <Manners lang={lang} pur={pur} />}
        {tab === "settings" && <Settings lang={lang} setLang={setLang} pur={pur} />}
      </View>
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
  warnText: { fontSize: 13, lineHeight: 19, color: "#7A4B00", marginVertical: 3 },
  advice: { fontSize: 15, lineHeight: 22, color: C.ink, backgroundColor: C.white, padding: 12, borderRadius: 10, marginVertical: 8, borderLeftWidth: 4, borderLeftColor: C.teal },
  label: { fontSize: 13, fontWeight: "700", color: C.sub, marginTop: 6 },
  input: { backgroundColor: C.white, borderWidth: 1, borderColor: C.line, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 15, marginVertical: 8, color: C.ink },
  row: { flexDirection: "row", alignItems: "center", backgroundColor: C.white, borderRadius: 12, padding: 14, marginVertical: 5, borderWidth: 1, borderColor: C.line },
  rowTitle: { fontSize: 16, fontWeight: "600", color: C.ink },
  lock: { fontSize: 13, color: C.sub, marginLeft: 8 },
  badgeFill: { borderRadius: 14, paddingHorizontal: 10, paddingVertical: 5, alignSelf: "flex-start", marginLeft: 8, marginVertical: 4 },
  badgeFillText: { fontSize: 13, fontWeight: "700", color: C.white },
  badgeGray: { borderRadius: 14, paddingHorizontal: 10, paddingVertical: 4, alignSelf: "flex-start", marginLeft: 8, marginVertical: 4, backgroundColor: "#ECECEC" },
  badgeGrayText: { fontSize: 12, color: "#616161" },
  reportBox: { borderWidth: 1.5, borderColor: C.navy, borderRadius: 12, padding: 12, marginVertical: 6, backgroundColor: "transparent" },
  reportText: { fontSize: 15, fontWeight: "600", color: C.navy, marginVertical: 2 },
  card: { backgroundColor: C.white, borderRadius: 12, padding: 14, marginVertical: 8, borderWidth: 1, borderColor: C.line },
  cardJa: { fontSize: 26, lineHeight: 38, fontWeight: "700", color: C.ink, marginBottom: 6 },
  notice: { backgroundColor: "#E8F1F0", borderRadius: 12, padding: 14, marginVertical: 12 },
  step: { flexDirection: "row", alignItems: "flex-start", marginVertical: 6 },
  stepNo: { width: 30, height: 30, borderRadius: 15, backgroundColor: C.teal, color: C.white, textAlign: "center", lineHeight: 30, fontWeight: "700", marginRight: 10, overflow: "hidden" },
  grid: { flexDirection: "row", flexWrap: "wrap", marginVertical: 4 },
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
  group: { minWidth: 34, height: 34, borderRadius: 17, paddingHorizontal: 6, backgroundColor: "rgba(15,94,99,0.85)", alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: C.white },
  groupText: { color: C.white, fontWeight: "700", fontSize: 13 },
  credit: { position: "absolute", left: 6, bottom: 96, backgroundColor: "rgba(255,255,255,0.85)", paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  creditText: { fontSize: 11, color: C.ink },
  mapInfo: { backgroundColor: C.white, paddingHorizontal: 12, paddingVertical: 6, borderTopWidth: 1, borderColor: C.line },
  tabs: { flexDirection: "row", borderTopWidth: 1, borderColor: C.line, backgroundColor: C.white },
  tab: { flex: 1, paddingVertical: 10, alignItems: "center", justifyContent: "center" },
  tabText: { fontSize: 11, color: C.sub, textAlign: "center" },
  tabOn: { color: C.teal, fontWeight: "700" },
});
