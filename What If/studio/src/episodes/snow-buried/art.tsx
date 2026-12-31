import React from 'react';
import { clamp, lerp, rnd, FONT, LOOKS, Look } from '../../engine';

// Snow-buried episode art: palette, winter looks, and the bespoke props the story needs (SUV, plow, dog, bike, pines).
export const COL = {
  night0: '#060A18', night1: '#0E1B38', night2: '#1B2F57', dusk: '#3A3F78',
  ice: '#A9D6F2', ice2: '#6FA7D2', snow: '#ECF5FF', snow2: '#C7DDF2', snowShade: '#86A9CD',
  deep: '#10213D', deeper: '#091426', cavity: '#060D19',
  warm: '#FFB15A', amber: '#FF8A3D', gold: '#FFE27A', red: '#FF5A4A', cyan: '#7FD4FF',
  cream: '#F6EFE3', ink: '#121019', pine: '#0B202A', pine2: '#143743', pineLit: '#2A5A62',
  rock: '#10121F', rock2: '#1D2033', rock3: '#2C3049', steel: '#506784', metal: '#9DB4CC',
  car: '#A83E3C', carDark: '#7C2B2F', carLight: '#C9574D', glass: '#162942',
  orange: '#E86A2A', hi: '#D8F06A',
};

// ---- the family, built from the studio's one rig --------------------------------------------------------------
const baseSkin = { skin: '#E2A77C', skinShade: '#BD7F5A', hand: '#DBA073', face: '#1D1412', hair: '#261B17', line: '#120E14' };

/** Dad: forest-green storm parka, mustard drawstrings, dark hair, worn brown boots. */
export const DAD: Look = {
  ...baseSkin, jacket: '#365C4E', jacketShade: '#27463C', accent: '#E5A33F', limb: '#242D3D', shoe: '#6B442E', extra: 'hood',
};
/** Dad in the remembered green T-shirt and jeans. */
export const DAD_CASUAL: Look = {
  ...baseSkin, jacket: '#5D8464', jacketShade: '#486B50', accent: '#D9B36C', limb: '#3C5872', shoe: '#7A563C',
};
/** Leo: blue zip hoodie with red drawstrings, olive cargo trousers, blue-and-orange sneakers. */
export const LEO: Look = {
  skin: '#E4AB80', skinShade: '#BF815B', hand: '#DDA478', face: '#1D1412', hair: '#2A1D18', line: '#120E14',
  jacket: '#345A8E', jacketShade: '#274570', accent: '#CF4B45', limb: '#555142', shoe: '#3977B7', extra: 'hood',
};
export const LEO_CASUAL: Look = { ...LEO, extra: undefined };
/** Leo's birthday-morning pajamas. */
export const LEO_PJ: Look = {
  ...LEO, jacket: '#6F8CBC', jacketShade: '#566FA0', accent: '#FFE27A', limb: '#5B6F95', shoe: '#D9C9B8', extra: undefined,
};
/** Sarah: maroon cardigan, cream striped top, dark waves. */
export const SARAH: Look = {
  skin: '#E4AE86', skinShade: '#BF835E', hand: '#DDA57C', face: '#1D1412', hair: '#3A2822', line: '#120E14',
  jacket: '#7D3F47', jacketShade: '#63313A', accent: '#EAD9C2', limb: '#2F4668', shoe: '#E5D9C8', extra: 'bob',
};
/** Search-and-rescue handler: high-vis orange parka, reflective yellow trim. */
export const RESCUER: Look = {
  skin: '#C99169', skinShade: '#A97552', hand: '#C58B62', face: '#1D1412', hair: '#1F1918', line: '#100D14',
  jacket: '#D86625', jacketShade: '#AE4E1B', accent: '#FFE27A', limb: '#26324A', shoe: '#1B2130', extra: 'hood',
};

// ---- tiny utilities ------------------------------------------------------------------------------------------
export const mod = (a: number, n: number) => ((a % n) + n) % n;
export const px = (x: number, y: number) => `${x.toFixed(1)},${y.toFixed(1)}`;
export const poly = (pts: [number, number][]) => pts.map(([x, y]) => px(x, y)).join(' ');
export const blinkAt = (t: number, period = 92, off = 0) => (mod(t + off, period) < 3 ? 1 : 0);

