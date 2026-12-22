import React from "react";
import { Image, View } from "react-native";
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from "react-native-svg";

// トップの絵(2026-12-22 代表の指定で Android 版と同じ絵に:紅葉の鳥居の前で団子を食べる旅行者、941×1672)。
// 高さは画面に合わせて App.js が決め、絵は枠いっぱいに広げる(はみ出た分は上下か左右を同じだけ切る)。
export function Landscape({ height, children }) {
  return (
    <View style={{ width: "100%", height, overflow: "hidden" }}>
      <Image
        source={require("./assets/hero.jpg")}
        resizeMode="cover"
        accessible={false}
        style={{ width: "100%", height: "100%" }}
      />
      {children}
    </View>
  );
}
// 色のぼかし(グラデーション)で枠いっぱいを塗る。Android 版(サイトの edition.css)の linear-gradient と同じ見た目にするための部品。
// stops は [位置0〜1, 色, 濃さ(省略で1)] の並び。to は向き([1,0]=左から右、[0,1]=上から下、[1,1]=斜め)。
export function Gradient({ stops, to = [0, 1] }) {
  const id = "g" + React.useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <Svg
      pointerEvents="none"
      style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}
      width="100%"
      height="100%"
      preserveAspectRatio="none"
    >
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2={to[0]} y2={to[1]}>
          {stops.map(([offset, color, opacity = 1]) => (
            <Stop
              key={offset}
              offset={offset}
              stopColor={color}
              stopOpacity={opacity}
            />
          ))}
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${id})`} />
    </Svg>
  );
}
const paths = {
  bed: "M3 6V19M3 16H21V19M21 16V13A2 2 0 0 0 19 11H10V16M7 11A1.5 1.5 0 1 0 7 8A1.5 1.5 0 1 0 7 11",
  torii: "M2 5Q12 8 22 5M6 7V20M18 7V20M6 12H18M12 7V12",
  cities:
    "M3 21V8L10 4V21M10 10L20 6V21M1 21H23M6 11V12M6 16V17M15 12V13M15 16V17",
  spots:
    "M12 22S4 14 4 9A8 8 0 1 1 20 9Q20 14 12 22ZM15 9A3 3 0 1 1 9 9A3 3 0 1 1 15 9",
  saved: "M5 3H19V22L12 17L5 22Z",
  guide: "M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20",
};
export function Icon({ type, color, size = 22 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d={paths[type]}
        fill="none"
        stroke={color}
        strokeWidth={1.8}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </Svg>
  );
}
