import React from "react";
import Svg, { Circle, Path } from "react-native-svg";

export function Landscape() {
  return (
    <Svg
      width="100%"
      height={126}
      viewBox="0 0 360 126"
      preserveAspectRatio="xMidYMid slice"
    >
      <Path fill="#f4e4cb" d="M0 0H360V126H0Z" />
      <Circle cx="241" cy="47" r="31" fill="#dc6445" />
      <Path
        fill="#cebfa3"
        d="M0 70L45 46 65 56 130 16 230 84 310 55 360 65V126H0Z"
      />
      <Path
        fill="#fff9ed"
        d="M88 42L130 16 172 45 144 35 141 43 127 32 111 44 114 35Z"
      />
      <Path fill="#799389" d="M0 61Q50 55 95 76T197 75L255 90 360 51V126H0Z" />
      <Path
        fill="#315b54"
        d="M0 72Q55 104 115 88T208 93Q292 99 360 69V126H0Z"
      />
      <Path
        fill="#193d3c"
        d="M0 91L17 95 28 59 38 92 47 74 58 102Q139 120 237 104L307 94 319 62 327 86 338 45 350 79 360 67V126H0Z"
      />
      <Path
        fill="#c64c2c"
        d="M239 50H247L244 109H234ZM285 50H293L298 105H288ZM223 45H309V52H223ZM226 62H306V67H226ZM263 51H269V63H263Z"
      />
      <Path fill="#212f32" d="M213 38Q266 46 319 38L311 47Q266 52 221 47Z" />
      <Path
        stroke="#e7bd81"
        strokeWidth="2"
        d="M254 109H278M249 114H283M243 120H289"
      />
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