// ---- shared snow / sky defs ----------------------------------------------------------------------------------
export const SnowDefs: React.FC = () => (
  <defs>
    <linearGradient id="sbSkyNight" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#050815" />
      <stop offset="42%" stopColor="#0E1B3B" />
      <stop offset="76%" stopColor="#243A66" />
      <stop offset="100%" stopColor="#50638F" />
    </linearGradient>
    <linearGradient id="sbSkyDawn" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#0B1735" />
      <stop offset="46%" stopColor="#283E6F" />
      <stop offset="76%" stopColor="#8C6380" />
      <stop offset="100%" stopColor="#F2A46E" />
    </linearGradient>
    <linearGradient id="sbSkyMorning" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#1E3D6B" />
      <stop offset="45%" stopColor="#4E7FAE" />
      <stop offset="78%" stopColor="#F1B487" />
      <stop offset="100%" stopColor="#FFE4B7" />
    </linearGradient>
    <linearGradient id="sbSkyNoon" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#2B5A90" />
      <stop offset="60%" stopColor="#6FA3CF" />
      <stop offset="100%" stopColor="#CFE7F7" />
    </linearGradient>
    <linearGradient id="sbSkyMemory" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#4A3E7A" />
      <stop offset="40%" stopColor="#B4667A" />
      <stop offset="76%" stopColor="#F0A167" />
      <stop offset="100%" stopColor="#FFE0A6" />
    </linearGradient>
    <linearGradient id="sbSnowGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#EEF7FF" />
      <stop offset="45%" stopColor="#C4DDF4" />
      <stop offset="100%" stopColor="#7C9EC7" />
    </linearGradient>
    <linearGradient id="sbSnowNight" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#547BA8" />
      <stop offset="45%" stopColor="#26446E" />
      <stop offset="100%" stopColor="#0D1F3B" />
    </linearGradient>
    <linearGradient id="sbUnder" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#243F66" />
      <stop offset="35%" stopColor="#152C4C" />
      <stop offset="100%" stopColor="#07111F" />
    </linearGradient>
    <linearGradient id="sbCavity" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#0B1526" />
      <stop offset="100%" stopColor="#040911" />
    </linearGradient>
    <linearGradient id="sbBeam" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#FFF3C8" stopOpacity="0.95" />
      <stop offset="55%" stopColor="#FFE6A8" stopOpacity="0.4" />
      <stop offset="100%" stopColor="#FFE6A8" stopOpacity="0.06" />
    </linearGradient>
    <linearGradient id="sbWarmBeam" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#FFD68A" stopOpacity="0.6" />
      <stop offset="100%" stopColor="#FFD68A" stopOpacity="0" />
    </linearGradient>
    <linearGradient id="sbCarHood" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#B94B47" />
      <stop offset="100%" stopColor="#75292E" />
    </linearGradient>
    <linearGradient id="sbRoomWarm" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#3A2B3D" />
      <stop offset="55%" stopColor="#4A3340" />
      <stop offset="100%" stopColor="#2B1E2C" />
    </linearGradient>
    <linearGradient id="sbMorningWin" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#52799F" />
      <stop offset="55%" stopColor="#E9BA98" />
      <stop offset="100%" stopColor="#FFE9CE" />
    </linearGradient>
    <linearGradient id="sbWet" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stopColor="#0E2F52" />
      <stop offset="100%" stopColor="#081B33" />
    </linearGradient>
    <radialGradient id="sbHeadlight" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stopColor="#FFF6D8" stopOpacity="0.95" />
      <stop offset="35%" stopColor="#FFD88A" stopOpacity="0.5" />
      <stop offset="100%" stopColor="#FFD88A" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="sbWarmGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stopColor="#FFD27D" stopOpacity="0.75" />
      <stop offset="45%" stopColor="#FF9E4A" stopOpacity="0.3" />
      <stop offset="100%" stopColor="#FF9E4A" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="sbCoolGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stopColor="#BFE9FF" stopOpacity="0.7" />
      <stop offset="45%" stopColor="#6FB8EC" stopOpacity="0.25" />
      <stop offset="100%" stopColor="#6FB8EC" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="sbSunGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stopColor="#FFF8DC" stopOpacity="1" />
      <stop offset="24%" stopColor="#FFE3A0" stopOpacity="0.8" />
      <stop offset="60%" stopColor="#FFB15A" stopOpacity="0.22" />
      <stop offset="100%" stopColor="#FFB15A" stopOpacity="0" />
    </radialGradient>
    <linearGradient id="sbHoleSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#3D79BE" />
      <stop offset="68%" stopColor="#8CC3EA" />
      <stop offset="100%" stopColor="#E8F6FF" />
    </linearGradient>
    <radialGradient id="sbHoleLight" cx="50%" cy="30%" r="70%">
      <stop offset="0%" stopColor="#E8F7FF" stopOpacity="0.55" />
      <stop offset="50%" stopColor="#8CC9F2" stopOpacity="0.16" />
      <stop offset="100%" stopColor="#081426" stopOpacity="0" />
    </radialGradient>
    <linearGradient id="sbGold" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#FFE9A8" />
      <stop offset="100%" stopColor="#FF9C42" />
    </linearGradient>
    <filter id="sbBlur2" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="2" /></filter>
    <filter id="sbBlur4" x="-15%" y="-15%" width="130%" height="130%"><feGaussianBlur stdDeviation="4" /></filter>
    <filter id="sbBlur8" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="8" /></filter>
    <filter id="sbBlur14" x="-25%" y="-25%" width="150%" height="150%"><feGaussianBlur stdDeviation="14" /></filter>
    <filter id="sbBlur24" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="24" /></filter>
  </defs>
);

// ---- snow -----------------------------------------------------------------------------------------------------
export const Snowfall: React.FC<{
  t: number; n?: number; x0?: number; y0?: number; w?: number; h?: number; wind?: number; o?: number; seed?: number; size?: number; streak?: boolean;
}> = ({ t, n = 90, x0 = 0, y0 = 0, w = 1920, h = 1080, wind = 1, o = 0.8, seed = 1, size = 1, streak = false }) => {
  const out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const sp = 1.6 + rnd(seed + 3, i) * 3.4;
    const r = (1.2 + rnd(seed + 5, i) * 2.6) * size;
    const yy = mod(rnd(seed + 7, i) * h + t * sp * (0.8 + wind * 0.5), h + 30);
    const xx = mod(rnd(seed + 11, i) * w + t * wind * (1.3 + rnd(seed + 13, i) * 2.2) - yy * (0.18 + 0.2 * wind) + 400, w + 60) - 30;
    const op = (0.32 + rnd(seed + 17, i) * 0.6) * o;
    out.push(streak
      ? <line key={i} x1={x0 + xx} y1={y0 + yy} x2={x0 + xx - (9 + wind * 12) * size} y2={y0 + yy + (4 + rnd(seed + 19, i) * 5) * size} stroke="#FFFFFF" strokeWidth={r * 0.8} strokeLinecap="round" opacity={op} />
      : <circle key={i} cx={x0 + xx} cy={y0 + yy} r={r} fill="#F4FAFF" opacity={op} />);
  }
  return <g>{out}</g>;
};

