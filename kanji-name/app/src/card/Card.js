// 名前のカード(掛け軸風・はんこ風)。色のついた四角・丸などの図形と、筆文字風のフォントだけで描く(絵の素材は使わない)。
// vertical=true で縦書き(1字ずつ縦に並べる)、false で横書き。
import React from "react";
import { View, Text, StyleSheet } from "react-native";

export const FONT = "YujiSyukuKanjiName";

function chunk(arr, n) { const out = []; for (let i = 0; i < arr.length; i += n) out.push(arr.slice(i, i + n)); return out; }

function Kanji({ chars, vertical, size, color }) {
  if (vertical) {
    return (
      <View style={{ alignItems: "center" }}>
        {chars.map((c, i) => <Text key={i} style={{ fontFamily: FONT, fontSize: size, lineHeight: size * 1.15, color }}>{c}</Text>)}
      </View>
    );
  }
  return <Text style={{ fontFamily: FONT, fontSize: size, color, letterSpacing: size * 0.05 }}>{chars.join("")}</Text>;
}

function Scroll({ c, design, vertical, name, romaji }) {
  const chars = [...c.kanji];
  // 紙の中に収まる大きさ(縦は高さ約290、横は幅約220に収める)
  const size = vertical ? Math.min(64, Math.floor(290 / (Math.max(3, chars.length) * 1.15))) : Math.min(60, Math.floor(220 / Math.max(2, chars.length)));
  return (
    <View style={[s.card, { backgroundColor: design.frame }]}>
      <View style={[s.rod, { backgroundColor: design.rod }]} />
      <View style={[s.paper, { backgroundColor: design.bg }]}>
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
          <Kanji chars={chars} vertical={vertical} size={size} color={design.ink} />
        </View>
        <View style={s.bottom}>
          <View style={[s.smallSeal, { backgroundColor: design.seal }]}><Text style={[s.smallSealText, { fontFamily: FONT }]}>{chars[0]}</Text></View>
          <View style={{ flex: 1 }}>
            <Text style={[s.name, { color: design.ink }]} numberOfLines={1}>{name}</Text>
            <Text style={[s.romaji, { color: design.ink }]} numberOfLines={1}>{romaji}</Text>
          </View>
        </View>
      </View>
      <View style={[s.rod, { backgroundColor: design.rod }]} />
    </View>
  );
}

function Seal({ c, design, vertical, name, romaji }) {
  const chars = [...c.kanji];
  // はんこは右上から縦に読む。縦書きは右の列から、横書きは上の行から並べる
  const per = chars.length <= 2 ? chars.length : 2;
  const groups = chunk(chars, per);
  const n = groups.length;
  const size = Math.floor(200 / Math.max(per, n)) - 4;
  return (
    <View style={[s.card, { backgroundColor: design.bg, justifyContent: "center", alignItems: "center", padding: 24 }]}>
      <View style={[s.sealBox, { borderColor: design.frame }]}>
        <View style={{ flexDirection: vertical ? "row-reverse" : "column", gap: 6, alignItems: "center", justifyContent: "center" }}>
          {groups.map((g, i) => (
            <View key={i} style={{ flexDirection: vertical ? "column" : "row", alignItems: "center" }}>
              {g.map((ch, j) => <Text key={j} style={{ fontFamily: FONT, fontSize: size, lineHeight: size * 1.1, color: design.ink }}>{ch}</Text>)}
            </View>
          ))}
        </View>
      </View>
      <Text style={[s.name, { color: design.ink, marginTop: 22, textAlign: "center" }]} numberOfLines={1}>{name}</Text>
      <Text style={[s.romaji, { color: design.ink, textAlign: "center" }]} numberOfLines={1}>{romaji}</Text>
    </View>
  );
}

export function NameCard({ candidate, design, vertical, name, romaji }) {
  const P = { c: candidate, design, vertical, name, romaji };
  return design.kind === "seal" ? <Seal {...P} /> : <Scroll {...P} />;
}

// カードの大きさ(画面上)。保存する画像は App.js でこの比率のまま大きく書き出す
export const CARD_W = 300, CARD_H = 450;
const s = StyleSheet.create({
  card: { width: CARD_W, height: CARD_H, borderRadius: 6, overflow: "hidden" },
  rod: { height: 14, marginHorizontal: 4, borderRadius: 7 },
  paper: { flex: 1, marginHorizontal: 22, marginVertical: 6, paddingVertical: 18, paddingHorizontal: 12 },
  bottom: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 8 },
  smallSeal: { width: 30, height: 30, borderRadius: 4, alignItems: "center", justifyContent: "center" },
  smallSealText: { color: "#FFFFFF", fontSize: 18 },
  sealBox: { width: 236, height: 236, borderWidth: 10, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  name: { fontSize: 16, fontWeight: "700" },
  romaji: { fontSize: 12, opacity: 0.8 },
});
