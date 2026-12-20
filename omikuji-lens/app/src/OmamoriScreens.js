// お守りの画面(結果・案内・マイお守り帳)。2026-12-20 代表の決定で追加。
// 決まり:文化の案内として書く。ご利益を言い切らない。寺社名は断定しない(信頼度を添え、「分からない」も出す)。
// 持ち方・やってはいけないこと・返納の仕方は、当社が書いた辞書(src/omamori.js・src/i18n.js)から出す(AIに作らせない)。
// 写真は保存しない。マイお守り帳に入るのは文字の情報だけ(端末の中だけ)。
import React, { useState } from "react";
import { ScrollView, View, Text, Pressable } from "react-native";
import { t } from "./i18n.js";
import { OMAMORI_TYPES, OTHER_OMAMORI, omamoriByKey, returnDay } from "./omamori.js";
import { Btn, s } from "./ui.js";

// 持ち方・避けること・返納(どのお守りの画面でも同じ案内を出す)
export function OmamoriGuide({ lang, typeKey }) {
  const d = omamoriByKey(typeKey);
  return (
    <>
      <View style={s.card}>
        <Text style={s.h2}>{t(lang, "omaKeepTitle")}</Text>
        <Text style={s.body}>{d.keep[lang]}</Text>
      </View>
      <View style={s.card}>
        <Text style={s.h2}>{t(lang, "omaDontTitle")}</Text>
        {["omaDont1", "omaDont2", "omaDont3"].map((k) => <Text key={k} style={s.body}>・{t(lang, k)}</Text>)}
      </View>
      <View style={s.card}>
        <Text style={s.h2}>{t(lang, "omaReturnTitle")}</Text>
        <Text style={s.body}>{t(lang, "omaReturnBody")}</Text>
      </View>
      <Text style={s.note}>{t(lang, "omaCulture")}</Text>
    </>
  );
}

// 寺社名:断定しない。high でも「書かれているとおり(確かめてください)」、それ以外は「かもしれない」、空なら「分からない」
export function shrineLine(lang, shrine) {
  const name = shrine?.name || "";
  if (!name) return t(lang, "omaShrineUnknown");
  return t(lang, shrine.confidence === "high" ? "omaShrineHigh" : "omaShrineMaybe", { name });
}

export function OmamoriResult({ lang, result, onSave, saved, onBack }) {
  const d = omamoriByKey(result.type?.key);
  return (
    <ScrollView contentContainerStyle={s.page}>
      <Text style={s.h1}>{t(lang, "omaResultTitle")}</Text>
      <View style={s.card}>
        <Text style={s.label}>{t(lang, "omaTypeLabel")}</Text>
        {!!(d.kanji || result.type?.original) && <Text style={s.big}>{result.type?.original || d.kanji}</Text>}
        <Text style={s.h3}>{d.name[lang]}{d.romaji ? ` (${d.romaji})` : ""}</Text>
        <Text style={s.body}>{d.about[lang]}</Text>
        <Text style={s.note}>{t(lang, "omaConfidence", { level: t(lang, result.confidence === "high" ? "confHigh" : "confMedium") })}</Text>
      </View>
      {!!result.text?.original && (
        <View style={s.card}>
          <Text style={s.label}>{t(lang, "omaTextLabel")}</Text>
          <Text style={s.body}>{result.text.original}{result.text.reading ? ` (${result.text.reading})` : ""}</Text>
          {!!result.text.meaning && <Text style={s.body}>{result.text.meaning}</Text>}
        </View>
      )}
      <View style={s.card}>
        <Text style={s.label}>{t(lang, "omaShrineLabel")}</Text>
        <Text style={s.body}>{shrineLine(lang, result.shrine)}</Text>
      </View>
      {(result.notes || []).length > 0 && (
        <View style={s.card}>
          <Text style={s.h3}>{t(lang, "omaNotesTitle")}</Text>
          {result.notes.map((n, i) => <Text key={i} style={s.body}>・{n}</Text>)}
        </View>
      )}
      {(result.unreadable || []).length > 0 && (
        <View style={s.card}>
          <Text style={s.h3}>{t(lang, "unreadable")}</Text>
          {result.unreadable.map((u, i) => <Text key={i} style={s.body}>・{u}</Text>)}
        </View>
      )}
      <OmamoriGuide lang={lang} typeKey={d.key} />
      {saved ? <Text style={s.note}>{t(lang, "omaSaved")}</Text> : <Btn label={t(lang, "omaSave")} onPress={onSave} />}
      <Btn kind="sub" label={t(lang, "back")} onPress={onBack} />
    </ScrollView>
  );
}