// ---- pines ----------------------------------------------------------------------------------------------------
export const Pine: React.FC<{ x: number; y: number; s?: number; snow?: number; seed?: number; lit?: string; dark?: boolean; flip?: boolean }> = ({
  x, y, s = 1, snow = 0.7, seed = 1, lit, dark = false,
}) => {
  const c1 = dark ? '#07151E' : COL.pine;
  const c2 = dark ? '#0A1C27' : COL.pine2;
  const c3 = lit ?? '#1D4550';
  const layers = [
    { w: 112, y0: -74, y1: -18 },
    { w: 88, y0: -152, y1: -84 },
    { w: 62, y0: -222, y1: -150 },
    { w: 38, y0: -286, y1: -212 },
  ];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-9} y={-70} width={18} height={74} rx={4} fill="#241C22" />
      {layers.map((l, i) => (
        <g key={i}>
          <path d={`M 0 ${l.y0} L ${-l.w} ${l.y1 + 22} Q 0 ${l.y1 + 6} ${l.w} ${l.y1 + 22} Z`} fill={i % 2 ? c2 : c1} />
          <path d={`M 0 ${l.y0} L ${l.w * 0.42} ${l.y0 + 28} L 0 ${l.y1 + 22} L ${-l.w * 0.1} ${l.y0 + 34} Z`} fill={c3} opacity={0.55} />
          {snow > 0.03 ? (
            <path d={`M ${-l.w * 0.82} ${l.y1 + 14} Q ${-l.w * 0.35} ${l.y1 - 4} 0 ${l.y1 - 10 + (rnd(seed, i) * 8)} Q ${l.w * 0.42} ${l.y1 - 2} ${l.w * 0.82} ${l.y1 + 14} Q ${l.w * 0.3} ${l.y1 + 13} 0 ${l.y1 + 21} Q ${-l.w * 0.3} ${l.y1 + 11} ${-l.w * 0.82} ${l.y1 + 14} Z`} fill="#EAF4FF" opacity={snow * (0.8 + rnd(seed + 9, i) * 0.2)} />
          ) : null}
        </g>
      ))}
    </g>
  );
};

export const PineRow: React.FC<{ y: number; from?: number; to?: number; n?: number; s?: number; seed?: number; snow?: number; dark?: boolean; lit?: string }> = ({
  y, from = 0, to = 1920, n = 10, s = 1, seed = 2, snow = 0.6, dark = false, lit,
}) => {
  const items: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const x = from + ((i + rnd(seed, i) * 0.7) / n) * (to - from);
    const sc = s * (0.72 + rnd(seed + 4, i) * 0.55);
    items.push(<Pine key={i} x={x} y={y + rnd(seed + 8, i) * 16} s={sc} snow={snow} seed={seed + i} dark={dark} lit={lit} />);
  }
  return <g>{items}</g>;
};

