import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  TextInput,
  Linking,
  Platform,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { getLocales } from "expo-localization";
import Storage from "@react-native-async-storage/async-storage";
import { Landscape, Icon } from "./Art";
import labels from "./labels";
import links from "./links";
import { editions, spots, planner } from "./content.json";
import { plan, wishesFor, LENGTHS } from "./planner";
import etiquette from "./etiquette";

const ink = "#173d38",
  red = "#a53b23",
  paper = "#fffaf1";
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
        <Button key={k} primary={selected(k)} onPress={() => onPress(k)}>
          {(selected(k) ? "✓ " : "") + label}
        </Button>
      ))}
    </View>
  );
}
const Body = ({ children, style }) => (
  <Text style={[s.body, style]}>{children}</Text>
);
const Title = ({ children }) => (
  <Text accessibilityRole="header" style={s.title}>
    {children}
  </Text>
);
function Button({ children, onPress, primary = false }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        s.button,
        primary && { backgroundColor: ink },
        pressed && { opacity: 0.6 },
      ]}
    >
      <Text
        style={{
          fontSize: 16,
          fontWeight: "600",
          color: primary ? paper : ink,
        }}
      >
        {children}
      </Text>
    </Pressable>
  );
}
function Row({ name, note, onPress, number }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        s.row,
        pressed && { backgroundColor: "#f4ebdc" },
      ]}
    >
      {number && <Text style={s.num}>{number}</Text>}
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={s.name}>{name}</Text>
        {!!note && <Body>{note}</Body>}
      </View>
      <Text style={s.arrow}>›</Text>
    </Pressable>
  );
}
export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: paper }}>
        <StatusBar barStyle="dark-content" />
        <Journey />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
