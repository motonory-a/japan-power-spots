import React, { useState, useEffect, useRef, useContext } from "react";
import {
  View,
  Text,
  Image,
  Pressable,
  ScrollView,
  TextInput,
  Linking,
  Platform,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
  useWindowDimensions,
} from "react-native";
import {
  SafeAreaProvider,
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { useFonts } from "expo-font";
// 太字の1書体だけを入れる(まとめの入口から読むと、使わない太さ20種・約10MBもアプリに入ってしまう)
import CormorantGaramond_700Bold from "@expo-google-fonts/cormorant-garamond/700Bold/CormorantGaramond_700Bold.ttf";
import { getLocales } from "expo-localization";
import Storage from "@react-native-async-storage/async-storage";
import { Landscape, Icon, Gradient } from "./Art";
import labels from "./labels";
import links from "./links";
import { editions, spots, planner, bitePhotos } from "./content.json";
import bitePhotoFiles from "./bitePhotos";
import { plan, wishesFor, LENGTHS } from "./planner";
import etiquette from "./etiquette";
import { prefWords, searchTerm } from "./regions";

// 色は Android 版(サイトの assets/css/edition.css の .ed と style.css)と同じ値。DESIGN.md を参照
const pu = "#4B2D7E", // 紫:名前・矢印・紫のボタン・選んでいるタブ
  pu2 = "#2E1A55", // 深い紫:見出し・上の帯の左端・金のボタンの文字
  indigo = "#62409C", // 線のボタン・選んだ選択肢
  gold = "#C9A24B", // 金:線と金のボタンだけ
  gold2 = "#E9CF86", // 明るい金:上の帯の「Spot」
  cream = "#FBF6EC", // 画面の地
  ink = "#2B1A4A", // 本文
  mut = "#6B6380", // 補足の文字・選んでいないタブ
  line = "#E6D7B4", // カードの枠
  white = "#FFFFFF";
// 見出しの書体。Android 版と同じ Cormorant Garamond(読み込み前と読み込めないときは Georgia)。
// 韓国語・中国語の文字はこの書体に無いので、その2言語はシステム標準の太字にする
const Serif = React.createContext({ fontFamily: "Georgia", fontWeight: "700" });
const barStops = [
  [0, pu2],
  [0.6, pu],
  [1, "#6B3FA3"],
];
const tabs = ["cities", "spots", "saved", "guide"];
const device =
  getLocales()
    .map((l) => l.languageCode)
    .find((l) => editions[l]) || "en";
const key = "psj.preferences.v1";
const fill = (text, values) =>
  text.replace(/\{(\w+)\}/g, (m, k) => (k in values ? values[k] : m));
function Chips({ items, selected, onPress }) {
  return (
    <View style={s.chips}>
      {items.map(([k, label]) => (
        <Button
          key={k}
          tone={selected(k) ? "chipOn" : "chip"}
          onPress={() => onPress(k)}
        >
          {(selected(k) ? "✓ " : "") + label}
        </Button>
      ))}
    </View>
  );
}
const Body = ({ children, style }) => (
  <Text style={[s.body, style]}>{children}</Text>
);
function Title({ children, light = false }) {
  return (
    <Text
      accessibilityRole="header"
      style={[s.title, useContext(Serif), light && { color: white }]}
    >
      {children}
    </Text>
  );
}
// 小見出し:文字の右に、金から透明へ消えていく細い線(Android 版の .ed-h2)
function Section({ children }) {
  return (
    <View style={s.sectionRow}>
      <Text style={[s.section, useContext(Serif)]}>{children}</Text>
      <View style={s.rule}>
        <Gradient
          to={[1, 0]}
          stops={[
            [0, gold],
            [1, gold, 0],
          ]}
        />
      </View>
    </View>
  );
}
const Name = ({ children, style }) => (
  <Text style={[s.name, useContext(Serif), style]}>{children}</Text>
);
// 番号の丸(Android 版の .ed-steps の番号)
const Badge = ({ children }) => (
  <View style={s.badge}>
    <Text style={s.badgeText}>{children}</Text>
  </View>
);
// ボタンの形は tone で決める:gold=金(一番大事な1つ)、purple=紫(地図を開く)、line=線(ふつう)、
// bar=上の帯の中、chip / chipOn=選択肢。どれも高さ 44 以上
function Button({ children, onPress, primary = false, tone = "line" }) {
  const kind = primary ? "gold" : tone;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        s.button,
        s["button_" + kind],
        pressed && { opacity: 0.6 },
      ]}
    >
      {kind === "gold" && (
        <Gradient
          stops={[
            [0, "#F3DC97"],
            [1, gold],
          ]}
        />
      )}
      <Text style={[s.buttonText, s["text_" + kind]]}>{children}</Text>
    </Pressable>
  );
}
// 写真のことわり書き。サイト(Android 版)の scripts/build_edition.js と同じ文で、サイトも全言語でこの英語のまま出している
const PHOTO_NOTE =
  "Food photos show a typical example of each dish, not necessarily the shop's own";