// ---- the SUV (side view, front points +x) ---------------------------------------------------------------------
export const Car: React.FC<{
  x: number; y: number; s?: number; rot?: number; flip?: boolean; lights?: number; damage?: number; snow?: number; buried?: number; spin?: number; brake?: number; hazard?: number; t?: number;
}> = ({ x, y, s = 1, rot = 0, flip = false, lights = 0, damage = 0, snow = 0, buried = 0, spin = 0, brake = 0, hazard = 0, t = 0 }) => {
  const body = COL.car;
  const dark = COL.carDark;
  const light = COL.carLight;
  const wheel = (wx: number) => (
    <g transform={`translate(${wx} 48)`}>
      <circle r={39} fill="#0B0D14" />
      <circle r={31} fill="#1A1E2A" />
      <circle r={21} fill="#56657B" />
      <circle r={9} fill="#222836" />
      <g transform={`rotate(${spin})`}>
        {[0, 72, 144, 216, 288].map((a) => <line key={a} x1={0} y1={0} x2={0} y2={-20} stroke="#222836" strokeWidth={5} strokeLinecap="round" transform={`rotate(${a})`} />)}
      </g>
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -s : s} ${s})`}>
      {/* ground contact shadow */}
      <ellipse cx={0} cy={88} rx={178} ry={15} fill="#000" opacity={0.35} />
      {lights > 0 ? (
        <g>
          <ellipse cx={270} cy={12} rx={180} ry={100} fill="url(#sbHeadlight)" opacity={lights} />
          <path d="M 166 -10 L 470 -118 L 480 118 L 166 28 Z" fill="#FFE6A8" opacity={0.14 * lights} />
        </g>
      ) : null}
      {/* roof rails + snow cap */}
      <path d="M -48 -92 Q 10 -104 78 -92" stroke="#2B2F3C" strokeWidth={6} fill="none" strokeLinecap="round" />
      <path d="M -162 20 L -154 -26 Q -130 -50 -76 -52 L -38 -88 Q 6 -102 58 -94 L 108 -58 Q 150 -48 164 -16 L 172 14 Q 172 40 148 44 L -150 44 Q -170 38 -162 20 Z" fill={body} stroke="#160C12" strokeWidth={5} strokeLinejoin="round" />
      {/* shaded lower body and lit shoulder */}
      <path d="M -160 22 Q 0 34 166 14 L 170 24 Q 170 42 148 45 L -148 45 Q -164 40 -160 22 Z" fill={dark} />
      <path d="M -70 -44 Q 0 -58 100 -48 L 120 -26 Q 20 -32 -140 -20 L -144 -28 Z" fill={light} opacity={0.55} />
      {/* windows */}
      <path d="M 8 -82 L 56 -86 Q 82 -76 96 -56 L 24 -56 Z" fill={COL.glass} stroke="#160C12" strokeWidth={4} />
      <path d="M -8 -80 L -38 -78 L -64 -56 L -18 -56 Z" fill={COL.glass} stroke="#160C12" strokeWidth={4} />
      <path d="M -10 -80 L -16 -56 M -76 -52 L -78 38 M 40 -54 L 40 36" stroke="#2A1116" strokeWidth={4} opacity={0.8} fill="none" />
      <path d="M 4 -78 Q 46 -84 72 -60" stroke="#8FB6D9" strokeWidth={4} opacity={0.35} fill="none" strokeLinecap="round" />
      <path d="M -34 -74 L -54 -60" stroke="#8FB6D9" strokeWidth={4} opacity={0.3} strokeLinecap="round" />
      {/* handles, mirror, trim */}
      <rect x={-56} y={-26} width={24} height={7} rx={3.5} fill="#E0B07A" opacity={0.8} />
      <rect x={20} y={-28} width={24} height={7} rx={3.5} fill="#E0B07A" opacity={0.8} />
      <path d="M 130 -30 L 148 -24 L 146 -14 L 128 -18 Z" fill={body} stroke="#160C12" strokeWidth={4} />
      <rect x={-172} y={22} width={18} height={16} rx={5} fill="#2B2F3A" />
      <rect x={154} y={22} width={20} height={15} rx={5} fill="#2B2F3A" />
      {/* lights */}
      <ellipse cx={166} cy={2} rx={15} ry={9} fill={lights > 0 ? '#FFF3C4' : '#C9B07A'} stroke="#2A1116" strokeWidth={4} />
      {lights > 0 ? <ellipse cx={166} cy={2} rx={30} ry={22} fill="#FFE6A8" opacity={0.35 * lights} /> : null}
      <ellipse cx={-166} cy={0} rx={10} ry={11} fill={brake > 0 ? '#FF3A30' : '#7C1F24'} stroke="#2A1116" strokeWidth={4} />
      {brake > 0 ? <ellipse cx={-190} cy={0} rx={48} ry={34} fill="#FF4438" opacity={0.4 * brake} /> : null}
      {(hazard > 0 ? mod(t, 16) < 8 : false) ? (
        <g>
          <ellipse cx={166} cy={0} rx={30} ry={24} fill="#FFA53A" opacity={0.8} />
          <ellipse cx={-166} cy={0} rx={30} ry={24} fill="#FFA53A" opacity={0.8} />
        </g>
      ) : null}
      {/* wheels */}
      {wheel(-98)}
      {wheel(102)}
      {/* damage: crumpled hood and cracked lamp */}
      {damage > 0 ? (
        <g>
          <path d="M 112 -48 L 146 -30 L 128 -12 L 160 0 L 124 16 L 156 28 L 108 34 L 92 -8 Z" fill="#2A1116" opacity={0.7 * damage} />
          <path d="M 138 -36 L 150 -20 L 136 -12 L 150 4 M 126 20 L 144 24" stroke="#F4D6BC" strokeWidth={3} opacity={0.7 * damage} fill="none" />
          <path d="M 158 0 L 172 5 L 162 11 Z" fill="#0F1520" opacity={damage} />
        </g>
      ) : null}
      {/* roof snow */}
      {snow > 0 ? (
        <path d="M -64 -92 Q 4 -112 72 -94 Q 44 -104 8 -103 Q -28 -104 -64 -92 Z" fill="#EAF4FF" opacity={0.95 * snow} />
      ) : null}
      {snow > 0.4 ? (
        <path d="M 4 -88 L 58 -92 Q 86 -80 98 -60 L 30 -60 Q 14 -66 4 -88 Z" fill="#CFE4F6" opacity={0.45 * snow} />
      ) : null}
      {/* packed snow against the lower body */}
      {buried > 0 ? (
        <path d="M -190 92 Q -170 44 -120 36 Q -70 20 -20 38 Q 30 18 88 34 Q 144 28 190 66 L 196 98 Z" fill="url(#sbSnowGrad)" opacity={buried} />
      ) : null}
    </g>
  );
};

// ---- state snowplow (front +x by default, flip to face left) -------------------------------------------------
export const Plow: React.FC<{ x: number; y: number; s?: number; flip?: boolean; t: number; spray?: number; lights?: number }> = ({ x, y, s = 1, flip = false, t, spray = 1, lights = 1 }) => {
  const beacon = mod(t, 16) < 8;
  const beacon2 = mod(t + 8, 16) < 8;
  const wheel = (wx: number) => (
    <g transform={`translate(${wx} 58)`}>
      <circle r={47} fill="#080B12" />
      <circle r={35} fill="#202838" />
      <circle r={17} fill="#66788F" />
      {[0, 60, 120, 180, 240, 300].map((a) => <line key={a} x1={0} y1={0} x2={0} y2={-34} stroke="#3A465C" strokeWidth={6} transform={`rotate(${a + t * 12})`} />)}
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={0} cy={112} rx={260} ry={20} fill="#000" opacity={0.38} />
      {/* amber glow on the snow */}
      {lights > 0 ? <ellipse cx={0} cy={100} rx={300} ry={60} fill="#FFC13B" opacity={0.22} /> : null}
      {/* dump body */}
      <path d="M -230 -106 L 68 -106 L 80 -28 L -238 -24 Z" fill="#E9B03A" stroke="#1A1410" strokeWidth={6} strokeLinejoin="round" />
      <path d="M -230 -106 L 68 -106 L 72 -84 L -234 -84 Z" fill="#F7CE63" opacity={0.6} />
      <path d="M -238 -38 L 82 -42 L 82 -20 L -238 -16 Z" fill="#7B4C18" />
      <path d="M -190 -96 L -190 -34 M -130 -96 L -130 -34 M -70 -96 L -70 -34 M -10 -96 L -10 -34" stroke="#B98226" strokeWidth={6} />
      {/* salt/sand spreader pile */}
      <path d="M -206 -106 Q -180 -140 -140 -112 Q -110 -150 -68 -108 Z" fill="#D8E6F5" opacity={0.85} />
      {/* cab */}
      <path d="M 82 -120 L 198 -120 Q 226 -118 242 -80 L 256 -36 L 84 -34 Z" fill="#D96524" stroke="#1A1410" strokeWidth={6} strokeLinejoin="round" />
      <path d="M 112 -110 L 196 -110 Q 216 -104 228 -76 L 112 -78 Z" fill="#1B314E" stroke="#1A1410" strokeWidth={5} />
      <path d="M 122 -106 Q 168 -110 196 -104 L 210 -84 L 124 -84 Z" fill="#6D9BC4" opacity={0.35} />
      <rect x={184} y={-72} width={58} height={20} rx={5} fill="#2A2E3A" />
      <path d="M 92 -34 L 92 -6 M 186 -34 L 186 -8" stroke="#1A1410" strokeWidth={5} />
      {/* light bar */}
      <rect x={112} y={-138} width={116} height={14} rx={6} fill="#222836" />
      <circle cx={148} cy={-142} r={11} fill={beacon ? '#FFD23A' : '#8A5A1A'} opacity={beacon ? 1 : 0.75} />
      <circle cx={192} cy={-142} r={11} fill={beacon2 ? '#FFD23A' : '#8A5A1A'} opacity={beacon2 ? 1 : 0.75} />
      {beacon ? <circle cx={148} cy={-142} r={62} fill="#FFD23A" opacity={0.36} filter="url(#sbBlur8)" /> : null}
      {beacon2 ? <circle cx={192} cy={-142} r={62} fill="#FFD23A" opacity={0.36} filter="url(#sbBlur8)" /> : null}
      {beacon ? <ellipse cx={148} cy={-142} rx={14} ry={12} fill="#FFF4B0" /> : null}
      {beacon2 ? <ellipse cx={192} cy={-142} rx={14} ry={12} fill="#FFF4B0" /> : null}
      {/* plow blade, angled forward */}
      <path d="M 228 44 Q 236 -36 286 -108 L 322 -100 Q 274 -28 268 40 Q 262 98 296 118 L 248 108 Q 224 92 228 44 Z" fill="#E7A62F" stroke="#1A1410" strokeWidth={6} strokeLinejoin="round" />
      <path d="M 250 62 Q 256 -22 296 -88" stroke="#FFD77A" strokeWidth={6} fill="none" opacity={0.6} />
      <path d="M 246 96 L 288 112" stroke="#2A2018" strokeWidth={14} strokeLinecap="round" />
      {/* wheels */}
      {wheel(-168)}
      {wheel(-98)}
      {wheel(158)}
      {/* spray off the blade */}
      {spray > 0 ? (
        <g opacity={spray}>
          <path d="M 270 98 Q 330 40 450 70 Q 380 96 330 122 Q 300 132 270 98 Z" fill="#EAF5FF" opacity={0.72} filter="url(#sbBlur2)" />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => {
            const ph = mod(t * (4 + i * 0.4) + i * 17, 44) / 44;
            return <circle key={i} cx={286 + ph * 180 + i * 6} cy={102 - Math.sin(ph * Math.PI) * (42 + i * 4) + i * 7} r={6 - ph * 3.5} fill="#F4FAFF" opacity={0.75 * (1 - ph)} />;
          })}
        </g>
      ) : null}
      {/* headlights */}
      <circle cx={252} cy={-56} r={8} fill="#FFF1BF" />
      <path d="M 256 -56 L 400 -110 L 410 14 Z" fill="#FFE6A8" opacity={0.13} />
    </g>
  );
};

// ---- search-and-rescue dog ------------------------------------------------------------------------------------
export const Dog: React.FC<{ x: number; y: number; s?: number; flip?: boolean; t: number; mood?: 'sniff' | 'bark' | 'pull' | 'walk'; alert?: number }> = ({
  x, y, s = 1, flip = false, t, mood = 'walk', alert = 0,
}) => {
  const bob = mood === 'walk' || mood === 'pull' ? Math.sin(t * 0.55) * 3 : 0;
  const bark = mood === 'bark' ? clamp(Math.sin(t * 0.95) * 0.5 + 0.5) : 0;
  const sniff = mood === 'sniff' ? Math.sin(t * 0.36) * 4 : 0;
  const headDy = mood === 'sniff' ? 14 + sniff : mood === 'bark' ? -10 - bark * 6 : 0;
  const tail = Math.sin(t * 0.5) * 16 + (mood === 'bark' ? 14 : 0);
  const legSwing = mood === 'walk' || mood === 'pull' ? Math.sin(t * 0.55) * 13 : 0;
  const fur = '#8C613C';
  const furDark = '#2A1D18';
  const tan = '#C8945C';
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={0} cy={8} rx={95} ry={13} fill="#000" opacity={0.28} />
      {/* tail */}
      <path d={`M -84 -70 Q -126 ${-92 - tail} -138 ${-126 - tail * 1.2}`} stroke={furDark} strokeWidth={16} fill="none" strokeLinecap="round" />
      {/* rear legs */}
      <path d={`M -58 -40 Q ${-66 + legSwing} -10 ${-66 + legSwing * 1.4} 0`} stroke={furDark} strokeWidth={16} fill="none" strokeLinecap="round" />
      <path d={`M -36 -40 Q ${-30 - legSwing} -10 ${-26 - legSwing * 1.3} 0`} stroke={fur} strokeWidth={15} fill="none" strokeLinecap="round" />
      {/* body */}
      <path d="M -90 -68 Q -84 -108 -34 -108 L 44 -104 Q 78 -100 86 -70 Q 88 -38 48 -32 L -56 -32 Q -94 -38 -90 -68 Z" fill={fur} stroke="#1A110D" strokeWidth={5} />
      <path d="M -80 -72 Q -20 -88 52 -82 Q 78 -76 82 -64 Q 24 -72 -40 -64 Q -68 -62 -80 -72 Z" fill={tan} opacity={0.55} />
      {/* saddle / SAR harness */}
      <path d="M -34 -108 L 26 -106 L 30 -44 L -38 -42 Z" fill={COL.orange} stroke="#1A110D" strokeWidth={5} />
      <path d="M -32 -74 L 28 -72" stroke="#FFE27A" strokeWidth={7} />
      <path d="M -14 -108 L -12 -44" stroke="#FFE27A" strokeWidth={4} opacity={0.8} />
      {/* radio pouch on back */}
      <rect x={-4} y={-124} width={26} height={24} rx={5} fill="#26324A" stroke="#0F1522" strokeWidth={4} />
      <path d="M 20 -120 L 34 -144" stroke="#0F1522" strokeWidth={4} strokeLinecap="round" />
      {/* front legs */}
      <path d={`M 42 -40 Q ${48 - legSwing} -10 ${52 - legSwing * 1.4} 0`} stroke={fur} strokeWidth={16} fill="none" strokeLinecap="round" />
      <path d={`M 66 -40 Q ${74 + legSwing} -10 ${78 + legSwing * 1.4} 0`} stroke={furDark} strokeWidth={15} fill="none" strokeLinecap="round" />
      {/* neck + head */}
      <g transform={`translate(0 ${headDy})`}>
        <path d="M 52 -106 Q 76 -128 94 -140 L 114 -112 Q 92 -88 80 -74 Z" fill={fur} stroke="#1A110D" strokeWidth={5} />
        {/* ears */}
        <path d="M 82 -162 L 72 -206 Q 94 -192 106 -166 Z" fill={furDark} stroke="#1A110D" strokeWidth={5} strokeLinejoin="round" />
        <path d="M 114 -164 L 132 -202 Q 144 -180 136 -154 Z" fill={furDark} stroke="#1A110D" strokeWidth={5} strokeLinejoin="round" />
        {/* head */}
        <path d="M 78 -152 Q 104 -178 140 -164 Q 164 -152 178 -130 L 166 -106 Q 134 -94 104 -106 Q 80 -118 78 -152 Z" fill={fur} stroke="#1A110D" strokeWidth={5} />
        <path d="M 142 -130 Q 170 -136 192 -122 Q 196 -110 176 -102 L 142 -104 Z" fill={tan} stroke="#1A110D" strokeWidth={5} />
        <ellipse cx={192} cy={-120} rx={10} ry={8} fill="#16100D" />
        {/* mouth */}
        {mood === 'bark' ? (
          <g>
            <path d="M 154 -108 Q 168 -94 184 -104 Q 168 -88 150 -98 Z" fill="#40161A" stroke="#1A110D" strokeWidth={4} />
            <path d="M 164 -98 Q 172 -84 180 -98" fill="#E56A6A" />
          </g>
        ) : <path d="M 154 -106 Q 170 -104 184 -112" stroke="#1A110D" strokeWidth={4} fill="none" strokeLinecap="round" />}
        {/* eye */}
        <circle cx={132} cy={-142} r={6} fill="#120C09" />
        <circle cx={134} cy={-144} r={2} fill="#FFF" opacity={0.8} />
        <path d="M 120 -154 Q 132 -160 142 -152" stroke="#1A110D" strokeWidth={4} fill="none" strokeLinecap="round" />
        {/* collar */}
        <path d="M 92 -116 Q 104 -96 120 -108" stroke="#26324A" strokeWidth={10} fill="none" strokeLinecap="round" />
        {alert > 0 ? <path d="M 168 -180 l 8 -22 M 190 -160 l 20 -14 M 194 -138 l 24 2" stroke="#FFE27A" strokeWidth={5} opacity={alert} strokeLinecap="round" /> : null}
      </g>
    </g>
  );
};

// ---- bicycle --------------------------------------------------------------------------------------------------
export const Bike: React.FC<{ x: number; y: number; s?: number; wheelRot?: number; flip?: boolean; training?: boolean }> = ({ x, y, s = 1, wheelRot = 0, flip = false, training = false }) => {
  const wheel = (wx: number) => (
    <g transform={`translate(${wx} 0)`}>
      <circle r={54} fill="none" stroke="#171B26" strokeWidth={9} />
      <circle r={45} fill="none" stroke="#9EB4CC" strokeWidth={4} />
      <g transform={`rotate(${wheelRot})`}>
        {[0, 30, 60, 90, 120, 150].map((a) => <line key={a} x1={-44} y1={0} x2={44} y2={0} stroke="#C7D6E6" strokeWidth={2.5} transform={`rotate(${a})`} />)}
      </g>
      <circle r={8} fill="#FFB15A" />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      {wheel(-74)}
      {wheel(82)}
      {/* frame */}
      <g stroke="#2B7C8A" strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M -74 0 L -24 -92 L 44 -92 L 82 0" />
        <path d="M -24 -92 L 8 -10 L 44 -92" />
        <path d="M 8 -10 L -74 0" />
        <path d="M 44 -92 L 58 -128 L 92 -128" />
      </g>
      <path d="M 52 -132 L 98 -132" stroke="#1A1410" strokeWidth={10} strokeLinecap="round" />
      <path d="M -24 -92 L -32 -112" stroke="#1A1410" strokeWidth={8} strokeLinecap="round" />
      <path d="M -54 -114 Q -32 -106 -10 -114" stroke="#20151A" strokeWidth={13} fill="none" strokeLinecap="round" />
      <circle cx={8} cy={-10} r={15} fill="none" stroke="#6C7F96" strokeWidth={5} />
      {training ? (
        <g>
          <path d="M -74 8 L -96 48 M 82 8 L 104 48" stroke="#B7C9DC" strokeWidth={5} strokeLinecap="round" />
          <circle cx={-100} cy={52} r={14} fill="#26324A" stroke="#11151F" strokeWidth={5} />
          <circle cx={108} cy={52} r={14} fill="#26324A" stroke="#11151F" strokeWidth={5} />
        </g>
      ) : null}
    </g>
  );
};

// ---- wrapped gift + train --------------------------------------------------------------------------------------
export const WrappedGift: React.FC<{ x: number; y: number; s?: number; rot?: number; label?: boolean }> = ({ x, y, s = 1, rot = 0, label = true }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <ellipse cx={0} cy={78} rx={118} ry={20} fill="#000" opacity={0.35} />
    <rect x={-92} y={-62} width={184} height={136} rx={8} fill="#2F66A4" stroke="#0E1626" strokeWidth={5} />
    <rect x={-92} y={-62} width={184} height={136} rx={8} fill="none" stroke="#FFD27D" strokeWidth={3} strokeDasharray="2 22" opacity={0.8} />
    {/* wrapping paper trains */}
    {[-52, 14, 62].map((tx, i) => (
      <g key={i} transform={`translate(${tx} ${-24 + i * 28})`} opacity={0.85}>
        <path d="M -3 10 L 31 0 L 39 22 L 5 32 Z" fill="#F0B45E" />
        <path d="M 24 4 L 34 -5 L 40 12 L 30 20 Z" fill="#FFE27A" />
        <circle cx={8} cy={27} r={4} fill="#16243A" />
        <circle cx={24} cy={22} r={4} fill="#16243A" />
      </g>
    ))}
    {/* lid */}
    <path d="M -104 -64 L 104 -64 L 88 -106 L -92 -106 Z" fill="#3B79BC" stroke="#0E1626" strokeWidth={5} strokeLinejoin="round" />
    <path d="M -104 -64 L 0 -58 L 0 74 L -92 74 Z" fill="#000" opacity={0.18} />
    {/* ribbon */}
    <path d="M -14 -104 L 2 74 L 24 74 L 4 -104 Z" fill="#E9B84E" />
    <path d="M -104 -22 Q 0 -8 104 -22 L 104 -2 Q 0 14 -104 -2 Z" fill="#E9B84E" opacity={0.95} />
    {/* bow */}
    <path d="M 6 -104 Q -44 -160 -66 -128 Q -56 -100 6 -104 Z" fill="#FFD86B" stroke="#7A4B12" strokeWidth={4} />
    <path d="M 6 -104 Q 54 -160 76 -128 Q 66 -100 6 -104 Z" fill="#FFD86B" stroke="#7A4B12" strokeWidth={4} />
    <circle cx={6} cy={-104} r={12} fill="#FFE59A" stroke="#7A4B12" strokeWidth={4} />
    {label ? (
      <g transform="translate(42 36) rotate(8)">
        <rect x={-40} y={-22} width={80} height={44} rx={5} fill="#F6EFE3" stroke="#3A2A25" strokeWidth={3} />
        <text x={0} y={0} textAnchor="middle" fontFamily={FONT.hand} fontWeight={700} fontSize={20} fill="#2B2230">LEO</text>
        <text x={0} y={17} textAnchor="middle" fontFamily={FONT.hand} fontWeight={700} fontSize={16} fill="#B24A39">turning 7!</text>
      </g>
    ) : null}
  </g>
);

export const ToyTrain: React.FC<{ x: number; y: number; s?: number; rot?: number; color?: string; smoke?: number; t?: number }> = ({ x, y, s = 1, rot = 0, color = '#F0B45E', smoke = 0, t = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <ellipse cx={0} cy={24} rx={58} ry={9} fill="#000" opacity={0.25} />
    <path d="M -48 12 L -48 -28 L 4 -28 L 10 -52 L 40 -52 L 48 -28 L 54 4 L 44 16 L -44 16 Z" fill={color} stroke="#1A1410" strokeWidth={5} strokeLinejoin="round" />
    <rect x={14} y={-48} width={16} height={26} rx={4} fill="#26324A" />
    <rect x={-38} y={-22} width={22} height={20} rx={4} fill="#1B314E" />
    <path d="M -48 4 L 54 0" stroke="#7A4B12" strokeWidth={5} />
    {[-26, -2, 28].map((cx) => (
      <g key={cx} transform={`translate(${cx} 20)`}>
        <circle r={14} fill="#B7352F" stroke="#1A1410" strokeWidth={4} />
        <circle r={5} fill="#FFD27D" />
        <line x1={-13} y1={0} x2={13} y2={0} stroke="#FFD27D" strokeWidth={4} transform={`rotate(${t * 18})`} />
      </g>
    ))}
    {smoke > 0 ? [0, 1, 2].map((i) => {
      const ph = mod(t * 0.8 + i * 12, 36) / 36;
      return <circle key={i} cx={12 + Math.sin(ph * 5 + i) * 10 + ph * 18} cy={-64 - ph * 60} r={7 + ph * 12} fill="#F6EFE3" opacity={(1 - ph) * 0.6 * smoke} />;
    }) : null}
  </g>
);

// ---- title and readouts ---------------------------------------------------------------------------------------
export const SnowTitle: React.FC<{ t: number; len: number; stage?: 1 | 2; hold?: boolean }> = ({ t, len, stage = 2, hold = false }) => {
  // TV-style episode title, drawn in screen space: stage 1 teases the question, stage 2 locks the full stacked title.
  const a = clamp(t / 9);
  const out = hold ? 1 : clamp((len - t) / 12);
  const o = a * out;
  if (o <= 0.005) return null;
  const rise = (1 - a) * 34;
  const bar = clamp((t - 5) / 16);
  const shimmer = 0.86 + 0.14 * Math.sin(t * 0.21);
  const titleFont = { fontFamily: FONT.title, fontWeight: 800 } as const;
  if (stage === 1) {
    return (
      <g opacity={o} transform={`translate(0 ${rise})`}>
        <ellipse cx={960} cy={530} rx={760} ry={190} fill="#050915" opacity={0.4} filter="url(#sbBlur24)" />
        <text x={962} y={566} textAnchor="middle" {...titleFont} fontSize={118} textLength={1280} lengthAdjust="spacing" fill="#02050C" opacity={0.6}>WHAT IF YOU WERE</text>
        <text x={960} y={560} textAnchor="middle" {...titleFont} fontSize={118} textLength={1280} lengthAdjust="spacing" fill={COL.cream}>WHAT IF YOU WERE</text>
        <rect x={960 - 430 * bar} y={590} width={860 * bar} height={9} rx={4.5} fill={COL.amber} />
        <text x={960} y={654} textAnchor="middle" fontFamily={FONT.ui} fontSize={30} letterSpacing={5} fill={COL.cream} opacity={0.8}>A WHAT IF STORY</text>
      </g>
    );
  }
  return (
    <g opacity={o} transform={`translate(0 ${rise})`}>
      <ellipse cx={960} cy={500} rx={900} ry={260} fill="#040812" opacity={0.52} filter="url(#sbBlur24)" />
      <text x={960} y={346} textAnchor="middle" {...titleFont} fontSize={50} letterSpacing={16} fill={COL.cream} opacity={0.9}>WHAT IF YOU WERE</text>
      <text x={966} y={534} textAnchor="middle" {...titleFont} fontSize={196} textLength={1530} lengthAdjust="spacingAndGlyphs" fill="#02050C" opacity={0.55}>BURIED IN SNOW</text>
      <text x={960} y={528} textAnchor="middle" {...titleFont} fontSize={196} textLength={1530} lengthAdjust="spacingAndGlyphs" fill={COL.cream}>BURIED IN SNOW</text>
      <text x={966} y={704} textAnchor="middle" {...titleFont} fontSize={154} textLength={1500} lengthAdjust="spacingAndGlyphs" fill="#02050C" opacity={0.55}>WITH NO WAY OUT?</text>
      <text x={960} y={698} textAnchor="middle" {...titleFont} fontSize={154} textLength={1500} lengthAdjust="spacingAndGlyphs" fill="url(#sbGold)" opacity={shimmer}>WITH NO WAY OUT?</text>
      <rect x={960 - 390 * bar} y={734} width={780 * bar} height={10} rx={5} fill={COL.amber} />
    </g>
  );
};

export const Chip: React.FC<{ x?: number; y?: number; text: string; color?: string; o?: number; anchor?: 'start' | 'end' | 'middle'; size?: number; blink?: boolean }> = ({
  x = 58, y = 54, text, color = COL.warm, o = 0.95, anchor = 'start', size = 26, blink = false,
}) => {
  const w = text.length * size * 0.62 + 58;
  const bx = anchor === 'start' ? x : anchor === 'end' ? x - w : x - w / 2;
  const dotO = blink ? (mod(Math.floor(Date.now() / 300), 2) ? 1 : 0.4) : 1;
  return (
    <g opacity={o}>
      <rect x={bx} y={y} width={w} height={size + 28} rx={(size + 28) / 2} fill="#070B16" opacity={0.72} stroke="#F6EFE3" strokeOpacity={0.16} strokeWidth={2} />
      <circle cx={bx + 25} cy={y + (size + 28) / 2} r={7} fill={color} opacity={dotO} />
      <text x={bx + 44} y={y + (size + 28) / 2 + size * 0.35} fontFamily={FONT.ui} fontSize={size} fill={COL.cream} letterSpacing={1.5}>{text}</text>
    </g>
  );
};

// hand-drawn tear / frost helpers used by the close-ups
export const TearStreak: React.FC<{ x: number; y: number; t: number; len?: number; o?: number }> = ({ x, y, t, len = 74, o = 0.9 }) => {
  const p = clamp(t / 50);
  return (
    <g opacity={o}>
      <path d={`M ${x} ${y} Q ${x - 5} ${y + len * 0.45} ${x + 2} ${y + len * Math.min(1, p * 1.4)}`} stroke="#BFE9FF" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.38} />
      <ellipse cx={x + 2} cy={y + len * Math.min(1, p * 1.4) + 8} rx={8} ry={12} fill="#D6F2FF" opacity={0.8} />
      <circle cx={x} cy={y + len * p * 0.45 + 2} r={4} fill="#FFFFFF" opacity={0.7} />
    </g>
  );
};

export const BreathPuff: React.FC<{ x: number; y: number; t: number; color?: string; o?: number; scale?: number }> = ({ x, y, t, color = '#DCEBFA', o = 0.4, scale = 1 }) => {
  const out: React.ReactNode[] = [];
  for (let i = 0; i < 4; i++) {
    const ph = mod(t * 0.035 + i * 0.25, 1);
    out.push(<circle key={i} cx={x + ph * 95 * scale + Math.sin(ph * 7 + i) * 12} cy={y - ph * 54 * scale + i * 5} r={(14 + ph * 40) * scale} fill={color} opacity={(1 - ph) * o * (0.55 + i * 0.1)} filter="url(#sbBlur4)" />);
  }
  return <g>{out}</g>;
};

export const SnowChunks: React.FC<{ t: number; x: number; y: number; w?: number; n?: number; seed?: number; o?: number; fall?: number }> = ({ t, x, y, w = 400, n = 18, seed = 3, o = 0.9, fall = 0 }) => {
  const out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const ph = mod(t * (0.025 + rnd(seed, i) * 0.03) + rnd(seed + 1, i), 1);
    const dx = (rnd(seed + 2, i) - 0.5) * w;
    const r = 4 + rnd(seed + 3, i) * 12;
    const yy = y + ph * (120 + fall) + rnd(seed + 5, i) * 40;
    out.push(<circle key={i} cx={x + dx + Math.sin(ph * 6 + i) * 22} cy={yy} r={r} fill="#EAF4FF" opacity={o * (1 - ph) * 0.9} />);
  }
  return <g>{out}</g>;
};

// footer night call for consistent reuse
export const WinterLooks = { DAD, DAD_CASUAL, LEO, LEO_CASUAL, LEO_PJ, SARAH, RESCUER, pipHood: LOOKS.pipHood };