function Journey() {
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
  if (!prefs) return <ActivityIndicator color={ink} />;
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
  function spotRow(q, info) {
    const a = spots[q];
    return (
      <Row
        key={q}
        name={(prefs.saved.includes(q) ? "♥ " : "") + a.name}
        note={[a.ja, info || meta(q)].filter(Boolean).join("  ·  ")}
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
            <View style={{ borderRadius: 16, overflow: "hidden" }}>
              <Landscape />
            </View>
            <Button primary onPress={() => push("plan")}>
              {t.planOpen} ›
            </Button>
            <Title>{t.cities}</Title>
            {data.cities.map((c, i) => (
              <Row
                key={c.slug}
                number={String(i + 1).padStart(2, "0")}
                name={c.name}
                note={c.tag}
                onPress={() => push("city", c.slug)}
              />
            ))}
            <Button onPress={() => open(links.privacy)}>{t.privacy} ›</Button>
          </>
        );
      case "city":
        return (
          <>
            <Title>{city.name}</Title>
            <Body>{city.tag}</Body>
            {!!city.localBites.length && (
              <Button onPress={() => push("bites", id)}>{t.bite} ›</Button>
            )}
            {!!city.routes.length && (
              <Button onPress={() => push("routes", id)}>{t.routes} ›</Button>
            )}
            <Button
              onPress={() => {
                setTrip({ ...trip, city: id, wishes: [] });
                push("plan");
              }}
            >
              {t.planOpen} ›
            </Button>
            {city.groups.map((g) => (
              <View key={g.title}>
                <Text style={s.section}>{g.title}</Text>
                {!!g.hint && <Body>{g.hint}</Body>}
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
              <View key={r.title}>
                <Text style={s.section}>{r.title}</Text>
                <Body>{r.note}</Body>
                {r.ids.map((q) => spotRow(q))}
              </View>
            ))}
          </>
        );
      case "bites":
        return (
          <>
            <Title>{t.bite}</Title>
            {city.localBites.map((q) => spotRow(q, data.bites[q].name))}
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
          [spots[q].name, spots[q].ja, meta(q), data.bites[q]?.name]
            .join(" ")
            .toLowerCase()
            .includes(query.trim().toLowerCase()),
        );
        return (
          <>
            <Title>{t.spots}</Title>
            <TextInput
              style={s.input}
              clearButtonMode="while-editing"
              placeholderTextColor="#52685f"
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
            <Text style={s.section}>{meta(id)}</Text>
            <Title>{spot.name}</Title>
            <Body>{spot.ja}</Body>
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
            <Button onPress={() => open(links.apple(spot))}>
              Apple Maps ›
            </Button>
            {google && (
              <Button onPress={() => open(links.google(spot))}>
                Google Maps ›
              </Button>
            )}
            {bite && (
              <View style={s.card}>
                <Text style={s.kicker}>{t.bite}</Text>
                <Text style={s.name}>{bite.name}</Text>
                <Body>{bite.note}</Body>
                <Text style={s.name}>{bite.shop}</Text>
                <Body>{bite.ja}</Body>
                <Body>{bite.where}</Body>
                <Button onPress={() => open(links.detailURL(lang, spot, true))}>
                  {t.bite} ›
                </Button>
              </View>
            )}
            {data.cities.map((c) => {
              const g = c.groups.find((g) =>
                g.entries.some((e) => e.id === id),
              );
              return g ? (
                <View key={c.slug}>
                  <Text style={s.section}>{g.title}</Text>
                  {!!g.hint && <Body>{g.hint}</Body>}
                  <Body>{g.entries.find((e) => e.id === id).info}</Body>
                </View>
              ) : null;
            })}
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
            <Text style={s.section}>{t.planLength}</Text>
            <Chips
              items={Object.keys(LENGTHS).map((k) => [k, lengthName(k)])}
              selected={(k) => trip.length === k}
              onPress={(k) => setTrip({ ...trip, length: k })}
            />
            <Text style={s.section}>{t.area}</Text>
            <Chips
              items={data.cities.map((c) => [c.slug, c.name])}
              selected={(k) => trip.city === k}
              onPress={(k) => setTrip({ ...trip, city: k, wishes: [] })}
            />
            {area && (
              <>
                <Text style={s.section}>{t.wish}</Text>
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
                  <View key={d} style={s.card}>
                    <Text style={s.kicker}>
                      {trip.length === "half"
                        ? t.half
                        : fill(t.day, { n: d + 1 })}
                    </Text>
                    {day.stops.map((stop, i) => {
                      const a = spots[stop.id];
                      const start = from;
                      from = a.coords;
                      return (
                        <View key={stop.id}>
                          <Body>
                            {fill(stop.mode === "walk" ? t.walk : t.train, {
                              m: stop.minutes,
                            })}
                          </Body>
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
                            onPress={() =>
                              open(links.appleLeg(start, a.coords, stop.mode))
                            }
                          >
                            Apple Maps · {t.directions} ›
                          </Button>
                          {google && (
                            <Button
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
                  </View>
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
                <View key={m.title} style={s.card}>
                  <Text style={s.name}>{m.title}</Text>
                  {m.steps.map((step, i) => (
                    <View key={step} style={s.step}>
                      <Text style={s.num}>{i + 1}</Text>
                      <Body style={{ flex: 1 }}>{step}</Body>
                    </View>
                  ))}
                </View>
              ))}
          </>
        );
    }
  }
  return (
    <>
      <View style={s.header}>
        {stack.length > 1 ? (
          <Button onPress={back}>‹ {t.back}</Button>
        ) : (
          <Text style={s.brand}>Japan Power Spot Journey</Text>
        )}
        {page !== "language" && (
          <Button onPress={() => push("language")}>{t.name} ⌄</Button>
        )}
      </View>
      {error && <Button onPress={() => setError(null)}>{t[error]} ×</Button>}
      <ScrollView
        key={page}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={s.content}
      >
        {screen()}
      </ScrollView>
      <View style={s.tabs}>
        {tabs.map((k) => {
          const color = tab === k ? red : ink;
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
              <Text style={{ color, fontWeight: "600", fontSize: 13 }}>
                {t[k]}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </>
  );
}
const s = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 8,
    justifyContent: "space-between",
    gap: 8,
  },
  brand: { fontSize: 17, fontWeight: "700", color: ink, flexShrink: 1 },
  content: { padding: 18, paddingTop: 8, gap: 12, paddingBottom: 36 },
  button: {
    paddingHorizontal: 12,
    minHeight: 44,
    paddingVertical: 10,
    borderRadius: 12,
    borderColor: "#b8c3b7",
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 32,
    fontWeight: "700",
    letterSpacing: -0.8,
    color: ink,
    marginTop: 6,
  },
  section: { fontSize: 19, fontWeight: "700", color: red, marginVertical: 10 },
  body: { fontSize: 16, lineHeight: 24, color: "#40594f" },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderColor: "#e1dacc",
  },
  name: { fontSize: 20, fontWeight: "600", color: ink },
  arrow: { fontSize: 25, color: red },
  num: { fontSize: 16, fontWeight: "600", color: red, lineHeight: 24 },
  card: { backgroundColor: "#f5ecdc", padding: 16, borderRadius: 16, gap: 12 },
  kicker: { color: red, fontSize: 15, fontWeight: "600" },
  step: { flexDirection: "row", gap: 12 },
  input: {
    fontSize: 17,
    color: ink,
    padding: 12,
    backgroundColor: "#f5ecdc",
    borderRadius: 12,
  },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  tabs: { flexDirection: "row", borderTopWidth: 1, borderColor: "#e1dacc" },
  tab: { flex: 1, alignItems: "center", paddingVertical: 10, gap: 5 },
});