// 「分からない」とき・電波が無いとき:種類を自分で選んで案内を読む(通信しない)
export function OmamoriManual({ lang, message, onBack }) {
  const [k, setK] = useState(null);
  const d = k ? omamoriByKey(k) : null;
  return (
    <ScrollView contentContainerStyle={s.page}>
      <Text style={s.h1}>{t(lang, "omaManualTitle")}</Text>
      {!!message && <View style={s.notice}><Text style={s.body}>{message}</Text></View>}
      <Text style={s.h2}>{t(lang, "omaManualStep")}</Text>
      <View style={s.grid}>
        {[...OMAMORI_TYPES, OTHER_OMAMORI].map((x) => (
          <Pressable key={x.key} onPress={() => setK(x.key)} style={[s.chip, k === x.key && s.chipOn]}>
            <Text style={[s.chipText, k === x.key && { color: "#fff" }]}>{x.kanji || x.name[lang]}</Text>
          </Pressable>
        ))}
      </View>
      {d && <View style={s.card}><Text style={s.h3}>{d.name[lang]}</Text><Text style={s.body}>{d.about[lang]}</Text></View>}
      <OmamoriGuide lang={lang} typeKey={k || "other"} />
      <Btn kind="sub" label={t(lang, "back")} onPress={onBack} />
    </ScrollView>
  );
}

// マイお守り帳(端末の中だけ)。お知らせは選んだときだけ入れる
export function OmamoriBook({ lang, list, msg, onShift, onRemind, onDelete, onBack }) {
  return (
    <ScrollView contentContainerStyle={s.page}>
      <Text style={s.h1}>{t(lang, "omaBookTitle")}</Text>
      <Text style={s.note}>{t(lang, "omaBookNote")}</Text>
      {!!msg && <View style={s.notice}><Text style={s.body}>{msg}</Text></View>}
      {list.length === 0 && <Text style={s.body}>{t(lang, "omaBookEmpty")}</Text>}
      {list.map((e) => {
        const d = omamoriByKey(e.typeKey);
        return (
          <View key={e.id} style={s.card}>
            <Text style={s.h3}>{e.typeOriginal || d.kanji} {d.name[lang]}</Text>
            {!!e.textOriginal && <Text style={s.note}>{e.textOriginal}</Text>}
            <Text style={s.note}>{shrineLine(lang, { name: e.shrineName, confidence: e.shrineConfidence })}</Text>
            <Text style={s.body}>{t(lang, "omaReceived", { date: e.receivedOn })}</Text>
            <View style={s.grid}>
              <Pressable onPress={() => onShift(e.id, -1)} style={s.chip}><Text style={s.chipText}>{t(lang, "omaEarlier")}</Text></Pressable>
              <Pressable onPress={() => onShift(e.id, 1)} style={s.chip}><Text style={s.chipText}>{t(lang, "omaLater")}</Text></Pressable>
            </View>
            <Text style={s.body}>{t(lang, "omaReturnBy", { date: returnDay(e.receivedOn) })}</Text>
            {e.reminderId
              ? <Btn kind="sub" label={t(lang, "omaRemindOff")} onPress={() => onRemind(e.id, false)} />
              : <Btn kind="sub" label={t(lang, "omaRemindOn")} onPress={() => onRemind(e.id, true)} />}
            <Btn kind="sub" label={t(lang, "omaDelete")} onPress={() => onDelete(e.id)} />
          </View>
        );
      })}
      <Btn kind="sub" label={t(lang, "back")} onPress={onBack} />
    </ScrollView>
  );
}