const AI_NOTE =
  'Pictures marked "AI illustration" are AI-made drawings of the dish, not photos of the shop.';
// トップの絵のことわり書き。サイト(Android 版)の英語版と同じ文
const HERO_NOTE =
  "Top image: AI-generated illustration (not a real person or a specific shrine).";
// 料理の写真(アプリに入れてある。通信しない)。AI が描いた絵には、サイトと同じ「AI illustration」の札を付ける
function BitePhoto({ id, style }) {
  if (!bitePhotoFiles[id]) return null;
  return (
    <View style={[s.photo, style]}>
      <Image
        source={bitePhotoFiles[id]}
        resizeMode="cover"
        accessible={false}
        style={{ width: "100%", height: "100%" }}
      />
      {bitePhotos[id].ai && <Text style={s.aiBadge}>AI illustration</Text>}
    </View>
  );
}
function Row({ name, note, onPress, number, photo }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [s.row, pressed && { borderColor: gold }]}
    >
      {number && <Badge>{number}</Badge>}
      {photo && <BitePhoto id={photo} style={s.thumb} />}
      <View style={{ flex: 1, gap: 2 }}>
        <Name>{name}</Name>
        {!!note && <Text style={s.note}>{note}</Text>}
      </View>
      <Text style={s.arrow}>›</Text>
    </Pressable>
  );
}
// 白いカード(Android 版の .panel / .ed-route)
const Card = ({ children }) => <View style={s.card}>{children}</View>;
// 画面の左右いっぱいに広げる枠(中身の左右の余白 14 を打ち消す)
const Bleed = ({ children, style }) => (
  <View style={[s.bleed, style]}>{children}</View>
);
export default function App() {
  const [fontReady] = useFonts({ CormorantGaramond_700Bold });
  return (
    <SafeAreaProvider>
      <View style={{ flex: 1, backgroundColor: cream }}>
        <StatusBar barStyle="light-content" />
        <Journey fontReady={fontReady} />
      </View>
    </SafeAreaProvider>
  );
}
function Journey({ fontReady }) {
  const insets = useSafeAreaInsets();
  // トップの絵は Android 版と同じく、上の帯と下のタブを除いた画面いっぱい
  const heroHeight = Math.min(
    820,
    Math.max(
      480,
      useWindowDimensions().height - insets.top - insets.bottom - 124,
    ),
  );
  const scroller = useRef(null),
    citiesTop = useRef(0);
  const [prefs, setPrefs] = useState(null);
  const [error, setError] = useState(null);
  const [stack, setStack] = useState([{ page: "cities" }]);
  const [query, setQuery] = useState("");
  const [google, setGoogle] = useState(false);
  // 巡る順番づくりの選択(都市は slug。端末には保存しない)
  const [trip, setTrip] = useState({ city: null, length: "d1", wishes: [] });
  const writes = useRef(Promise.resolve());
  useEffect(() => {
    Storage.getItem(key)
      .then((raw) => {
        const value = JSON.parse(raw);
        setPrefs({
          lang: labels[value?.lang] ? value.lang : null,
          saved: (value?.saved || []).filter((id) => spots[id]),
        });
      })
      .catch(() => {
        setError("storage");
        setPrefs({ lang: null, saved: [] });
      });
    if (Platform.OS === "ios")
      Linking.canOpenURL("comgooglemaps://")
        .then(setGoogle)
        .catch(() => setGoogle(false));
  }, []);
  if (!prefs)
    return <ActivityIndicator style={{ marginTop: insets.top }} color={pu} />;
  function save(changes) {
    const next = { ...prefs, ...changes };
    setPrefs(next);
    writes.current = writes.current
      .then(() => Storage.setItem(key, JSON.stringify(next)))
      .catch(() => setError("storage"));
  }
  const lang = prefs.lang || device,
    t = labels[lang],
    data = editions[lang];
  const serif =
    lang === "ko" || lang === "zh"
      ? { fontWeight: "700" }
      : fontReady
        ? { fontFamily: "CormorantGaramond_700Bold" }
        : { fontFamily: "Georgia", fontWeight: "700" };
  const { page, id } = stack[stack.length - 1],
    tab = stack[0].page;
  const city = data.cities.find((c) => c.slug === id);
  const spot = spots[id],
    bite = data.bites[id],
    saved = prefs.saved.includes(id);
  function push(page, id) {
    setStack([...stack, { page, id }]);
  }
  function back() {
    setStack(stack.slice(0, -1));
  }
  function open(url) {
    Linking.openURL(url).catch(() => setError("error"));
  }
  function meta(q) {
    const a = spots[q];
    return data.categories[a.category] + " · " + data.prefectures[a.pref];
  }
  function spotRow(q, info, photo) {
    const a = spots[q];
    return (
      <Row
        key={q}
        name={(prefs.saved.includes(q) ? "♥ " : "") + a.name}
        note={[a.ja, info || meta(q)].filter(Boolean).join("  ·  ")}
        photo={photo}
        onPress={() => push("detail", q)}
      />
    );
  }
  function screen() {
    switch (page) {
      case "language":
        return (
          <>
            <Title>{t.language}</Title>
            {[null, ...Object.keys(labels)].map((l) => (
              <Row
                key={l || "auto"}
                name={
                  (prefs.lang === l ? "✓  " : "") +
                  (l ? labels[l].name : t.auto)
                }
                onPress={() => {
                  save({ lang: l });
                  setStack([stack[0]]);
                  setQuery("");
                }}
              />
            ))}
            <Button onPress={() => open(links.privacy)}>{t.privacy} ›</Button>
            <Body>リュウライド株式会社</Body>
            <Body>© OpenStreetMap contributors · Wikidata</Body>
          </>
        );
      case "cities":
        return (
          <>
            <Bleed style={{ marginTop: -14 }}>
              <Landscape height={heroHeight}>
                <View style={s.heroBottom}>
                  <View style={s.heroText}>
                    <Gradient
                      stops={[
                        [0, "#1E0F3C", 0],
                        [0.55, "#1E0F3C", 0.78],
                        [1, "#1E0F3C", 0.85],
                      ]}
                    />
                    <Text
                      accessibilityRole="header"
                      style={[s.heroTitle, serif]}
                    >
                      {data.home.title}
                    </Text>
                    <Text style={s.heroLead}>{data.home.lead}</Text>
                  </View>
                  <View style={s.doors}>
                    {[
                      [
                        "bed",
                        () =>
                          scroller.current?.scrollTo({
                            y: citiesTop.current,
                            animated: true,
                          }),
                      ],
                      ["torii", () => push("plan")],
                      ["spots", () => setStack([{ page: "spots" }])],
                    ].map(([icon, go], i) => (
                      <Pressable
                        key={icon}
                        accessibilityRole="button"
                        accessibilityLabel={data.home.doors[i].replace(
                          "\n",
                          " ",
                        )}
                        onPress={go}
                        style={({ pressed }) => [
                          s.door,
                          pressed && { opacity: 0.7 },
                        ]}
                      >
                        <Icon type={icon} color={pu} size={20} />
                        <Text style={s.doorText}>{data.home.doors[i]}</Text>
                      </Pressable>
                    ))}
                  </View>
                </View>
              </Landscape>
            </Bleed>
            <Button primary onPress={() => push("plan")}>
              {t.planOpen} ›
            </Button>
            <View
              onLayout={(e) => (citiesTop.current = e.nativeEvent.layout.y - 8)}
            >
              <Title>{t.cities}</Title>
            </View>
            <View style={s.tiles}>
              {data.cities.map((c) => (
                <Pressable
                  key={c.slug}
                  accessibilityRole="button"
                  onPress={() => push("city", c.slug)}
                  style={({ pressed }) => [s.tile, pressed && { opacity: 0.6 }]}
                >
                  <Gradient
                    to={[1, 1]}
                    stops={[
                      [0, "#7B56B5"],
                      [1, "#3A2366"],
                    ]}
                  />
                  <Gradient
                    stops={[
                      [0.3, "#1E0F3C", 0],
                      [1, "#1E0F3C", 0.85],
                    ]}
                  />
                  <Text style={[s.tileName, serif]}>{c.name}</Text>
                  <Text style={s.tileTag}>{c.tag}</Text>
                </Pressable>
              ))}
            </View>
            <Text style={s.sub}>{HERO_NOTE}</Text>
            <Button onPress={() => open(links.privacy)}>{t.privacy} ›</Button>
          </>
        );
      case "city":
        return (
          <>
            <Bleed style={s.cityHero}>
              <Gradient to={[1, 0]} stops={barStops} />
              <Title light>{city.name}</Title>
              <Body style={{ color: white }}>{city.tag}</Body>
              <Button
                primary
                onPress={() => {
                  setTrip({ ...trip, city: id, wishes: [] });
                  push("plan");
                }}
              >
                {t.planOpen} ›
              </Button>
            </Bleed>
            {!!city.localBites.length && (
              <Button onPress={() => push("bites", id)}>{t.bite} ›</Button>
            )}
            {!!city.routes.length && (
              <Button onPress={() => push("routes", id)}>{t.routes} ›</Button>
            )}
            {city.groups.map((g) => (
              <View key={g.title} style={s.group}>
                <Section>{g.title}</Section>
                {!!g.hint && <Text style={s.sub}>{g.hint}</Text>}
                {g.entries.map((e) => spotRow(e.id, e.info))}
              </View>
            ))}
            <Button onPress={() => open(links.cityURL(lang, id))}>
              {city.name} ›
            </Button>
          </>
        );
      case "routes":
        return (
          <>
            <Title>{city.name}</Title>
            {city.routes.map((r) => (
              <View key={r.title} style={s.group}>
                <Section>{r.title}</Section>
                <Text style={s.sub}>{r.note}</Text>
                {r.ids.map((q) => spotRow(q))}
              </View>
            ))}
          </>
        );
      case "bites":
        return (
          <>
            <Title>{t.bite}</Title>
            {city.localBites.map((q) =>
              spotRow(q, data.bites[q].name, data.bites[q].photo),
            )}
          </>
        );
      case "saved":
        return (
          <>
            <Title>{t.saved}</Title>
            {prefs.saved.length ? (
              prefs.saved.map((q) => spotRow(q))
            ) : (
              <Body>{t.empty}</Body>
            )}
          </>
        );
      case "spots": {
        const results = data.ids.filter((q) =>
          [
            spots[q].name,
            spots[q].ja,
            meta(q),
            data.bites[q]?.name,
            prefWords(spots[q].pref, editions.en.prefectures[spots[q].pref]),
          ]
            .join(" ")
            .toLowerCase()
            .includes(searchTerm(query)),
        );
        return (
          <>
            <Title>{t.spots}</Title>
            <TextInput
              style={s.input}
              clearButtonMode="while-editing"
              placeholderTextColor={mut}
              accessibilityLabel={t.search}
              placeholder={t.search}
              value={query}
              onChangeText={setQuery}
            />
            {results.length ? (
              results.map((q) => spotRow(q))
            ) : (
              <Body>{t.none}</Body>
            )}
          </>
        );
      }
      case "detail":
        return (
          <>
            <Text style={s.sub}>{meta(id)}</Text>
            <Title>{spot.name}</Title>
            <Text style={s.sub}>{spot.ja}</Text>
            <Button
              primary
              onPress={() =>
                save({
                  saved: saved
                    ? prefs.saved.filter((q) => q !== id)
                    : [id, ...prefs.saved],
                })
              }
            >
              {saved ? "♥ " + t.remove : "♡ " + t.save}
            </Button>
            <Button tone="purple" onPress={() => open(links.apple(spot))}>
              Apple Maps ›
            </Button>
            {google && (
              <Button tone="purple" onPress={() => open(links.google(spot))}>
                Google Maps ›
              </Button>
            )}
            {bite && (
              <Card>
                <BitePhoto id={bite.photo} style={s.bitePhoto} />
                <Text style={s.kicker}>{t.bite}</Text>
                <Text style={s.biteName}>{bite.name}</Text>
                <Body>{bite.note}</Body>
                <Text style={s.shop}>{bite.shop}</Text>
                <Text style={s.sub}>{bite.ja}</Text>
                <Text style={s.sub}>{bite.where}</Text>
                {bitePhotos[bite.photo]?.page && (
                  <Pressable
                    accessibilityRole="link"
                    onPress={() => open(bitePhotos[bite.photo].page)}
                    style={s.creditLink}
                  >
                    <Text style={s.credit}>
                      {fill(data.photoCredit, {
                        a: bitePhotos[bite.photo].artist,
                        l: bitePhotos[bite.photo].license,
                      })}
                    </Text>
                  </Pressable>
                )}
                {bitePhotos[bite.photo] && (
                  <Text style={s.sub}>
                    {bitePhotos[bite.photo].ai ? AI_NOTE : PHOTO_NOTE}
                  </Text>
                )}
                <Button onPress={() => open(links.detailURL(lang, spot, true))}>
                  {t.bite} ›
                </Button>
              </Card>
            )}
            {data.cities.map((c) => {
              const g = c.groups.find((g) =>
                g.entries.some((e) => e.id === id),
              );
              return g ? (
                <View key={c.slug} style={s.group}>
                  <Section>{g.title}</Section>
                  {!!g.hint && <Text style={s.sub}>{g.hint}</Text>}
                  <Body>{g.entries.find((e) => e.id === id).info}</Body>
                </View>
              ) : null;
            })}
            <Button onPress={() => push("guide")}>{t.guide} ›</Button>
            <Button onPress={() => open(links.detailURL(lang, spot, false))}>
              {t.more} ›
            </Button>
          </>
        );
      case "plan": {
        const area = data.cities.find((c) => c.slug === trip.city);
        const choices = area ? wishesFor(area, spots, planner.wishKeys) : [];
        const wishes = trip.wishes.filter((w) => choices.includes(w));
        const result = area
          ? plan({
              city: area,
              base: planner.bases[area.slug],
              spots,
              length: trip.length,
              wishes,
            })
          : null;
        const lengthName = (k) =>
          k === "half"
            ? t.half
            : LENGTHS[k].days === 1
              ? t.oneDay
              : fill(t.nDays, { n: LENGTHS[k].days });
        return (
          <>
            <Title>{t.planner}</Title>
            <Body>{t.planIntro}</Body>
            <Section>{t.planLength}</Section>
            <Chips
              items={Object.keys(LENGTHS).map((k) => [k, lengthName(k)])}
              selected={(k) => trip.length === k}
              onPress={(k) => setTrip({ ...trip, length: k })}
            />
            <Section>{t.area}</Section>
            <Chips
              items={data.cities.map((c) => [c.slug, c.name])}
              selected={(k) => trip.city === k}
              onPress={(k) => setTrip({ ...trip, city: k, wishes: [] })}
            />
            {area && (
              <>
                <Section>{t.wish}</Section>
                <Chips
                  items={[
                    ["", t.anyWish],
                    ...choices.map((w) => [w, data.wishes[w]]),
                  ]}
                  selected={(k) => (k ? wishes.includes(k) : !wishes.length)}
                  onPress={(k) =>
                    setTrip({
                      ...trip,
                      wishes: !k
                        ? []
                        : wishes.includes(k)
                          ? wishes.filter((w) => w !== k)
                          : [...wishes, k],
                    })
                  }
                />
              </>
            )}
            {result &&
              result.days.map((day, d) => {
                let from = planner.bases[area.slug];
                return (
                  <Card key={d}>
                    <Name style={s.cardTitle}>
                      {trip.length === "half"
                        ? t.half
                        : fill(t.day, { n: d + 1 })}
                    </Name>
                    {day.stops.map((stop, i) => {
                      const a = spots[stop.id];
                      const start = from;
                      from = a.coords;
                      return (
                        <View key={stop.id} style={s.group}>
                          <Text style={s.sub}>
                            {fill(stop.mode === "walk" ? t.walk : t.train, {
                              m: stop.minutes,
                            })}
                          </Text>
                          <Row
                            number={String(i + 1)}
                            name={
                              (prefs.saved.includes(stop.id) ? "♥ " : "") +
                              a.name
                            }
                            note={[
                              a.ja,
                              a.wishes
                                .filter((w) => wishes.includes(w))
                                .map((w) => data.wishes[w])
                                .join(" / ") || meta(stop.id),
                            ].join("  ·  ")}
                            onPress={() => push("detail", stop.id)}
                          />
                          <Button
                            tone="purple"
                            onPress={() =>
                              open(links.appleLeg(start, a.coords, stop.mode))
                            }
                          >
                            Apple Maps · {t.directions} ›
                          </Button>
                          {google && (
                            <Button
                              tone="purple"
                              onPress={() =>
                                open(
                                  links.googleLeg(start, a.coords, stop.mode),
                                )
                              }
                            >
                              Google Maps · {t.directions} ›
                            </Button>
                          )}
                        </View>
                      );
                    })}
                    <Body>
                      {fill(t.planReturn, {
                        city: area.name,
                        m: day.back.minutes,
                      })}
                    </Body>
                  </Card>
                );
              })}
            {result && !result.days.length && <Body>{t.planNone}</Body>}
            {result && result.days.length > 0 && result.left > 0 && (
              <Body>{fill(t.left, { n: result.left })}</Body>
            )}
            {result && wishes.length > 0 && (
              <>
                <Body>{t.wishNote}</Body>
                {result.noData > 0 && (
                  <Body>{fill(t.noData, { n: result.noData })}</Body>
                )}
              </>
            )}
            {result && <Text style={s.kicker}>{t.planNote}</Text>}
          </>
        );
      }
      case "guide":
        return (
          <>
            <Title>{t.guide}</Title>
            <Text style={s.kicker}>{t.offline}</Text>
            {etiquette.intro[lang].map((line) => (
              <Body key={line}>{line}</Body>
            ))}
            {etiquette.cards
              .map((card) => card[lang])
              .map((m) => (
                <Card key={m.title}>
                  <Name style={s.cardTitle}>{m.title}</Name>
                  {m.steps.map((step, i) => (
                    <View key={step} style={s.step}>
                      <Badge>{i + 1}</Badge>
                      <Body style={{ flex: 1 }}>{step}</Body>
                    </View>
                  ))}
                </Card>
              ))}
          </>
        );
    }
  }
  return (
    <Serif.Provider value={serif}>
      <View
        style={[
          s.header,
          {
            paddingTop: insets.top + 8,
            paddingLeft: insets.left + 12,
            paddingRight: insets.right + 12,
          },
        ]}
      >
        <Gradient to={[1, 0]} stops={barStops} />
        {stack.length > 1 ? (
          <Button tone="bar" onPress={back}>
            ‹ {t.back}
          </Button>
        ) : (
          <Text
            style={[
              s.brand,
              fontReady
                ? { fontFamily: "CormorantGaramond_700Bold" }
                : { fontFamily: "Georgia", fontWeight: "700" },
            ]}
          >
            Japan Power <Text style={{ color: gold2 }}>Spot</Text> Journey
          </Text>
        )}
        {page !== "language" && (
          <Button tone="bar" onPress={() => push("language")}>
            {t.name} ⌄
          </Button>
        )}
      </View>
      <SafeAreaView edges={["left", "right", "bottom"]} style={{ flex: 1 }}>
        {error && <Button onPress={() => setError(null)}>{t[error]} ×</Button>}
        <ScrollView
          key={page}
          ref={scroller}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={s.content}
        >
          {screen()}
        </ScrollView>
        <View style={s.tabs}>
          {tabs.map((k) => {
            const color = tab === k ? pu : mut;
            return (
              <Pressable
                key={k}
                accessibilityRole="tab"
                accessibilityState={{ selected: k === tab }}
                style={s.tab}
                onPress={() => {
                  setStack([{ page: k }]);
                  setQuery("");
                }}
              >
                <Icon type={k} color={color} />
                <Text style={{ color, fontWeight: "700", fontSize: 13 }}>
                  {t[k]}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </SafeAreaView>
    </Serif.Provider>
  );
}
// 値は Android 版(サイトの edition.css)から。iPhone の決まりで、押す所は高さ 44 以上、文字は 13 以上にしている
const s = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingBottom: 8,
    justifyContent: "space-between",
    gap: 8,
  },
  brand: { fontSize: 20, color: white, flexShrink: 1 },
  content: { padding: 14, gap: 10, paddingBottom: 32 },
  bleed: { marginHorizontal: -14 },
  cityHero: {
    marginTop: -14,
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 20,
    gap: 8,
  },
  heroBottom: { position: "absolute", left: 0, right: 0, bottom: 0 },
  heroText: { paddingHorizontal: 16, paddingTop: 48, paddingBottom: 14 },
  heroTitle: {
    fontSize: 34,
    lineHeight: 37,
    color: white,
    marginBottom: 8,
    textShadow: "0 2px 10px rgba(0, 0, 0, 0.4)",
  },
  heroLead: { fontSize: 14, lineHeight: 20, color: white },
  doors: {
    flexDirection: "row",
    gap: 8,
    padding: 12,
    backgroundColor: pu2,
  },
  door: {
    flex: 1,
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 7,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: gold,
    backgroundColor: cream,
  },
  doorText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 16,
    fontWeight: "700",
    color: pu2,
  },
  group: { gap: 10 },
  button: {
    paddingHorizontal: 16,
    minHeight: 44,
    paddingVertical: 10,
    borderRadius: 999,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  buttonText: { fontSize: 15, fontWeight: "700", textAlign: "center" },
  button_gold: { boxShadow: "0 3px 12px rgba(0, 0, 0, 0.25)" },
  text_gold: { color: pu2 },
  button_purple: { backgroundColor: pu },
  text_purple: { color: white },
  button_line: { backgroundColor: white, borderWidth: 1, borderColor: indigo },
  text_line: { color: indigo, fontWeight: "400" },
  button_bar: {
    backgroundColor: "#FFFFFF14",
    borderWidth: 1,
    borderColor: "#FFFFFF59",
  },
  text_bar: { color: white, fontSize: 14 },
  button_chip: {
    backgroundColor: white,
    borderWidth: 1,
    borderColor: "#DCCFD8",
  },
  text_chip: { color: ink, fontSize: 14, fontWeight: "400" },
  button_chipOn: {
    backgroundColor: indigo,
    borderWidth: 1,
    borderColor: indigo,
  },
  text_chipOn: { color: white, fontSize: 14, fontWeight: "400" },
  title: { fontSize: 34, lineHeight: 38, color: pu2, marginTop: 4 },
  sectionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 10,
  },
  section: { fontSize: 25, lineHeight: 29, color: pu2, flexShrink: 1 },
  rule: { flex: 1, minWidth: 12, height: 1 },
  body: { fontSize: 15, lineHeight: 23, color: ink },
  sub: { fontSize: 13, lineHeight: 19, color: mut },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    minHeight: 44,
    backgroundColor: white,
    borderWidth: 1.5,
    borderColor: line,
    borderRadius: 12,
    boxShadow: "0 2px 8px rgba(75, 45, 126, 0.06)",
  },
  name: { fontSize: 19, lineHeight: 22, color: pu },
  note: { fontSize: 13, lineHeight: 18, color: mut },
  arrow: { fontSize: 24, color: pu },
  badge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: pu,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: { fontSize: 13, fontWeight: "700", color: white },
  card: {
    backgroundColor: white,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: line,
    gap: 10,
    boxShadow: "0 2px 10px rgba(75, 45, 126, 0.06)",
  },
  cardTitle: { fontSize: 21, lineHeight: 24 },
  kicker: { color: "#7A5AA8", fontSize: 13, fontWeight: "600" },
  photo: { borderRadius: 10, overflow: "hidden", backgroundColor: "#EFE4CF" },
  bitePhoto: { width: "100%", aspectRatio: 4 / 3 },
  thumb: { width: 96, height: 72, borderRadius: 8 },
  aiBadge: {
    position: "absolute",
    left: 6,
    bottom: 6,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 999,
    overflow: "hidden",
    backgroundColor: "#0000009E",
    color: white,
    fontSize: 11,
  },
  creditLink: { minHeight: 44, justifyContent: "center" },
  credit: {
    fontSize: 13,
    lineHeight: 18,
    color: mut,
    textDecorationLine: "underline",
  },
  biteName: { fontSize: 18, fontWeight: "700", color: pu },
  shop: { fontSize: 15, fontWeight: "700", color: pu2 },
  step: { flexDirection: "row", gap: 10 },
  input: {
    fontSize: 16,
    color: ink,
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 46,
    backgroundColor: white,
    borderWidth: 1,
    borderColor: "#D7C9E4",
    borderRadius: 10,
  },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  tiles: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 8,
  },
  tile: {
    width: "48.8%",
    minHeight: 110,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: gold,
    overflow: "hidden",
    justifyContent: "flex-end",
  },
  tileName: { fontSize: 22, lineHeight: 24, color: white },
  tileTag: { fontSize: 13, lineHeight: 17, color: white, marginTop: 3 },
  tabs: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderColor: line,
    backgroundColor: white,
  },
  tab: { flex: 1, alignItems: "center", paddingVertical: 10, gap: 5 },
});
