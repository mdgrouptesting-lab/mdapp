import Svg, { Circle, Ellipse, G, Path, Rect, Text } from "react-native-svg";

/** Worker: hard hat over crossed hammer & spanner, with a ₹ "earn" badge. */
export const WorkGraphic = () => (
  <Svg viewBox="0 0 200 200" width="100%" height="100%">
    {/* crane in the background */}
    <G stroke="#fff" strokeOpacity={0.22} strokeWidth={3} fill="none" strokeLinecap="round">
      <Path d="M44 168V44h96" />
      <Path d="M44 60l16-16M60 44v124M44 92l16-16M44 124l16-16" />
      <Path d="M120 44v26" />
    </G>
    <Rect x={112} y={70} width={16} height={10} rx={2} fill="#fff" fillOpacity={0.3} />
    {/* hammer */}
    <G transform="rotate(-38 100 128)">
      <Rect x={95} y={96} width={10} height={70} rx={5} fill="#7a3a06" />
      <Rect x={80} y={88} width={40} height={16} rx={4} fill="#1e2d4f" />
      <Rect x={80} y={88} width={12} height={16} rx={3} fill="#33456c" />
    </G>
    {/* spanner */}
    <G transform="rotate(38 100 128)">
      <Rect x={95} y={100} width={10} height={64} rx={5} fill="#d6dbe6" />
      <Path d="M88 92a14 14 0 1 0 24 0l-6 7h-12z" fill="#d6dbe6" />
    </G>
    {/* hard hat */}
    <Path d="M52 112c0-30 21-52 48-52s48 22 48 52z" fill="#ffc35a" />
    <Path d="M52 112c0-30 21-52 48-52 6 0 11 1 16 3-22 6-38 26-40 49z" fill="#fff" fillOpacity={0.35} />
    <Rect x={93} y={58} width={14} height={52} rx={7} fill="#ffd98f" />
    <Rect x={38} y={108} width={124} height={16} rx={8} fill="#1e2d4f" />
    <Rect x={38} y={108} width={124} height={6} rx={3} fill="#33456c" />
    {/* ₹ badge */}
    <Circle cx={152} cy={154} r={24} fill="#fff" />
    <Circle cx={152} cy={154} r={24} fill="none" stroke="#1e2d4f" strokeOpacity={0.12} strokeWidth={6} />
    <Text x={152} y={164} textAnchor="middle" fontSize={28} fontWeight="800" fill="#1e2d4f">
      ₹
    </Text>
  </Svg>
);

/** Home solutions: house with an orange roof and a spanner + tick badge. */
export const HomeGraphic = () => (
  <Svg viewBox="0 0 200 200" width="100%" height="100%">
    {/* ground + tree */}
    <Ellipse cx={100} cy={166} rx={74} ry={8} fill="#fff" fillOpacity={0.08} />
    <Circle cx={160} cy={118} r={16} fill="#34d399" fillOpacity={0.55} />
    <Rect x={157} y={126} width={6} height={40} rx={3} fill="#fff" fillOpacity={0.25} />
    {/* chimney */}
    <Rect x={122} y={52} width={14} height={30} rx={2} fill="#c2560a" />
    {/* house body */}
    <Rect x={52} y={94} width={96} height={72} rx={4} fill="#f4f6fb" />
    <Rect x={52} y={94} width={96} height={10} fill="#dfe4ee" />
    {/* roof */}
    <Path d="M38 102L100 48l62 54" fill="none" stroke="#f98207" strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
    <Path d="M100 48l62 54" fill="none" stroke="#ffbb4a" strokeWidth={5} strokeLinecap="round" strokeOpacity={0.7} />
    {/* door + windows */}
    <Rect x={88} y={124} width={24} height={42} rx={3} fill="#1e2d4f" />
    <Circle cx={106} cy={146} r={2} fill="#ffc35a" />
    <Rect x={62} y={114} width={18} height={18} rx={2} fill="#7dd3fc" />
    <Rect x={120} y={114} width={18} height={18} rx={2} fill="#7dd3fc" />
    <Path d="M71 114v18M62 123h18M129 114v18M120 123h18" stroke="#f4f6fb" strokeWidth={2} />
    {/* spanner + tick badge */}
    <Circle cx={56} cy={62} r={24} fill="#fff" />
    <G transform="rotate(45 56 62)">
      <Rect x={52} y={54} width={8} height={26} rx={4} fill="#1e2d4f" />
      <Path d="M47 50a10 10 0 1 0 18 0l-5 5h-8z" fill="#1e2d4f" />
    </G>
    <Circle cx={72} cy={80} r={10} fill="#10b981" stroke="#fff" strokeWidth={3} />
    <Path d="M67 80l3.5 3.5L77 77" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);
