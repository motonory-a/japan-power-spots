import React from "react";
import { Image, View } from "react-native";
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from "react-native-svg";

// 都市タブの一番上の絵(2026-12-21 代表が選んだ「杉林の朱鳥居」、dot 制作、1440×504)。
// 外の枠の縦横比を絵と同じにしているので、どの画面幅でも絵は切れない(鳥居は絵の中央)。
// 画像そのものに縦横比を付けると、絵の元の高さ(504)が勝って縦長になるので、枠で形を決める。
export function Landscape() {
  return (
    <View style={{ width: "100%", aspectRatio: 1440 / 504 }}>
      <Image
        source={require("./assets/hero.png")}
        resizeMode="cover"
        accessible={false}
        style={{ width: "100%", height: "100%" }}
      />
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
  cities:
    "M3 21V8L10 4V21M10 10L20 6V21M1 21H23M6 11V12M6 16V17M15 12V13M15 16V17",
  spots:
    "M12 22S4 14 4 9A8 8 0 1 1 20 9Q20 14 12 22ZM15 9A3 3 0 1 1 9 9A3 3 0 1 1 15 9",
  saved: "M5 3H19V22L12 17L5 22Z",
  guide: "M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20",
};
export function Icon({ type, color }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24">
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
