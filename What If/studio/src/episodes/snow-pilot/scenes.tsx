import React from 'react';
import { clamp, easeOut, lerp, mod, rnd, easeInOut } from '../../engine/anim';
import { CineStage, liveCam, Beam, Breath, CINE, Snow, Fog } from '../../engine/cine';
import { CineActor, CineKey, CineHand, CAST, liveFace, livePose } from '../../engine/puppet';
import { Pose, joints } from '../../engine/rig';

// The pilot's scenes. Every shot is a pure function of its own clock t. Composition rules:
//  - one subject per shot, large in frame; close-ups crop the body at the chest or shoulders
//  - captions own the bottom band, HUD the top-left corner, gold cards the top-center: they never overlap
//  - every frame keeps moving: camera creeps, snow falls, cloth sways, breathing and blinks run

// ---------- shared props ----------------------------------------------------------------------

/** Layered pines with snow caps; s = scale, base at the given y. */
export const Pine: React.FC<{ x: number; y: number; s: number; col?: string; snow?: number }> = ({ x, y, s, col = '#0B2430', snow = 0.7 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-7} y={-52} width={14} height={56} fill="#1A151E" />
    {[0, 1, 2, 3].map((i) => {
      const w = 100 - i * 21;
      const top = -72 - i * 56;
      const bot = top + 58;
      return (
        <g key={i}>
          <path d={`M 0 ${top} L ${-w} ${bot + 16} Q 0 ${bot} ${w} ${bot + 16} Z`} fill={i % 2 ? '#10313D' : col} />
          <path d={`M 0 ${top} L ${w * 0.44} ${top + 26} L 0 ${bot + 12} L ${-w * 0.12} ${top + 30} Z`} fill="#245362" opacity={0.6} />
          <path d={`M ${-w * 0.78} ${bot + 4} Q ${-w * 0.3} ${bot - 12} 0 ${bot - 15} Q ${w * 0.4} ${bot - 9} ${w * 0.78} ${bot + 4} Q 0 ${bot - 1} ${-w * 0.78} ${bot + 4} Z`} fill="#E8F4FF" opacity={snow} />
        </g>
      );
    })}
  </g>
);

/** Original boxy SUV, three-quarter view. Headlights and snow spray are part of the drawing. */
export const Suv: React.FC<{ x: number; y: number; s: number; t: number }> = ({ x, y, s, t }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={16} rx={190} ry={24} fill="#050A14" opacity={0.6} />
    <g style={{ mixBlendMode: 'screen' }}>
      <ellipse cx={182} cy={-34} rx={150} ry={84} fill="url(#cineHeadlight)" opacity={0.9 + Math.sin(t * 0.21) * 0.04} />
      <path d="M 178 -50 L 760 -270 L 760 190 L 178 -16 Z" fill="#FFDFA0" opacity={0.16} filter="url(#cineSoft)" />
      <path d="M 178 -38 L 680 -130 L 680 30 L 178 -22 Z" fill="#FFE9BE" opacity={0.12} />
    </g>
    <path d="M -172 -44 Q -168 -76 -132 -82 L -58 -88 L -34 -136 L 78 -136 L 112 -88 L 154 -78 Q 182 -70 184 -40 L 182 -8 Q 180 12 154 14 L -154 14 Q -178 10 -172 -44 Z"
      fill="#9A3C40" stroke="#070A12" strokeWidth={8} strokeLinejoin="round" />
    <path d="M -166 -66 Q -158 -84 -130 -88 L -58 -94 L -36 -134 L 10 -134 L -8 -88 L -120 -78 Z" fill="#E8B7A0" opacity={0.35} />
    <path d="M -30 -132 L 72 -132 L 104 -90 L -52 -90 Z" fill="#14263F" stroke="#070A12" strokeWidth={5} />
    <path d="M -24 -126 L 16 -126 L 4 -94 L -40 -94 Z" fill="#5C8DB5" opacity={0.55} />
    <path d="M 24 -126 L 68 -126 L 96 -94 L 12 -94 Z" fill="#5C8DB5" opacity={0.45} />
    <path d="M -150 -52 L 150 -52" stroke="#E08A72" strokeWidth={5} opacity={0.7} />
    <path d="M -164 -32 L 172 -32" stroke="#070A12" strokeWidth={4} opacity={0.5} />
    <rect x={-70} y={-48} width={92} height={30} rx={4} fill="#24304A" opacity={0.75} />
    {[-112, 108].map((wx) => (
      <g key={wx}>
        <circle cx={wx} cy={14} r={34} fill="#0A0D16" stroke="#05070D" strokeWidth={6} />
        <circle cx={wx} cy={14} r={15} fill="#6E8198" opacity={0.75} />
        <circle cx={wx} cy={14} r={6} fill="#1A2130" />
      </g>
    ))}
    <g opacity={0.7}>{[0, 1, 2, 3, 4, 5].map((i) => (
      <circle key={i} cx={-176 - rnd(7, i) * 120 - mod(t * (2 + i * 0.4), 80)} cy={-10 - rnd(11, i) * 46 - mod(t * (0.6 + i * 0.2), 30)} r={4 + rnd(13, i) * 7} fill="#E9F5FF" opacity={0.55} />
    ))}</g>
  </g>
);

/** Front view of the SUV for the headlight wall. */
export const SuvFront: React.FC<{ x: number; y: number; s: number; t: number }> = ({ x, y, s, t }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={18} rx={168} ry={24} fill="#040811" opacity={0.65} />
    <g style={{ mixBlendMode: 'screen' }}>
      {[-1, 1].map((sd) => (
        <g key={sd}>
          <ellipse cx={sd * 98} cy={-26} rx={72} ry={54} fill="url(#cineHeadlight)" opacity={0.95 + Math.sin(t * 0.3 + sd) * 0.05} />
          <path d={`M ${sd * 98 - 16} -40 L ${sd * 470} -300 L ${sd * 560} 230 L ${sd * 98 + 16} -16 Z`} fill="#FFE4A8" opacity={0.14} filter="url(#cineSoft)" />
          <path d={`M ${sd * 98 - 12} -36 L ${sd * 300} -150 L ${sd * 330} 40 L ${sd * 98 + 12} -20 Z`} fill="#FFF0CE" opacity={0.14} />
        </g>
      ))}
    </g>
    <path d="M -148 -12 L -134 -80 Q -126 -100 -88 -104 L 88 -104 Q 126 -100 134 -80 L 148 -12 Q 146 14 120 18 L -120 18 Q -146 14 -148 -12 Z"
      fill="#9C3C43" stroke="#070A12" strokeWidth={8} strokeLinejoin="round" />
    <path d="M -134 -84 Q -122 -102 -86 -106 L 86 -106 L 70 -96 L -120 -90 Z" fill="#EFC0A8" opacity={0.35} />
    <path d="M -80 -100 L 80 -100 L 62 -56 L -62 -56 Z" fill="#13243C" stroke="#070A12" strokeWidth={5} />
    <path d="M -60 -94 L -10 -94 L -18 -62 L -54 -62 Z M 10 -94 L 60 -94 L 54 -62 L 18 -62 Z" fill="#5C8DB5" opacity={0.5} />
    <rect x={-100} y={-44} width={200} height={34} rx={5} fill="#151F32" stroke="#070A12" strokeWidth={4} />
    <path d="M -54 -6 Q 0 -18 54 -6" stroke="#B6C9D8" strokeWidth={5} opacity={0.5} fill="none" />
    <rect x={-124} y={4} width={44} height={18} rx={4} fill="#FFE6A8" opacity={0.8} />
    <rect x={80} y={4} width={44} height={18} rx={4} fill="#FFE6A8" opacity={0.8} />
    {/* ploughed snow spraying up beside the tyres */}
    <g opacity={0.75} fill="#E3F1FD">
      <path d={`M -170 10 Q ${-210 - Math.sin(t * 0.3) * 14} -34 -86 -150 Q -120 -40 -128 14 Z`} opacity={0.8} />
      <path d={`M 170 10 Q ${212 + Math.sin(t * 0.3 + 1) * 14} -30 92 -144 Q 122 -36 128 14 Z`} opacity={0.8} />
    </g>
  </g>
);

/** A wrapped gift box with ribbon, bow and a swinging tag. */
export const Gift: React.FC<{ x: number; y: number; s: number; t: number; tag?: boolean; lite?: boolean }> = ({ x, y, s, t, tag = true, lite = false }) => {
  const swing = Math.sin(t * 0.09) * 5;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={112} rx={150} ry={28} fill="#060A15" opacity={0.45} />
      <path d="M -120 -30 L 112 -34 L 122 96 Q 0 110 -128 94 Z" fill={lite ? '#8A6A45' : '#C9A36B'} stroke="#140F1A" strokeWidth={7} strokeLinejoin="round" />
      <path d="M -120 -30 Q -6 -56 112 -34 L 122 96 Q 0 78 -128 94 Z" fill={lite ? '#B8935C' : '#E2C48C'} stroke="#140F1A" strokeWidth={7} strokeLinejoin="round" />
      <path d="M -118 -28 Q -6 -52 110 -34" stroke="#FFF0D2" strokeWidth={5} opacity={0.55} fill="none" />
      <path d="M -8 -48 L 6 -48 L 14 102 L -18 102 Z" fill="#B44745" />
      <path d="M -112 -38 L 108 -40" stroke="#B44745" strokeWidth={14} />
      <path d="M -112 -44 L 108 -46" stroke="#E07A6E" strokeWidth={3} opacity={0.7} />
      {tag ? (
        <g transform={`rotate(${swing} 84 -56)`}>
          <path d="M 40 -70 Q 76 -98 84 -56" stroke="#C6A778" strokeWidth={4} fill="none" />
          <rect x={54} y={-62} width={106} height={58} rx={4} fill="#F6EAD1" stroke="#4A372D" strokeWidth={4} transform="rotate(4 107 -33)" />
          <text x={107} y={-39} textAnchor="middle" fontFamily="Kalam, cursive" fontSize={22} fill="#4A372D" transform="rotate(4 107 -33)">FOR LEO</text>
          <text x={107} y={-16} textAnchor="middle" fontFamily="Kalam, cursive" fontSize={20} fill="#B44745" transform="rotate(4 107 -33)">7 TODAY!</text>
        </g>
      ) : null}
      <path d="M -4 -48 Q -54 -98 -82 -66 Q -60 -40 -4 -48 M 2 -48 Q 48 -98 80 -66 Q 58 -40 2 -48" fill="#B44745" stroke="#140F1A" strokeWidth={5} />
    </g>
  );
};

/** The buried car cavity: a roof arch of packed snow, a dark interior, and a thin blade of daylight. */
export const PocketPlate: React.FC<{ t: number; beam?: number; dark?: number }> = ({ t, beam = 1, dark = 0 }) => (
  <g>
    <rect width={1920} height={960} fill="#06101D" />
    <rect width={1920} height={960} fill="url(#cineDeepSnow)" opacity={0.38 + dark * 0.26} />
    {/* packed snow pressing in from the top and sides */}
    <path d="M 0 0 Q 240 172 520 150 Q 830 60 1120 138 Q 1460 56 1920 130 L 1920 0 Z" fill="#2F5480" />
    <path d="M 0 0 Q 250 204 520 180 Q 840 92 1120 168 Q 1460 94 1920 168 L 1920 0 Z" fill="#86B0D8" opacity={0.45} />
    <path d="M 0 0 L 1920 0 L 1920 46 Q 1440 20 1120 46 Q 760 20 420 52 Q 200 40 0 60 Z" fill="#C4DDF0" opacity={0.6} />
    <path d="M 0 960 L 0 700 Q 280 760 470 690 Q 720 820 980 742 Q 1300 830 1540 716 Q 1760 790 1920 730 L 1920 960 Z" fill="#122845" />
    <path d="M 0 960 L 0 846 Q 300 890 560 810 Q 900 920 1180 824 Q 1500 900 1920 820 L 1920 960 Z" fill="#091426" />
    <ellipse cx={1050} cy={470} rx={800} ry={450} fill="url(#cineCool)" opacity={0.17 * beam} />
    {beam > 0.2 ? <Beam x1={1250} y1={120} x2={900} y2={740} t={t} o={beam} w={150} /> : null}
    <g opacity={0.55}>{[0, 1, 2, 3, 4, 5, 6].map((i) => (
      <circle key={i} cx={mod(rnd(21, i) * 1920 + t * (0.6 + i * 0.2), 1920)} cy={mod(rnd(23, i) * 900 + t * (8 + i * 2), 900)} r={1.5 + rnd(29, i) * 2.6} fill="#D9EEFF" />
    ))}</g>
  </g>
);

/** A small metal flashlight/knapping tool for the roof-bang beat. */
export const Tool: React.FC<{ x: number; y: number; a: number; s?: number }> = ({ x, y, a, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
    <rect x={-12} y={-70} width={24} height={130} rx={8} fill="#C6D2DC" stroke="#070A12" strokeWidth={6} />
    <rect x={-12} y={46} width={24} height={40} rx={6} fill="#B44745" stroke="#070A12" strokeWidth={6} />
    <rect x={-6} y={-62} width={12} height={18} rx={4} fill="#FFF2C8" opacity={0.85} />
  </g>
);

// ---------- ACT A: the drive ------------------------------------------------------------------

export const ShotPass: React.FC<any> = ({ t, len, p }) => {
  const cx = lerp(900, 960, easeOut(clamp(t / len)));
  return (
    <CineStage t={t} len={len} p={p}>
      <g transform={liveCam(t, len, cx, 430, 1.0, 1.055, 7)}>
        <rect x={-200} y={-200} width={2320} height={1360} fill="url(#cineNight)" />
        {/* moon behind cloud, far ridges */}
        <circle cx={1470} cy={180} r={230} fill="url(#cineCool)" opacity={0.55} />
        <circle cx={1470} cy={180} r={62} fill="#E9F3FF" opacity={0.88} />
        <path d="M -100 470 L 250 290 L 450 400 L 740 232 L 1040 408 L 1320 262 L 1620 412 L 2000 300 L 2000 640 L -100 640 Z" fill="#0B1930" />
        <path d="M 740 232 L 820 300 L 760 320 L 700 360 L 640 390 L 700 300 Z M 1320 262 L 1380 320 L 1320 330 L 1270 366 L 1220 388 L 1280 314 Z" fill="#33537C" opacity={0.5} />
        <path d="M -100 520 L 300 360 L 540 470 L 800 316 L 1100 466 L 1380 344 L 1660 470 L 2000 380 L 2000 660 L -100 660 Z" fill="#142B4D" />
        {[80, 250, 470, 640, 1260, 1450, 1650, 1850].map((x, i) => <Pine key={i} x={x} y={572 + rnd(2, i) * 56} s={0.62 + rnd(4, i) * 0.42} snow={0.7} />)}
        {/* snowfield and the road climbing between banks */}
        <path d="M -100 640 Q 500 580 960 596 Q 1500 610 2020 570 L 2020 1020 L -100 1020 Z" fill="url(#cineDeepSnow)" />
        <path d="M 360 1010 Q 760 760 940 636 Q 1010 600 1060 630 Q 1230 780 1680 1010 Z" fill="#22344C" />
        <path d="M 760 1010 Q 920 760 986 630 L 1018 630 Q 1090 760 1290 1010 Z" fill="#16263B" />
        <path d="M 790 1010 Q 925 760 982 634 M 1240 1010 Q 1050 760 1018 634" stroke="#DCEBF7" strokeWidth={8} opacity={0.55} fill="none" />
        {/* guardrail posts on the left bank, catching the headlights */}
        {[0, 1, 2, 3].map((i) => (<g key={i} opacity={0.6 - i * 0.08}><rect x={520 - i * 60} y={770 + i * 62} width={12} height={70 + i * 14} fill="#0B1526" /><rect x={522 - i * 60} y={770 + i * 62} width={4} height={70 + i * 14} fill="#FFD98D" opacity={0.7} /></g>))}
        <Suv x={lerp(700, 770, clamp(t / len)) + Math.sin(t * 0.13) * 3} y={790 + Math.sin(t * 0.4) * 1.5} s={1.18} t={t} />
        <Fog t={t} seed={5} o={0.9} />
      </g>
    </CineStage>
  );
};

export const ShotCab: React.FC<any> = ({ t, len, p }) => {
  const keys: CineKey[] = [
    { f: 0, p: { x: 1310, y: 1010, scale: 2.45, yaw: -0.28, tilt: -3, armL: { a: 60, b: -14 }, armR: { a: 48, b: -40 }, headTilt: -4, look: -0.6, expr: 'neutral' } },
    { f: 34, p: { look: -0.9, headTilt: -7, tilt: -5 } },
    { f: 58, p: { expr: 'happy', look: -0.5, headTilt: 4, tilt: 0, y: 1005 } },
    { f: 86, p: { expr: 'neutral', look: -0.7, headTilt: -3, tilt: -3 } },
    { f: len - 6, p: { look: -0.8, headTilt: -4 } },
  ];
  const pose = livePose(t, keys);
  const face = liveFace(t, [[0, 'neutral'], [58, 'happy'], [86, 'neutral']]);
  const wiper = -14 + Math.sin(t * 0.055) * 22;
  return (
    <CineStage t={t} len={len} p={p}>
      <g transform={liveCam(t, len, 960, 480, 1.0, 1.035, 4)}>
        <rect width={1920} height={960} fill="#0A0F1C" />
        {/* the storm beyond the windscreen (left two thirds) */}
        <g>
          <rect x={0} y={0} width={1060} height={790} fill="url(#cineNight)" />
          <circle cx={250} cy={240} r={210} fill="url(#cineCool)" opacity={0.4} />
          <path d="M 0 520 L 180 390 L 340 470 L 520 330 L 720 470 L 900 380 L 1060 460 L 1060 790 L 0 790 Z" fill="#0C1C38" />
          <path d="M 0 590 L 220 500 L 430 570 L 660 470 L 880 560 L 1060 500 L 1060 790 L 0 790 Z" fill="#17335A" />
          {[90, 250, 430, 620, 830, 990].map((x, i) => <Pine key={i} x={x} y={640 + rnd(3, i) * 26} s={0.5 + rnd(5, i) * 0.28} col="#0C2734" snow={0.55} />)}
          <path d="M 0 690 Q 520 660 1060 684 L 1060 800 L 0 800 Z" fill="#B9D5EC" opacity={0.42} />
          <ellipse cx={560} cy={730} rx={520} ry={150} fill="url(#cineLamp)" opacity={0.55} />
          <Snow t={t} n={115} seed={8} wind={1.9} w={1060} h={790} streaks o={0.9} />
          <g transform={`rotate(${wiper} 500 800)`} opacity={0.8}>
            <path d="M -60 690 Q 500 660 1060 700" stroke="#070B14" strokeWidth={11} fill="none" />
            <path d="M -60 683 Q 500 653 1060 693" stroke="#C6D8E8" strokeWidth={2.5} fill="none" opacity={0.55} />
          </g>
          <path d="M 0 96 L 190 96 Q 80 180 0 300 Z" fill="#DCEBF7" opacity={0.16} />
          <path d="M 1050 96 L 880 96 Q 980 190 1050 320 Z" fill="#DCEBF7" opacity={0.13} />
        </g>
        {/* pillars and roof of the cab framing the glass */}
        <rect x={0} y={0} width={1920} height={96} fill="#070B14" />
        <path d="M 1040 96 L 1110 96 L 1020 800 L 940 800 Z" fill="#0A0F1B" />
        <path d="M 1052 96 L 1068 96 L 976 800 L 960 800 Z" fill="#33415C" opacity={0.75} />
        <rect x={0} y={0} width={58} height={800} fill="#0A0F1B" />
        {/* seat back, cool glass glow on the right */}
        <path d="M 1120 210 Q 1380 180 1600 260 L 1660 1000 L 1100 1000 Z" fill="#151B2B" />
        <path d="M 1120 210 Q 1380 180 1600 260" stroke="#3A4762" strokeWidth={10} fill="none" opacity={0.7} />
        <ellipse cx={1560} cy={520} rx={360} ry={420} fill="url(#cineCool)" opacity={0.14} />
        {/* Dad, large in the driver's seat */}
        <CineActor pose={{ ...pose, ...face }} look={CAST.dad} />
        <Breath x={1200} y={560} t={t} o={0.9} />
        {/* dashboard foreground hides his lap so he reads as seated */}
        <path d="M 0 696 Q 300 668 540 690 Q 800 730 1080 768 Q 1440 792 1920 800 L 1920 960 L 0 960 Z" fill="#10141F" />
        <path d="M 0 696 Q 300 668 540 690 Q 800 730 1080 768 Q 1440 792 1920 800" stroke="#586886" strokeWidth={7} fill="none" opacity={0.7} />
        <ellipse cx={900} cy={930} rx={640} ry={160} fill="url(#cineLamp)" opacity={0.35} />
        {/* heater readout on the left of the dash, clear of the caption */}
        <g fontFamily="Bahnschrift, sans-serif">
          <rect x={232} y={706} width={322} height={104} rx={12} fill="#070D18" stroke="#2D3C56" strokeWidth={5} />
          <text x={260} y={742} fontSize={18} letterSpacing="4" fill="#8DA5C4">HEATER</text>
          <text x={260} y={798} fontFamily="Bricolage Grotesque, sans-serif" fontWeight={800} fontSize={58} fill="#FFC36A">72<tspan fontFamily="Bahnschrift, sans-serif" fontWeight={400} fontSize={46}>°F</tspan></text>
          <path d="M 432 754 L 432 806 M 406 780 L 458 780 M 414 762 L 450 798 M 450 762 L 414 798" stroke="#FFC36A" strokeWidth={6} strokeLinecap="round" opacity={0.85} />
          <circle cx={516} cy={780} r={11} fill="#FFC36A" />
        </g>
        {/* steering wheel between Dad and the lens */}
        <g transform="translate(1098 850) rotate(-8)">
          <ellipse cx={0} cy={0} rx={258} ry={84} fill="none" stroke="#05070D" strokeWidth={46} />
          <ellipse cx={0} cy={0} rx={258} ry={84} fill="none" stroke="#3A4862" strokeWidth={30} />
          <path d="M -236 10 Q 0 -24 236 10" stroke="#8FA2BF" strokeWidth={6} fill="none" opacity={0.8} />
          <path d="M -150 48 Q 0 -10 150 48" stroke="#596A86" strokeWidth={4} fill="none" opacity={0.6} />
          <path d="M -24 -78 L 0 18 L 24 -78 M -28 -78 Q 0 -88 28 -78" stroke="#1A2232" strokeWidth={20} fill="none" />
          <circle cx={0} cy={4} r={34} fill="#232D40" stroke="#05070D" strokeWidth={7} />
        </g>
        {/* his gloved hands on the rim */}
        <CineHand x={888} y={798} a={-26} s={1.25} glove="#3A3040" open={0.05} />
        <CineHand x={1270} y={792} a={26} s={1.25} glove="#3A3040" open={0.05} />
        {/* side glass at far right with the storm sliding by */}
        <g transform="translate(1742 96)">
          <rect width={178} height={790} fill="#0D1B33" opacity={0.9} />
          <Snow t={t} n={45} seed={12} wind={1.7} w={178} h={790} streaks o={0.75} />
          <rect width={178} height={790} fill="none" stroke="#060A13" strokeWidth={14} />
        </g>
      </g>
    </CineStage>
  );
};

export const ShotRoad: React.FC<any> = ({ t, len, p }) => (
  <CineStage t={t} len={len} p={p}>
    <g transform={liveCam(t, len, 960, 480, 1.0, 1.07, 5)}>
      <rect x={-200} y={-200} width={2320} height={1360} fill="url(#cineNight)" />
      <circle cx={380} cy={220} r={260} fill="url(#cineCool)" opacity={0.4} />
      <path d="M -100 430 Q 400 320 860 380 Q 1340 320 2020 420 L 2020 640 L -100 640 Z" fill="#10223F" />
      {[60, 230, 420, 1570, 1740, 1900].map((x, i) => <Pine key={i} x={x} y={590 + rnd(6, i) * 40} s={0.8 + rnd(8, i) * 0.42} />)}
      <path d="M -100 630 Q 960 580 2020 630 L 2020 1020 L -100 1020 Z" fill="url(#cineDeepSnow)" />
      <path d="M 480 1010 Q 860 700 960 640 Q 1060 700 1440 1010 Z" fill="#1D2E47" />
      <path d="M 760 1010 Q 920 760 954 650 M 1160 1010 Q 1000 760 966 650" stroke="#DCEBF7" strokeWidth={8} opacity={0.45} fill="none" />
      <SuvFront x={960 + Math.sin(t * 0.05) * 5} y={808} s={1.85} t={t} />
      {/* road sign in the foreground left: NORTH */}
      <g transform="translate(250 740) rotate(-2)">
        <rect x={-8} y={0} width={16} height={230} fill="#3A465C" stroke="#070A12" strokeWidth={5} />
        <rect x={-170} y={-120} width={340} height={136} rx={10} fill="#1E6A4E" stroke="#070A12" strokeWidth={7} />
        <rect x={-154} y={-106} width={308} height={108} rx={6} fill="none" stroke="#E9F4EE" strokeWidth={4} />
        <text x={0} y={-32} textAnchor="middle" fontFamily="Bricolage Grotesque, sans-serif" fontWeight={800} fontSize={62} fill="#F2F7F3" letterSpacing="4">NORTH</text>
        <path d="M -160 -128 Q 0 -150 170 -126" stroke="#EAF4FF" strokeWidth={16} strokeLinecap="round" fill="none" />
      </g>
      <Fog t={t} seed={12} o={0.65} />
    </g>
  </CineStage>
);

export const ShotSeat: React.FC<any> = ({ t, len, p }) => (
  <CineStage t={t} len={len} p={p}>
    <g transform={liveCam(t, len, 960, 480, 1.0, 1.07, 4)}>
      <rect x={-100} y={-100} width={2120} height={1160} fill="#151B2B" />
      {/* rear bench seat: ribbed leather, stitched seams, the box resting in the dip */}
      <path d="M -60 560 Q 300 520 560 560 L 2000 540 L 2000 1060 L -60 1060 Z" fill="#232A3B" />
      <path d="M -60 560 Q 300 520 560 560 L 2000 540" stroke="#4A5672" strokeWidth={8} fill="none" opacity={0.75} />
      {[300, 620, 940, 1260, 1580].map((x) => <path key={x} d={`M ${x} 590 L ${x - 30} 1010`} stroke="#151A27" strokeWidth={5} opacity={0.8} />)}
      <path d="M -60 560 L 420 560 L 470 180 L -60 150 Z" fill="#111726" />
      <path d="M 520 170 L 1180 150 L 1260 556 L 560 560 Z" fill="#0E1B36" />
      <Snow t={t} n={70} seed={14} wind={2.2} h={560} w={900} streaks o={0.6} />
      <path d="M 520 170 L 1180 150 L 1260 556 L 560 560 Z" fill="none" stroke="#37455F" strokeWidth={10} />
      <ellipse cx={980} cy={500} rx={620} ry={420} fill="url(#cineLamp)" opacity={0.5} />
      <Gift x={960} y={500} s={1.62} t={t} />
      <Breath x={1350} y={690} t={t} o={0.3} />
    </g>
  </CineStage>
);

export const ShotTag: React.FC<any> = ({ t, len, p }) => {
  // Insert: the gift and its handwritten tag dominate; Dad's sleeved arm comes in from the right to straighten it.
  const reach = easeInOut(clamp((t - 8) / 28));
  const hx = lerp(2060, 1140, reach);
  const hy = lerp(760, 512, reach) + Math.sin(t * 0.08) * 4;
  return (
    <CineStage t={t} len={len} p={p}>
      <g transform={liveCam(t, len, 960, 470, 1.0, 1.08, 4)}>
        <rect width={1920} height={960} fill="#141826" />
        {/* side window with the storm behind the seat */}
        <g transform="translate(60 90)">
          <path d="M 0 0 L 640 0 L 560 560 L 0 560 Z" fill="#0E1C36" />
          <Snow t={t} n={55} seed={41} wind={1.7} w={640} h={560} streaks o={0.6} />
          <path d="M 0 0 L 640 0 L 560 560 L 0 560 Z" fill="none" stroke="#2E3C57" strokeWidth={12} />
        </g>
        <ellipse cx={780} cy={480} rx={900} ry={540} fill="url(#cineLamp)" opacity={0.5} />
        {/* seat leather under the box */}
        <path d="M 0 760 Q 400 700 960 720 Q 1500 700 1920 760 L 1920 1000 L 0 1000 Z" fill="#1B2233" />
        <path d="M 0 760 Q 400 700 960 720 Q 1500 700 1920 760" stroke="#4A5672" strokeWidth={8} fill="none" opacity={0.6} />
        <Gift x={620} y={560} s={2.56} t={t} />
        {/* sleeve + cuff entering from the right */}
        <path d={`M ${hx + 44} ${hy - 92} Q ${hx + 300} ${hy - 132} 1980 410 L 1980 960 L ${hx + 290} ${hy + 360} Q ${hx + 130} ${hy + 190} ${hx + 44} ${hy + 82} Z`}
          fill="#3D6656" stroke="#070A12" strokeWidth={8} strokeLinejoin="round" />
        <path d={`M ${hx + 90} ${hy - 62} Q ${hx + 320} ${hy - 90} 1900 470`} stroke="#5C8A77" strokeWidth={16} fill="none" opacity={0.55} />
        <ellipse cx={hx + 36} cy={hy - 5} rx={34} ry={94} fill="#2B4B40" stroke="#070A12" strokeWidth={7} transform={`rotate(-8 ${hx + 36} ${hy - 5})`} />
        <CineHand x={hx} y={hy} a={-96} s={1.92} glove="#3A3040" open={0.5} />
      </g>
    </CineStage>
  );
};

// ---------- ACT B: buried, and why nobody heard -----------------------------------------------

export const ShotPocket: React.FC<any> = ({ t, len, p }) => {
  const mode = p.mode ?? 'bang';
  const shout = mode === 'shout';
  const keys: CineKey[] = shout
    ? [
        { f: 0, p: { x: 900, y: 880, scale: 2.05, yaw: 0, tilt: 0, armL: { a: 54, b: -128 }, armR: { a: 54, b: -128 }, headTilt: -8, expr: 'worried' } },
        { f: 16, p: { headTilt: -18, tilt: -3, armL: { a: 120, b: -14 }, armR: { a: 122, b: -12 }, expr: 'shock' } },
        { f: 40, p: { headTilt: -12, armL: { a: 56, b: -126 }, armR: { a: 56, b: -126 }, expr: 'shock' } },
        { f: len - 8, p: { headTilt: -4, expr: 'tired', armL: { a: 28, b: -70 }, armR: { a: 28, b: -70 } } },
      ]
    : [
        { f: 0, p: { x: 960, y: 850, scale: 2.1, yaw: 0.12, tilt: 0, armL: { a: 26, b: -24 }, armR: { a: 132, b: -38 }, headTilt: -6, expr: 'worried' } },
        { f: 12, p: { armR: { a: 140, b: -46 }, tilt: -3, headTilt: -10, expr: 'worried' } },
        { f: 19, p: { armR: { a: 172, b: -6 }, tilt: 3, headTilt: -2, expr: 'shock' } },
        { f: 28, p: { armR: { a: 140, b: -40 }, tilt: 0, headTilt: -8, expr: 'worried' } },
        { f: 40, p: { armR: { a: 172, b: -6 }, tilt: 3, headTilt: -2, expr: 'shock' } },
        { f: 50, p: { armR: { a: 142, b: -40 }, tilt: 0, expr: 'worried' } },
        { f: 62, p: { armR: { a: 172, b: -6 }, tilt: 3, expr: 'shock' } },
        { f: 74, p: { armR: { a: 136, b: -42 }, tilt: 0, expr: 'worried' } },
        { f: len - 6, p: { armR: { a: 60, b: -74 }, tilt: 0, headTilt: -4, expr: 'tired' } },
      ];
  const pose = livePose(t, keys);
  const face = liveFace(t, shout ? [[0, 'worried'], [16, 'shock'], [len - 8, 'tired']] : [[0, 'worried'], [19, 'shock'], [28, 'worried'], [40, 'shock'], [50, 'worried'], [62, 'shock'], [74, 'worried'], [len - 6, 'tired']]);
  const hits = [19, 40, 62];
  const hit = Math.max(0, ...hits.map((h) => clamp(1 - Math.abs(t - h) / 12)));
  const dust = Math.max(0, ...hits.map((h) => clamp(1 - Math.abs(t - h) / 26)));
  // the tool rides in the raised right hand, and the impact rings sit where its tip lands on the roof
  const j = joints(pose);
  const handR = { x: pose.x + j.armR.end.x * pose.scale, y: pose.y + j.armR.end.y * pose.scale };
  const armAng = (Math.atan2(j.armR.end.x - j.armR.mid.x, -(j.armR.end.y - j.armR.mid.y)) * 180) / Math.PI;
  const hitPt = { x: 1100, y: 240 };
  return (
    <CineStage t={t} len={len} p={p}>
      <g transform={liveCam(t, len, 960, 480, 1.0, 1.045, 5)}>
        <PocketPlate t={t} beam={p.beam ?? 0.85} dark={1} />
        {!shout ? (
          <g>
            {/* the thick slab of packed snow right above him that he is hammering on */}
            <path d="M 600 -24 L 1560 -24 Q 1544 108 1424 186 Q 1312 246 1132 250 Q 962 254 852 198 Q 720 126 600 -24 Z" fill="url(#cineSnow)" opacity={0.92} />
            <path d="M 600 -24 L 1560 -24 Q 1544 108 1424 186 Q 1312 246 1132 250 Q 962 254 852 198 Q 720 126 600 -24 Z" fill="#24527E" opacity={0.32} />
            <path d="M 646 -4 Q 800 122 934 194 Q 1080 232 1240 210 Q 1362 176 1470 66" stroke="#E6F4FF" strokeWidth={7} fill="none" opacity={0.55} />
            {/* granular texture: bright crystal facets and dark pore pockets */}
            {Array.from({ length: 34 }, (_, i) => {
              const gx = 690 + rnd(201, i) * 800 - (rnd(203, i) - 0.5) * 160;
              const gy = 12 + rnd(205, i) * (150 - Math.abs(gx - 1090) * 0.12);
              const s = 7 + rnd(207, i) * 13;
              return i % 3 === 0
                ? <ellipse key={i} cx={gx} cy={gy} rx={s * 0.9} ry={s * 0.5} fill="#173E66" opacity={0.5} />
                : <path key={i} d={`M ${gx} ${gy - s} l ${s} ${s * 0.7} l ${-s * 0.4} ${s} l ${-s} ${-s * 0.3} Z`} fill={i % 2 ? '#F2FAFF' : '#9FC6E8'} opacity={0.42} />;
            })}
            {/* cracks from every blow: they spread fast and stay */}
            {hits.map((h, hi) => {
              if (t < h) return null;
              const grow = clamp((t - h) / 5);
              return (
                <g key={hi}>
                  {Array.from({ length: 12 }, (_, i) => {
                    const a = (i / 12) * Math.PI * 2 + rnd(71 + hi, i) * 0.55;
                    const len = (30 + rnd(73 + hi * 2, i) * 62) * grow;
                    let d = `M ${hitPt.x} ${hitPt.y}`;
                    for (let k = 1; k <= 3; k++) {
                      const ang = a + (rnd(79 + hi * 5 + i, k) - 0.5) * 0.5;
                      d += ` L ${(hitPt.x + Math.cos(ang) * len * k / 3).toFixed(1)} ${(hitPt.y + Math.sin(ang) * len * k / 3 * 0.56).toFixed(1)}`;
                    }
                    return (
                      <g key={i}>
                        <path d={d} stroke="#05121F" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.85} />
                        <path d={d} stroke="#D9EEFF" strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.6} transform="translate(1.6 2.2)" />
                      </g>
                    );
                  })}
                </g>
              );
            })}
            {/* the impact point, with shock rings each hit throws off */}
            <ellipse cx={hitPt.x} cy={hitPt.y} rx={50} ry={15} fill="#06111F" opacity={0.8} />
            <g opacity={hit}>{[0, 1, 2].map((i) => <ellipse key={i} cx={hitPt.x} cy={hitPt.y} rx={54 + i * 52 + (1 - hit) * 74} ry={17 + i * 19 + (1 - hit) * 26} fill="none" stroke="#FFE6A8" strokeWidth={6 - i * 1.4} opacity={hit * (0.95 - i * 0.26)} />)}</g>
            {/* snow shaken loose by each blow, tumbling past his face */}
            {hits.map((h, hi) => {
              const age = t - h;
              if (age < 0 || age > 46) return null;
              return (
                <g key={hi}>
                  {Array.from({ length: 16 }, (_, i) => {
                    const vx = (rnd(91 + hi, i) - 0.5) * 7.5;
                    const vy = 1.2 + rnd(93 + hi, i) * 4.2;
                    const px = hitPt.x + (rnd(95 + hi, i) - 0.5) * 190 + vx * age;
                    const py = hitPt.y + 4 + vy * age + 0.115 * age * age;
                    const r = 3 + rnd(97 + hi, i) * 6;
                    return <rect key={i} x={-r} y={-r * 0.7} width={r * 2} height={r * 1.4} rx={2} fill={i % 4 ? '#E3F2FF' : '#BFDDF6'} opacity={clamp((46 - age) / 18) * 0.9} transform={`translate(${px.toFixed(1)} ${py.toFixed(1)}) rotate(${(age * (2.5 + (i % 5)) + i * 41).toFixed(1)})`} />;
                  })}
                </g>
              );
            })}
          </g>
        ) : null}
        <g opacity={dust}>{Array.from({ length: 30 }, (_, i) => (
          <circle key={i} cx={mod(rnd(31, i) * 1700 + t * 1.4, 1760) + 80} cy={mod(rnd(37, i) * 640 + t * (8 + (i % 4) * 3), 660)} r={1.5 + rnd(41, i) * 3.4} fill="#DCEEFF" opacity={0.55} />
        ))}</g>
        <CineActor pose={{ ...pose, ...face }} look={CAST.dad} />
        {!shout ? (
          <g transform={`translate(${handR.x} ${handR.y}) rotate(${armAng})`}>
            <Tool x={0} y={0} a={0} s={1.5} />
            <ellipse cx={0} cy={20} rx={19} ry={24} fill="#3A3040" stroke="#0A0C14" strokeWidth={5} />
            <path d="M -16 8 Q 0 0 16 8 M -16 24 Q 0 32 16 24" stroke="#0A0C14" strokeWidth={4} fill="none" opacity={0.6} />
          </g>
        ) : null}
        <Breath x={1010} y={620} t={t} o={0.85} />
        {shout ? (
          <g fill="none" stroke="#B7DCFF" strokeWidth={6} strokeLinecap="round">
            {[0, 1, 2, 3].map((i) => (
              <path key={i} d={`M ${1040 + i * 62} ${570 - i * 6} Q ${1150 + i * 78} ${470 - i * 10} ${1100 + i * 74} ${330 - i * 26}`}
                opacity={clamp(0.85 - i * 0.17) * (0.7 + Math.sin(t * 0.24 + i) * 0.3) * clamp((t - 12) / 8)} />
            ))}
          </g>
        ) : null}
      </g>
    </CineStage>
  );
};

/** The infographic panel (cutaway or wave meter), placed right of the HUD. */
const InfoPanel: React.FC<{ t: number; mode: 'cutaway' | 'meter'; y?: number }> = ({ t, mode, y = 540 }) => {
  const prog = clamp((t - 6) / 36);
  return (
    <g transform={`translate(1110 ${y})`}>
      <rect x={-680} y={-290} width={1360} height={580} rx={14} fill="#0B1729" stroke="#3E628C" strokeWidth={4} />
      {mode === 'cutaway' ? (
        <g>
          <rect x={-660} y={-270} width={1320} height={150} fill="#B8D7EE" opacity={0.92} />
          <path d="M -660 -120 Q -380 -150 -140 -124 Q 120 -154 380 -122 Q 560 -146 660 -120 L 660 270 L -660 270 Z" fill="#31577F" />
          {Array.from({ length: 46 }, (_, i) => (
            <path key={i} d={`M ${-640 + rnd(2, i) * 1280} ${-112 + rnd(3, i) * 360} l 15 -9 l 12 8 l -9 12 Z`} fill="#9EC8E8" opacity={0.5} />
          ))}
          {/* the buried car */}
          <g transform="translate(0 96)">
            <ellipse cx={0} cy={42} rx={190} ry={16} fill="#060D1A" opacity={0.6} />
            <path d="M -160 -20 L -140 -64 L -60 -72 L -34 -104 L 70 -104 L 100 -68 L 140 -58 Q 162 -50 162 -22 L 160 20 L -160 20 Z" fill="#9C3C43" stroke="#070A12" strokeWidth={6} strokeLinejoin="round" />
            <path d="M -30 -100 L 66 -100 L 92 -70 L -50 -70 Z" fill="#14263F" stroke="#070A12" strokeWidth={4} />
            <circle cx={-104} cy={22} r={24} fill="#0A0D16" /><circle cx={100} cy={22} r={24} fill="#0A0D16" />
          </g>
          {/* sound leaving the roof and dying in the snow */}
          <g fill="none" stroke="#7FD4FF" strokeWidth={5} strokeLinecap="round">
            {[0, 1, 2, 3].map((i) => {
              const r = 34 + i * 52 + prog * 26;
              return <path key={i} d={`M ${-r * 0.62} ${-10 - i * 16} Q 0 ${-r * 0.95 - i * 16} ${r * 0.62} ${-10 - i * 16}`} opacity={clamp((prog * 1.4 - i * 0.18)) * (0.9 - i * 0.2)} />;
            })}
          </g>
          <text x={-630} y={-220} fontFamily="Bricolage Grotesque, sans-serif" fontWeight={800} fontSize={44} fill="#F7C35A">SURFACE</text>
          <text x={-630} y={-70} fontFamily="Bricolage Grotesque, sans-serif" fontWeight={800} fontSize={44} fill="#EAF4FF">PACKED SNOW</text>
          <text x={-630} y={236} fontFamily="Bahnschrift, sans-serif" fontSize={26} letterSpacing="4" fill="#B8D5EC">CAR · BURIED FIFTEEN FEET DOWN</text>
        </g>
      ) : (
        <g>
          <text x={-630} y={-214} fontFamily="Bahnschrift, sans-serif" fontSize={26} letterSpacing="5" fill="#BBD7ED">SOUND REACHING THE ROAD</text>
          {[0, 1].map((row) => {
            const yy = row === 0 ? -104 : 96;
            const label = row === 0 ? 'OPEN AIR' : 'PACKED SNOW';
            const col = row === 0 ? '#7FD4FF' : '#FF8B6A';
            const wavePath = Array.from({ length: 92 }, (_, i) => {
              const x = -620 + i * 13.8;
              const fall = row === 0 ? 1 : Math.max(0, 1 - i / 34) ** 1.4;
              const grow = row === 0 ? 1 : 0.4 + 0.6 * Math.max(0, 1 - i / 34);
              const yv = yy + Math.sin(i * 0.62 - t * 0.16) * 40 * wavePathAmp(i, row, t) * grow;
              return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${yv.toFixed(1)}`;
            }).join(' ');
            return (
              <g key={row}>
                <text x={-630} y={yy - 58} fontFamily="Bricolage Grotesque, sans-serif" fontWeight={800} fontSize={38} fill={col}>{label}</text>
                <path d={wavePath} stroke={col} strokeWidth={5} fill="none" opacity={0.95} />
                <path d={`M ${-630 + (row === 0 ? 1250 : 470)} ${yy - 54} L ${-630 + (row === 0 ? 1250 : 470)} ${yy + 58}`} stroke={col} strokeWidth={5} opacity={0.6} />
                {row === 1 ? <g opacity={clamp((t - 30) / 12)}><rect x={-180} y={yy + 58} width={380} height={64} rx={8} fill="#2A1017" stroke="#FF6A4D" strokeWidth={4} transform="rotate(-3 -10 ${yy + 90})" /><text x={-10} y={yy + 102} textAnchor="middle" fontFamily="Bricolage Grotesque, sans-serif" fontWeight={800} fontSize={42} fill="#FF7A5E">SOAKED UP</text></g> : null}
              </g>
            );
          })}
        </g>
      )}
    </g>
  );
};
// the snow wave is gated where it enters the packed layer so the line visibly stops
function wavePathAmp(i: number, row: number, t: number) {
  if (row === 0) return 1;
  const gate = clamp(i / 4) * clamp((40 - i) / 8);
  return gate * (0.85 + Math.sin(t * 0.05) * 0.15);
}

export const ShotDiagram: React.FC<any> = ({ t, len, p }) => (
  <CineStage t={t} len={len} p={p}>
    <g transform={liveCam(t, len, 960, 480, 1.0, 1.035, 3)}>
      <rect width={1920} height={960} fill="#091324" />
      <ellipse cx={1110} cy={540} rx={760} ry={420} fill="url(#cineCool)" opacity={0.16} />
      <g opacity={0.8 + 0.2 * clamp(t / 5)}><InfoPanel t={t} mode={(p.mode ?? 'cutaway') as 'cutaway' | 'meter'} /></g>
    </g>
  </CineStage>
);

export const ShotCrystals: React.FC<any> = ({ t, len, p }) => {
  const reveal = clamp((t - 14) / 26);
  const crystals = Array.from({ length: 17 }, (_, i) => {
    const x = 150 + rnd(51, i) * 1620;
    const y = 210 + rnd(53, i) * 620;
    const r = 40 + rnd(57, i) * 62;
    const spin = Math.sin(t * 0.012 + i * 1.7) * 5;
    return (
      <g key={i} transform={`translate(${x} ${y}) rotate(${rnd(59, i) * 60 + spin})`} opacity={0.5 + rnd(61, i) * 0.4}>
        {[0, 60, 120].map((a) => (
          <g key={a} transform={`rotate(${a})`}>
            <path d={`M ${-r} 0 L ${r} 0`} stroke="#D7F1FF" strokeWidth={5} strokeLinecap="round" />
            {[-0.6, -0.3, 0.3, 0.6].map((q) => (
              <g key={q}><path d={`M ${r * q} 0 l ${r * 0.16} ${-r * 0.16} M ${r * q} 0 l ${r * 0.16} ${r * 0.16}`} stroke="#B9E2FA" strokeWidth={3} opacity={0.85} /></g>
            ))}
          </g>
        ))}
        <circle r={6 + rnd(67, i) * 4} fill="#FFFFFF" opacity={0.95} />
      </g>
    );
  });
  const pockets = Array.from({ length: 26 }, (_, i) => {
    const q = 0.9 + Math.sin(t * 0.04 + i) * 0.08;
    return <circle key={`air${i}`} cx={120 + rnd(71, i) * 1680} cy={170 + rnd(73, i) * 700} r={(7 + rnd(77, i) * 13) * q} fill="#07121F" stroke="#8CC6EC" strokeWidth={2.5} opacity={0.9} />;
  });
  const label = (x: number, y: number, text: string, tx: number, ty: number, at: number, anchor: 'start' | 'end' = 'start') => (
    <g opacity={clamp((t - at) / 8)}>
      <circle cx={x} cy={y} r={10} fill="#F7C35A" stroke="#08121F" strokeWidth={3} />
      <path d={`M ${x} ${y} L ${tx} ${ty}`} stroke="#F7C35A" strokeWidth={4} />
      <text x={tx + (anchor === 'start' ? 10 : -10)} y={ty + 14} textAnchor={anchor} fontFamily="Bricolage Grotesque, sans-serif" fontWeight={800} fontSize={42} fill="#FFE6A4" stroke="#08121F" strokeWidth={6} paintOrder="stroke">{text}</text>
    </g>
  );
  return (
    <CineStage t={t} len={len} p={p}>
      <g transform={liveCam(t, len, 960, 480, 1.0, 1.055, 4)}>
        <rect width={1920} height={960} fill="#0B2240" />
        <ellipse cx={960} cy={480} rx={920} ry={540} fill="url(#cineCool)" opacity={0.32} />
        {crystals}
        {pockets}
        {label(580, 480, p.l1 ?? 'ICE CRYSTALS', 452, 304, 12, 'end')}
        {label(1360, 670, p.l2 ?? 'TRAPPED AIR', 1470, 792, 40, 'start')}
        <g opacity={reveal} transform={`translate(0 ${(1 - reveal) * -12})`}>
          <rect x={490} y={116} width={940} height={84} rx={8} fill="#06101F" opacity={0.8} />
          <rect x={490} y={116} width={8} height={84} fill={CINE.gold} />
          <text x={960} y={176} textAnchor="middle" fontFamily="Bricolage Grotesque, sans-serif" fontWeight={800} fontSize={48} letterSpacing="1" fill="#FFE6A4">{p.banner ?? 'MILLIONS OF AIR POCKETS'}</text>
        </g>
      </g>
    </CineStage>
  );
};

/** Macro cross-section: a sound wave entering the snow strata and dying out in the air pockets. */
export const ShotLayers: React.FC<any> = ({ t, len, p }) => {
  const bands = [
    { y: 150, h: 120, c: '#7FAAD2' },
    { y: 270, h: 170, c: '#3F6B98' },
    { y: 440, h: 190, c: '#264B75' },
    { y: 630, h: 330, c: '#132C4D' },
  ];
  const wave = Array.from({ length: 120 }, (_, i) => {
    const x = 120 + i * 14;
    const depth = clamp((i - 26) / 86);
    const amp = 56 * (1 - depth) ** 1.7 * clamp(i / 8);
    const yy = 560 + Math.sin(i * 0.5 + t * 0.14) * amp - depth * 340;
    return `${i === 0 ? 'M' : 'L'} ${x} ${yy.toFixed(1)}`;
  }).join(' ');
  return (
    <CineStage t={t} len={len} p={p}>
      <g transform={liveCam(t, len, 960, 480, 1.0, 1.05, 4)}>
        <rect width={1920} height={960} fill="#081326" />
        <text x={1810} y={128} textAnchor="end" fontFamily="Bahnschrift, sans-serif" fontSize={28} letterSpacing="6" fill="#D7EAFA">SOUND FROM THE CAR</text>
        {bands.map((b, i) => (
          <g key={i}>
            <rect x={-100} y={b.y} width={2120} height={b.h} fill={b.c} opacity={0.92 - i * 0.06} />
            <path d={`M -100 ${b.y} Q 300 ${b.y - 22} 700 ${b.y + 8} Q 1200 ${b.y - 18} 2020 ${b.y + 6}`} stroke="#CFE6F8" strokeWidth={5} fill="none" opacity={0.35} />
          </g>
        ))}
        {Array.from({ length: 60 }, (_, i) => (
          <g key={i}>
            <circle cx={80 + rnd(131, i) * 1760} cy={190 + rnd(133, i) * 720} r={9 + rnd(137, i) * 18} fill="#07121F" stroke="#7FB4DC" strokeWidth={2.5} opacity={0.75} />
          </g>
        ))}
        {Array.from({ length: 30 }, (_, i) => <path key={i} d={`M ${60 + rnd(141, i) * 1800} ${180 + rnd(143, i) * 740} l 18 -11 l 14 9 l -10 14 Z`} fill="#9EC8E8" opacity={0.3} />)}
        <path d={wave} stroke="#7FD4FF" strokeWidth={6} fill="none" strokeLinecap="round" />
        <g opacity={clamp((t - 30) / 14)} transform="rotate(-6 1570 700)">
          <rect x={1300} y={642} width={540} height={112} rx={12} fill="#260F15" opacity={0.82} stroke="#FF6A4D" strokeWidth={8} />
          <text x={1570} y={722} textAnchor="middle" fontFamily="Bricolage Grotesque, sans-serif" fontWeight={800} fontSize={68} fill="#FF7A5E" letterSpacing="3">SOAKED UP</text>
        </g>
        <g opacity={clamp((t - 10) / 12)}>
          <text x={112} y={792} fontFamily="Bricolage Grotesque, sans-serif" fontWeight={800} fontSize={44} fill="#FFE6A4">AIR POCKETS =</text>
          <text x={112} y={846} fontFamily="Bricolage Grotesque, sans-serif" fontWeight={800} fontSize={44} fill="#FFE6A4">NOISE TRAPS</text>
        </g>
      </g>
    </CineStage>
  );
};

// ---------- ACT C: the mirror -----------------------------------------------------------------

export const Mirror: React.FC<{ x: number; y: number; a: number; s: number; flare?: number; glint?: number }> = ({ x, y, a, s, flare = 0, glint = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
    <rect x={-82} y={-112} width={164} height={224} rx={14} fill="#0E1524" stroke="#05070D" strokeWidth={8} />
    <rect x={-66} y={-96} width={132} height={192} rx={8} fill="#3A6D98" />
    <path d="M -60 -88 L 58 -88 L -60 56 Z" fill="#B9E4F8" opacity={0.5} />
    <path d="M -58 86 L 58 -36 L 58 86 Z" fill="#14344F" opacity={0.8} />
    <path d="M 4 -94 L 24 6 L -34 94" stroke="#F0FAFF" strokeWidth={4} opacity={0.55} fill="none" />
    <circle cx={62} cy={-68} r={11} fill="#6C8299" stroke="#05070D" strokeWidth={4} />
    {/* a specular glint: a bright cross on the glass rather than a ball that hides it */}
    {glint > 0 ? (
      <g transform="translate(-6 -18)" style={{ mixBlendMode: 'screen' }} opacity={glint}>
        <circle r={120} fill="url(#cineHeadlight)" opacity={0.75} />
        <path d="M -150 0 L 150 0 M 0 -150 L 0 150" stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" />
        <path d="M -74 -74 L 74 74 M 74 -74 L -74 74" stroke="#FFF3D2" strokeWidth={5} strokeLinecap="round" opacity={0.9} />
        <circle r={22} fill="#FFFFFF" />
      </g>
    ) : null}
    {flare > 0 ? <circle r={170} fill="url(#cineHeadlight)" opacity={flare * 0.35} style={{ mixBlendMode: 'screen' }} /> : null}
  </g>
);

export const ShotBrace: React.FC<any> = ({ t, len, p }) => {
  const keys: CineKey[] = [
    { f: 0, p: { x: 1052, y: 892, scale: 2.1, yaw: 0.45, tilt: 14, armL: { a: 28, b: -30 }, armR: { a: 98, b: -26 }, headTilt: 6, expr: 'worried', look: 0.6 } },
    { f: 24, p: { tilt: 24, x: 1078, armR: { a: 104, b: -18 }, headTilt: 10, y: 904 } },
    { f: len - 6, p: { tilt: 20, armR: { a: 98, b: -26 } } },
  ];
  return (
    <CineStage t={t} len={len} p={p}>
      <g transform={liveCam(t, len, 960, 480, 1.0, 1.05, 5)}>
        <PocketPlate t={t} beam={1.05} dark={0.7} />
        {/* the bent metal door frame he is throwing his shoulder against */}
        <g transform="rotate(7 1380 560)">
          <path d="M 1280 -40 L 1400 -40 L 1460 1000 L 1320 1000 Z" fill="#5F7690" stroke="#070A12" strokeWidth={9} />
          <path d="M 1310 -40 L 1338 -40 L 1392 1000 L 1356 1000 Z" fill="#9DB4CC" opacity={0.45} />
          <path d="M 1340 300 L 1440 360 M 1356 610 L 1450 670" stroke="#070A12" strokeWidth={6} opacity={0.6} />
        </g>
        <CineActor pose={livePose(t, keys, undefined)} look={CAST.dad} />
        <Breath x={1260} y={630} t={t} o={0.6} />
      </g>
    </CineStage>
  );
};

export const ShotMirror: React.FC<any> = ({ t, len, p }) => {
  // 0-20 reach ? 20-34 grip + tension ? 34-41 snap ? 41+ mirror in hand, wobbling to rest
  const detached = t > 34;
  const tension = clamp((t - 20) / 13);
  const wob = detached ? Math.sin((t - 34) * 0.62) * Math.exp(-(t - 34) / 12) : 0;
  const keys: CineKey[] = [
    { f: 0, p: { x: 1120, y: 900, scale: 2.15, yaw: -0.45, tilt: -4, armL: { a: 72, b: -22 }, armR: { a: 24, b: -26 }, headTilt: -4, expr: 'worried', look: -0.7 } },
    { f: 20, p: { x: 1100, armL: { a: 126, b: -24 }, tilt: -8, headTilt: -6 } },
    { f: 30, p: { x: 1084, armL: { a: 132, b: -12 }, tilt: -12, headTilt: -8 } },
    { f: 34, p: { x: 1076, armL: { a: 134, b: -8 }, tilt: -13 } },
    { f: 41, p: { x: 1130, armL: { a: 92, b: -46 }, tilt: 5, expr: 'shock', headTilt: 3 } },
    { f: 64, p: { x: 1130, armL: { a: 74, b: -76 }, tilt: 0, expr: 'worried', headTilt: -2 } },
    { f: 104, p: { x: 1120, armR: { a: 66, b: -86 }, armL: { a: 78, b: -84 }, headTilt: -2 } },
    { f: len - 8, p: { armR: { a: 70, b: -84 }, armL: { a: 80, b: -86 } } },
  ];
  const pose = livePose(t, keys);
  const face = liveFace(t, [[0, 'worried'], [41, 'shock'], [64, 'worried']]);
  const j = joints(pose);
  const hand = { x: pose.x + j.armL.end.x * pose.scale, y: pose.y + j.armL.end.y * pose.scale };
  // hanging from its bracket until the snap; afterwards it follows the hand that tore it off
  const anchor = { x: 760, y: 520 };
  const hang = { x: anchor.x + Math.sin(t * 0.45) * tension * 5, y: anchor.y + Math.abs(Math.cos(t * 0.5)) * tension * 4, a: -8 + tension * 4 };
  const hold = { x: hand.x - 30 + wob * 30, y: hand.y - 192 + wob * 14, a: -16 + Math.sin(t * 0.21) * 3 + wob * 18 };
  const mx = detached ? hold.x : hang.x;
  const my = detached ? hold.y : hang.y;
  const ma = detached ? hold.a : hang.a;
  return (
    <CineStage t={t} len={len} p={p}>
      <g transform={liveCam(t, len, 960, 480, 1.0, 1.05, 5)}>
        <PocketPlate t={t} beam={0.95} dark={0.5} />
        {/* the door frame + the mirror's bracket */}
        <g transform="rotate(-6 800 500)">
          <path d="M 700 -60 L 790 -60 L 850 1010 L 740 1010 Z" fill="#556C86" stroke="#070A12" strokeWidth={9} />
          <path d="M 722 -60 L 742 -60 L 800 1010 L 776 1010 Z" fill="#9DB4CC" opacity={0.4} />
        </g>
        <g transform="translate(742 360) rotate(-20)">
          <path d="M -34 -18 L 118 -26 L 122 14 L -30 24 Z" fill="#6C8299" stroke="#070A12" strokeWidth={7} strokeLinejoin="round" />
          <circle cx={-10} cy={2} r={7} fill="#26303F" /><circle cx={70} cy={-4} r={7} fill="#26303F" />
        </g>
        {/* the stalk from bracket to mirror housing */}
        {!detached ? (
          <path d={`M 838 352 Q ${mx + 30} ${my - 240} ${mx + 12} ${my - 168}`} stroke="#3A465C" strokeWidth={15} fill="none" strokeLinecap="round" />
        ) : (
          <g>
            <path d="M 838 352 Q 862 420 846 456" stroke="#3A465C" strokeWidth={15} fill="none" strokeLinecap="round" />
            {t < 52 ? <g opacity={clamp((52 - t) / 16)}>{Array.from({ length: 18 }, (_, i) => <circle key={i} cx={846 + (rnd(81, i) - 0.5) * 190} cy={430 + (rnd(83, i) - 0.5) * 150} r={2 + rnd(85, i) * 4.2} fill="#EAF7FF" />)}</g> : null}
          </g>
        )}
        <Mirror x={mx} y={my} a={ma} s={1.55} />
        <CineActor pose={{ ...pose, ...face }} look={CAST.dad} />
        <Breath x={1290} y={590} t={t} o={0.7} />
      </g>
    </CineStage>
  );
};

export const ShotHoldMirror: React.FC<any> = ({ t, len, p }) => {
  const tilt = lerp(-26, 14, easeInOut(clamp((t - 14) / (len - 34))));
  const glint = clamp((t - 26) / 20) * (0.92 + Math.sin(t * 0.3) * 0.08);
  return (
    <CineStage t={t} len={len} p={p}>
      <g transform={liveCam(t, len, 960, 480, 1.0, 1.08, 4)}>
        <PocketPlate t={t} beam={1.15} dark={0.35} />
        <Beam x1={1560} y1={80} x2={980} y2={560} t={t} o={0.8} w={130} />
        {/* the beam lands on the glass */}
        <ellipse cx={960} cy={510} rx={300} ry={260} fill="url(#cineLamp)" opacity={0.28} />
        <Mirror x={960} y={520 + Math.sin(t * 0.07) * 3} a={tilt} s={1.62} glint={glint} />
        {/* two bruised hands gripping the mirror's side edges, sleeve cuffs running off frame */}
        <CineHand x={760} y={548} a={-84} s={1.45} open={0.05} />
        <CineHand x={1160} y={548} a={84} s={1.45} open={0.05} />
        <path d="M 760 700 Q 700 820 640 1000 L 470 1000 Q 560 760 690 624 Z" fill="#3D6656" stroke="#070A12" strokeWidth={7} />
        <path d="M 1160 700 Q 1220 820 1280 1000 L 1450 1000 Q 1360 760 1230 624 Z" fill="#3D6656" stroke="#070A12" strokeWidth={7} />
        <Breath x={1100} y={800} t={t} o={0.35} />
      </g>
    </CineStage>
  );
};

export const ShotAim: React.FC<any> = ({ t, len, p }) => {
  // A cross-section of the gap: dark pocket at the bottom, snow walls, pines on the surface, and the reflection climbing.
  const pulseT = len - 58;
  const rise = easeOut(clamp(t / 50));
  const pulse = t > pulseT ? Math.max(0, Math.sin((t - pulseT) * 0.42)) : 0;
  const bright = 0.55 + rise * 0.45 + pulse * 0.4;
  const hitX = 1010 + rise * 190, hitY = 250 - rise * 150;
  return (
    <CineStage t={t} len={len} p={p}>
      <g transform={liveCam(t, len, 960, 480, 1.0, 1.05, 4)}>
        <rect width={1920} height={960} fill="url(#cineNight)" />
        {/* surface snow */}
        <path d="M -100 330 Q 300 280 640 322 Q 800 336 900 340 L 880 360 Q 760 350 640 356 Q 300 330 -100 380 Z" fill="#D5E8F7" />
        <path d="M 1040 356 Q 1260 330 1560 316 Q 1780 292 2020 320 L 2020 380 Q 1800 344 1600 362 Q 1300 364 1060 376 Z" fill="#D5E8F7" />
        <rect x={-100} y={340} width={1000} height={720} fill="#1B3A5C" />
        <rect x={1030} y={340} width={990} height={720} fill="#1B3A5C" />
        <path d="M -100 340 L 860 352 L 1020 900 L 1120 900 L 1120 1010 L -100 1010 Z" fill="#234A70" />
        <path d="M 2020 340 L 1070 352 L 1100 900 L 1980 1010 Z" fill="#234A70" />
        <path d="M 890 360 L 1070 360 L 1090 900 L 1070 960 L 1000 960 L 1000 900 Z" fill="#081321" />
        <path d="M 905 360 L 1060 360 L 1068 860" stroke="#9CC8EA" strokeWidth={7} fill="none" opacity={0.6} />
        {/* inner walls of the snow gap, ragged */}
        {Array.from({ length: 20 }, (_, i) => <path key={i} d={`M ${900 - rnd(151, i) * 18} ${390 + i * 30} l 22 -10 l 12 14 l -16 12 Z`} fill="#7FAAD2" opacity={0.4} />)}
        {Array.from({ length: 20 }, (_, i) => <path key={i} d={`M ${1062 + rnd(153, i) * 18} ${392 + i * 30} l -22 -10 l -12 14 l 16 12 Z`} fill="#7FAAD2" opacity={0.4} />)}
        {/* pines along the top edge */}
        {[150, 330, 500, 690, 1230, 1420, 1620, 1800].map((x, i) => <Pine key={i} x={x} y={368} s={0.7 + rnd(91, i) * 0.34} snow={0.8} />)}
        {/* the mirror in his hands, catching the beam, and the ray climbing the gap */}
        <path d={`M 960 ${696 - rise * 16} L ${hitX} ${hitY}`} stroke="#FFF3D0" strokeWidth={10 + pulse * 8} opacity={0.85 * bright} strokeLinecap="round" />
        <path d={`M 960 ${696 - rise * 16} L ${hitX} ${hitY}`} stroke="#FFFFFF" strokeWidth={4} opacity={0.9} strokeLinecap="round" />
        <path d={`M 960 706 L ${hitX} ${hitY}`} stroke="#FFE6A8" strokeWidth={54} opacity={0.22 * bright} strokeLinecap="round" filter="url(#cineSoft)" />
        <g opacity={pulse * 0.95} style={{ mixBlendMode: 'screen' }}>
          <ellipse cx={hitX} cy={hitY} rx={230} ry={180} fill="url(#cineHeadlight)" />
          <path d={`M ${hitX - 110} ${hitY} H ${hitX + 110} M ${hitX} ${hitY - 110} V ${hitY + 110}`} stroke="#FFFFFF" strokeWidth={7} strokeLinecap="round" />
        </g>
        <g transform="translate(960 702)">
          <Mirror x={0} y={0} a={-10 + rise * 24} s={1.34} glint={bright} />
          <CineHand x={-190} y={26} a={-86} s={1.2} open={0.05} />
          <CineHand x={190} y={26} a={86} s={1.2} open={0.05} />
        </g>
        <Snow t={t} n={80} seed={17} wind={1.1} h={960} w={1100} o={0.65} />
      </g>
    </CineStage>
  );
};

// ---------- ACT D: the rescue ----------------------------------------------------------------

export const ShotPole: React.FC<any> = ({ t, len, p }) => {
  const down = clamp((t - 5) / 11);
  const py = lerp(-360, 320, easeOut(down));
  const settleY = t > 16 ? Math.sin((t - 16) * 0.8) * Math.exp(-(t - 16) / 7) * 12 : 0;
  const burst = clamp(1 - Math.abs(t - 16) / 14);
  const keys: CineKey[] = [
    { f: 0, p: { x: 880, y: 900, scale: 2.0, yaw: 0.25, tilt: -3, headTilt: 4, expr: 'worried', armL: { a: 24, b: -30 }, armR: { a: 28, b: -28 } } },
    { f: 14, p: { headTilt: 14, tilt: -10, y: 930, armL: { a: 124, b: -108 }, armR: { a: 126, b: -104 }, expr: 'shock' } },
    { f: 34, p: { headTilt: 8, tilt: -6, y: 910, armL: { a: 112, b: -96 }, armR: { a: 114, b: -94 } } },
    { f: 72, p: { headTilt: 5, tilt: -4, look: 0.1, armL: { a: 52, b: -74 }, armR: { a: 58, b: -80 }, expr: 'worried' } },
    { f: 104, p: { headTilt: 11, tilt: -7, look: 0.25, armR: { a: 138, b: -20 }, expr: 'neutral' } },
    { f: len - 8, p: { headTilt: 9, tilt: -6, y: 902, armL: { a: 74, b: -76 }, armR: { a: 130, b: -30 }, expr: 'worried' } },
  ];
  const pose = livePose(t, keys, undefined);
  const face = liveFace(t, [[0, 'worried'], [14, 'shock'], [72, 'worried'], [104, 'neutral'], [len - 22, 'worried']]);
  return (
    <CineStage t={t} len={len} p={p}>
      <g transform={liveCam(t, len, 960, 480, 1.0, 1.07, 7)}>
        <PocketPlate t={t} beam={0.8} dark={1} />
        <g opacity={burst}>{Array.from({ length: 46 }, (_, i) => (
          <circle key={i} cx={820 + rnd(101, i) * 300} cy={py + rnd(103, i) * 200 - 40} r={1.5 + rnd(107, i) * 4.2} fill="#EAF7FF" opacity={0.85} />
        ))}</g>
        {/* the hole in the snow ceiling where the pole came through */}
        <ellipse cx={990} cy={188} rx={74} ry={22} fill="#050C16" />
        <ellipse cx={990} cy={188} rx={74} ry={22} fill="none" stroke="#C6E2F6" strokeWidth={6} opacity={0.6} />
        <CineActor pose={{ ...pose, ...face }} look={CAST.dad} />
        {/* the pole: a steel shaft with a T-tip, stopping about a hand above his face */}
        <g transform={`translate(1000 ${py + settleY})`}>
          <rect x={-14} y={-640} width={28} height={680} rx={6} fill="#B7C8D6" stroke="#070A12" strokeWidth={7} />
          <rect x={-5} y={-640} width={8} height={680} fill="#EEF6FC" opacity={0.6} />
          <path d="M -14 -560 L 14 -560 M -14 -440 L 14 -440 M -14 -320 L 14 -320" stroke="#5D7489" strokeWidth={5} />
          <path d="M -30 30 L 30 30 L 14 64 L -14 64 Z" fill="#E2EEF5" stroke="#070A12" strokeWidth={6} />
        </g>
      </g>
    </CineStage>
  );
};

export const ShotShovels: React.FC<any> = ({ t, len, p }) => {
  // Side cross-section: three diggers waist-deep behind the drift, shovels churning, Dad looking up from the shaft.
  const skyClip = 'M 0 0 H 1920 V 392 Q 1560 410 1240 398 Q 1080 430 960 412 Q 800 430 680 398 Q 360 410 0 396 Z';
  const ground = 'M 0 396 Q 360 410 680 398 Q 800 430 960 412 Q 1080 430 1240 398 Q 1560 410 1920 392 L 1920 1060 L 0 1060 Z';
  const hole = 'M 742 404 Q 960 372 1178 404 Q 1150 520 1120 640 Q 1040 770 960 790 Q 880 770 830 640 Q 790 520 742 404 Z';
  const dadKeys: CineKey[] = [
    { f: 0, p: { x: 960, y: 880, scale: 1.12, yaw: 0, headTilt: -12, expr: 'worried', look: 0, armL: { a: 128, b: -16 }, armR: { a: 128, b: -16 } } },
    { f: 30, p: { headTilt: -4, expr: 'shock' } },
    { f: len - 8, p: { headTilt: 4, expr: 'worried' } },
  ];
  const dadPose = { ...livePose(t, dadKeys), ...liveFace(t, [[0, 'worried'], [30, 'shock'], [len - 8, 'worried']]) };
  const diggers = [
    { x: 524, y: 470, s: 1.42, yaw: 0.45, off: 0 },
    { x: 1462, y: 478, s: 1.48, yaw: -0.45, off: 21 },
    { x: 1706, y: 462, s: 1.36, yaw: -0.55, off: 9 },
  ];
  return (
    <CineStage t={t} len={len} p={p}>
      <defs>
        <clipPath id="pilotD2Sky"><path d={skyClip} /></clipPath>
        <clipPath id="pilotD2Hole"><path d={hole} /></clipPath>
      </defs>
      <g transform={liveCam(t, len, 960, 480, 1.0, 1.06, 5)}>
        {/* winter sky */}
        <rect width={1920} height={960} fill="url(#cineDay)" />
        <circle cx={1110} cy={150} r={340} fill="url(#cineHeadlight)" opacity={0.75} />
        <circle cx={1110} cy={150} r={64} fill="#FFF8DE" />
        <path d="M 0 330 L 240 250 L 460 320 L 720 230 L 980 330 L 1240 260 L 1520 330 L 1760 270 L 1920 320 L 1920 430 L 0 430 Z" fill="#3E6C96" opacity={0.7} />
        {/* rescuers above the snow line, clipped so they read waist-deep behind the drift */}
        <g clipPath="url(#pilotD2Sky)">
          {diggers.map((d, i) => {
            const ph = mod(t + d.off, 44) / 44;
            const heave = Math.sin(ph * Math.PI * 2);
            const lean = d.x < 960 ? 1 : -1;
            const pose = livePose(t, [
              { f: 0, p: { x: d.x, y: d.y, scale: d.s, yaw: d.yaw, tilt: lean * (10 + heave * 4), headTilt: lean * 8, expr: 'worried', look: lean * 0.8, armL: { a: 24 + heave * 8, b: -18 }, armR: { a: 28 - heave * 8, b: -18 } } },
            ]);
            return <CineActor key={i} pose={pose} look={CAST.rescuer} />;
          })}
        </g>
        {/* the snow surface */}
        <path d={ground} fill="url(#cineSnow)" />
        <path d={skyClip} fill="none" stroke="#FFFFFF" strokeWidth={10} opacity={0.85} />
        <path d="M 0 520 Q 400 560 900 540 M 1080 560 Q 1500 580 1920 530" stroke="#86A9CB" strokeWidth={6} fill="none" opacity={0.5} />
        {/* the shaft they are digging */}
        <path d={hole} fill="#0B1A2D" />
        <g clipPath="url(#pilotD2Hole)">
          <circle cx={960} cy={610} r={200} fill="url(#cineCool)" opacity={0.24} />
          <CineActor pose={dadPose} look={CAST.dad} />
        </g>
        <path d="M 742 404 Q 960 372 1178 404" stroke="#EAF5FF" strokeWidth={12} fill="none" opacity={0.9} />
        <path d="M 742 404 Q 790 520 830 640 Q 880 770 960 790 Q 1040 770 1120 640 Q 1150 520 1178 404" stroke="#7FAAD2" strokeWidth={7} fill="none" opacity={0.6} />
        {/* shovels churning the drift */}
        {diggers.map((d, i) => {
          const ph = mod(t + d.off, 44) / 44;
          const ang = -42 + 62 * (0.5 - 0.5 * Math.cos(ph * Math.PI * 2));
          const leftSide = d.x < 960;
          const sx = leftSide ? d.x + 168 : d.x - 150;
          const sy = d.y - 104;
          return (
            <g key={i} transform={`translate(${sx} ${sy}) scale(${leftSide ? 1 : -1} 1) rotate(${ang})`}>
              <rect x={-10} y={-180} width={20} height={260} rx={8} fill="#8B6A4A" stroke="#0A0C14" strokeWidth={6} />
              <rect x={-38} y={-200} width={76} height={28} rx={11} fill="#3A465C" stroke="#0A0C14" strokeWidth={5} />
              <path d="M -58 62 L 58 62 L 46 144 Q 0 168 -46 144 Z" fill="#A9BCCB" stroke="#0A0C14" strokeWidth={7} strokeLinejoin="round" />
              <path d="M -44 74 L 44 74" stroke="#E6F0F7" strokeWidth={5} opacity={0.65} />
            </g>
          );
        })}
        {/* snow clumps knocked loose into the shaft */}
        {Array.from({ length: 24 }, (_, i) => {
          const q = mod(t * (0.055 + (i % 5) * 0.012) + rnd(161, i), 1);
          return <circle key={i} cx={960 + (rnd(163, i) - 0.5) * 300} cy={400 + q * q * 380} r={3 + rnd(167, i) * 7} fill="#EAF5FF" opacity={0.9 * (1 - q * 0.45)} />;
        })}
        <Snow t={t} n={60} seed={171} wind={0.9} h={440} o={0.55} />
      </g>
    </CineStage>
  );
};

export const ShotVoice: React.FC<any> = ({ t, len, p }) => {
  const keys: CineKey[] = [
    { f: 0, p: { x: 900, y: 900, scale: 2.05, yaw: 0, headTilt: -12, expr: 'worried', armL: { a: 28, b: -30 }, armR: { a: 30, b: -30 } } },
    { f: 26, p: { headTilt: -22, expr: 'shock', armL: { a: 64, b: -124 }, armR: { a: 64, b: -124 } } },
    { f: 60, p: { headTilt: -16, expr: 'shock' } },
    { f: len - 10, p: { headTilt: -8, expr: 'neutral', armL: { a: 40, b: -80 }, armR: { a: 40, b: -80 } } },
  ];
  const pose = livePose(t, keys, undefined);
  const face = liveFace(t, [[0, 'worried'], [26, 'shock'], [len - 10, 'neutral']]);
  return (
    <CineStage t={t} len={len} p={p}>
      <g transform={liveCam(t, len, 960, 480, 1.0, 1.05, 4)}>
        <PocketPlate t={t} beam={1.1} dark={0.4} />
        <CineActor pose={{ ...pose, ...face }} look={CAST.dad} />
        {/* the voice comes from above: rings opening in the snow ceiling */}
        <g fill="none" stroke="#B8DCFF" strokeWidth={4} strokeLinecap="round">
          {[0, 1, 2, 3].map((i) => {
            const q = mod(t * 0.035 + i * 0.25, 1);
            return <ellipse key={i} cx={1040} cy={230} rx={90 + q * 260} ry={26 + q * 74} opacity={(1 - q) * 0.7} />;
          })}
        </g>
        <Breath x={1010} y={620} t={t} o={0.7} />
      </g>
    </CineStage>
  );
};

export const ShotHole: React.FC<any> = ({ t, len, p }) => {
  // POV from the pocket: the ceiling tears open, blue sky and sun flood in, and two gloved hands plunge through towards us.
  const open = easeOut(clamp((t - 1) / 30));
  const rx = lerp(170, 590, open);
  const ry = lerp(100, 345, open);
  const ragged = (k: number) => 1 + Math.sin(k * 2.7) * 0.05 + Math.sin(k * 5.1 + 1) * 0.035;
  const pts: string[] = [];
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const r = ragged(i);
    pts.push(`${(960 + Math.cos(a) * rx * r).toFixed(1)},${(430 + Math.sin(a) * ry * r).toFixed(1)}`);
  }
  const poly = pts.join(' ');
  const help = clamp((open - 0.3) / 0.5);
  const reach = Math.sin(t * 0.1) * 24;
  const lx = 842, rx2 = 1078;
  const ly = 548 + reach, ry2 = 548 - reach;
  return (
    <CineStage t={t} len={len} p={p}>
      <defs><clipPath id="pilotHoleClip"><polygon points={poly} /></clipPath></defs>
      <g transform={liveCam(t, len, 960, 480, 1.0, 1.045, 4)}>
        <rect width={1920} height={960} fill="#081426" />
        <ellipse cx={960} cy={430} rx={900} ry={560} fill="url(#cineCool)" opacity={0.22} />
        {/* rough packed-snow ceiling around the opening */}
        {Array.from({ length: 46 }, (_, i) => (
          <path key={i} d={`M ${rnd(181, i) * 1920} ${rnd(183, i) * 960} l 34 -18 l 26 14 l -18 26 Z`} fill={i % 3 ? '#234A72' : '#3A6794'} opacity={0.6} />
        ))}
        <ellipse cx={960} cy={430} rx={rx * 1.42} ry={ry * 1.4} fill="url(#cineHoleGlow)" opacity={open * 0.9} style={{ mixBlendMode: 'screen' }} />
        <polygon points={poly} fill="#BFE3FF" opacity={0.9} />
        <g clipPath="url(#pilotHoleClip)">
          <rect x={0} y={0} width={1920} height={960} fill="url(#cineDay)" />
          <circle cx={1150} cy={310} r={58} fill="#FFF8DE" />
          <circle cx={1150} cy={310} r={220} fill="url(#cineHeadlight)" opacity={0.9} />
          {/* clouds drifting across the opening */}
          <ellipse cx={mod(520 + t * 0.9, 1400)} cy={300} rx={170} ry={40} fill="#FFFFFF" opacity={0.4} />
          <ellipse cx={mod(980 + t * 0.6, 1400)} cy={250} rx={120} ry={30} fill="#FFFFFF" opacity={0.32} />
          <Snow t={t} n={44} seed={77} wind={0.7} w={1500} h={900} o={0.6} />
          {/* two rescuers' sleeves reaching down through the opening from above the rim */}
          {help > 0 ? (
            <g opacity={help}>
              <path d={`M 742 20 Q 716 300 ${lx} ${ly}`} stroke="#070A12" strokeWidth={104} fill="none" strokeLinecap="round" />
              <path d={`M 742 20 Q 716 300 ${lx} ${ly}`} stroke="#E9F1F5" strokeWidth={86} fill="none" strokeLinecap="round" />
              <path d={`M 730 20 Q 706 300 ${lx - 26} ${ly}`} stroke="#B9CCD8" strokeWidth={20} fill="none" strokeLinecap="round" opacity={0.65} />
              <path d={`M 1178 20 Q 1204 300 ${rx2} ${ry2}`} stroke="#070A12" strokeWidth={104} fill="none" strokeLinecap="round" />
              <path d={`M 1178 20 Q 1204 300 ${rx2} ${ry2}`} stroke="#E9F1F5" strokeWidth={86} fill="none" strokeLinecap="round" />
              <path d={`M 1190 20 Q 1214 300 ${rx2 + 26} ${ry2}`} stroke="#B9CCD8" strokeWidth={20} fill="none" strokeLinecap="round" opacity={0.65} />
            </g>
          ) : null}
        </g>
        {/* rim lip catches the sun */}
        <polygon points={poly} fill="none" stroke="#DDF0FC" strokeWidth={16} opacity={0.9} />
        <polygon points={poly} fill="none" stroke="#6FA6D2" strokeWidth={6} opacity={0.7} transform="translate(8 14)" />
        {/* gloved hands break past the rim towards the camera */}
        {help > 0 ? (
          <g opacity={help}>
            <circle cx={lx} cy={ly + 26} r={56} fill="#E8A05A" stroke="#070A12" strokeWidth={8} />
            <CineHand x={lx - 6} y={ly - 44} a={178} s={1.95} glove="#E8A05A" open={0.6} />
            <circle cx={rx2} cy={ry2 + 26} r={56} fill="#E8A05A" stroke="#070A12" strokeWidth={8} />
            <CineHand x={rx2 + 6} y={ry2 - 44} a={182} s={1.95} glove="#E8A05A" open={0.6} />
          </g>
        ) : null}
        {/* snow dust shaken loose from the ceiling */}
        <g opacity={clamp((t - 4) / 12) * (1 - clamp((t - 30) / 26))}>{Array.from({ length: 22 }, (_, i) => {
          const q = mod(t * (0.03 + (i % 4) * 0.008) + rnd(191, i), 1);
          const a = rnd(193, i) * Math.PI * 2;
          return <circle key={i} cx={960 + Math.cos(a) * (rx * 0.9 + q * 120)} cy={430 + Math.sin(a) * (ry * 0.9 + q * 120) + q * q * 160} r={3 + rnd(197, i) * 6} fill="#EAF6FF" opacity={0.85 * (1 - q)} />;
        })}</g>
        {/* flakes drifting down the shaft */}
        <g opacity={0.7}>{Array.from({ length: 16 }, (_, i) => (
          <circle key={i} cx={mod(rnd(121, i) * 1920 + t * 1.2, 1920)} cy={mod(rnd(123, i) * 900 + t * 22, 960)} r={3 + rnd(125, i) * 4} fill="#EAF6FF" opacity={0.7} />
        ))}</g>
      </g>
    </CineStage>
  );
};

export const ShotPull: React.FC<any> = ({ t, len, p }) => {
  // The shaft from Dad's eyeline: his arms are hauled straight up, two gloved hands clamp his wrists,
  // and the whole frame lifts with him out of the dark pocket into the light.
  const up = easeInOut(clamp((t - 18) / (len - 32)));
  const dadY = lerp(1060, 760, up);
  const scale = 1.9;
  const keys: CineKey[] = [
    { f: 0, p: { x: 960, y: dadY, scale, yaw: 0, headTilt: -8, expr: 'tired', look: 0.15, armL: { a: 150, b: -10 }, armR: { a: 150, b: -10 } } },
    { f: 14, p: { armL: { a: 150, b: -10 }, armR: { a: 150, b: -10 }, headTilt: -12, expr: 'worried' } },
    { f: 36, p: { armL: { a: 154, b: -6 }, armR: { a: 154, b: -6 }, headTilt: -4 } },
    { f: len - 32, p: { headTilt: 5, expr: 'shock', armL: { a: 152, b: -8 }, armR: { a: 152, b: -8 } } },
    { f: len - 8, p: { headTilt: 2, expr: 'happy', armL: { a: 150, b: -10 }, armR: { a: 150, b: -10 } } },
  ];
  const pose = { ...livePose(t, keys), y: dadY };
  const face = liveFace(t, [[0, 'tired'], [14, 'worried'], [len - 34, 'shock'], [len - 14, 'happy']]);
  const j = joints(pose);
  const handL = { x: pose.x + j.armL.end.x * scale, y: dadY + j.armL.end.y * scale };
  const handR = { x: pose.x + j.armR.end.x * scale, y: dadY + j.armR.end.y * scale };
  const grip = clamp((t - 2) / 9);
  const armIn = easeOut(grip);
  const gloveY = lerp(-160, -44, armIn) + Math.sin(t * 0.1) * 3;
  const gL = { x: handL.x - 4, y: handL.y + gloveY };
  const gR = { x: handR.x + 4, y: handR.y + gloveY };
  const sun = 0.62 + up * 0.38;
  return (
    <CineStage t={t} len={len} p={p}>
      <g transform={liveCam(t, len, 960, 480, 1.0, 1.07, 4)}>
        <rect width={1920} height={960} fill="url(#cineDay)" />
        <circle cx={1420} cy={180} r={460} fill="url(#cineHeadlight)" opacity={sun} />
        <circle cx={1420} cy={180} r={90} fill="#FFF8DE" opacity={sun} />
        {/* snow walls of the shaft sliding downwards as he rises */}
        <g transform={`translate(0 ${up * 130})`}>
          <path d="M -100 -260 L 540 -260 Q 610 60 560 420 Q 500 700 600 1240 L -100 1240 Z" fill="#D2E7F6" />
          <path d="M -100 -260 L 450 -260 Q 510 80 462 420 Q 420 700 500 1240 L -100 1240 Z" fill="#A6C8E4" />
          <path d="M 2020 -260 L 1380 -260 Q 1310 60 1360 420 Q 1420 700 1320 1240 L 2020 1240 Z" fill="#D2E7F6" />
          <path d="M 2020 -260 L 1470 -260 Q 1410 80 1458 420 Q 1500 700 1420 1240 L 2020 1240 Z" fill="#A6C8E4" />
          {Array.from({ length: 30 }, (_, i) => (
            <path key={i} d={`M ${rnd(211, i) * 430 + 10} ${rnd(213, i) * 1180 - 120} l 34 -18 l 28 14 l -18 28 Z`} fill="#FFFFFF" opacity={0.34} />
          ))}
        </g>
        {/* the dark pocket beneath him, sinking away */}
        <path d={`M 530 1060 Q 600 800 720 ${Math.min(1080, dadY + 200)} Q 960 ${dadY + 150} 1200 ${Math.min(1080, dadY + 200)} Q 1320 800 1390 1060 Z`} fill="#0A1729" />
        <ellipse cx={960} cy={Math.min(1010, dadY + 190)} rx={360} ry={150} fill="url(#cineCool)" opacity={0.2} />
        {/* Dad, both arms stretched up, rising out of the hole */}
        <CineActor pose={{ ...pose, ...face }} look={CAST.dad} shadow={0} />
        {/* rescuers' arms come down from above the frame and lock onto his hands */}
        {[0, 1].map((i) => {
          const left = i === 0;
          const g = left ? gL : gR;
          const sx = g.x + (left ? -150 : 150);
          const d = `M ${sx} -90 Q ${sx + (left ? 20 : -20)} ${g.y * 0.55 - 30} ${g.x} ${g.y - 66}`;
          return (
            <g key={i}>
              <path d={d} stroke="#070A12" strokeWidth={102} fill="none" strokeLinecap="round" />
              <path d={d} stroke="#E9F1F5" strokeWidth={86} fill="none" strokeLinecap="round" />
              <path d={d} stroke="#B9CCD8" strokeWidth={20} fill="none" strokeLinecap="round" opacity={0.65} transform={`translate(${left ? -24 : 24} 0)`} />
              <circle cx={g.x} cy={g.y + 30} r={50} fill="#E8A05A" stroke="#070A12" strokeWidth={8} />
              <path d={`M ${g.x - 50} ${g.y + 30} Q ${g.x} ${g.y + 48} ${g.x + 50} ${g.y + 30}`} stroke="#070A12" strokeWidth={5} fill="none" opacity={0.45} />
              <CineHand x={g.x} y={g.y - 40} a={left ? 178 : 182} s={1.8} glove="#E8A05A" open={0.35} />
            </g>
          );
        })}
        {grip > 0.5 ? <g opacity={(grip - 0.5) * 0.8} style={{ mixBlendMode: 'screen' }}><circle cx={gL.x} cy={gL.y} r={100} fill="url(#cineLamp)" /><circle cx={gR.x} cy={gR.y} r={100} fill="url(#cineLamp)" /></g> : null}
        <Snow t={t} n={90} seed={31} wind={0.6} h={960} o={0.55} />
      </g>
    </CineStage>
  );
};

const MAP: Record<string, React.FC<any>> = {
  pass: ShotPass, cab: ShotCab, road: ShotRoad, seat: ShotSeat, tag: ShotTag,
  pocket: ShotPocket, diagram: ShotDiagram, crystals: ShotCrystals, layers: ShotLayers,
  brace: ShotBrace, mirror: ShotMirror, hold: ShotHoldMirror, aim: ShotAim,
  pole: ShotPole, shovels: ShotShovels, voice: ShotVoice, hole: ShotHole, pull: ShotPull,
};

export const PilotScene: React.FC<{ def: { scene: string; p: any; vo?: number }; t: number; len: number }> = ({ def, t, len }) => {
  const C = MAP[def.scene] ?? ShotPass;
  // t is the real clock since the cut; `vo` frames of establishing hold (no line yet) run before the scene's own
  // clock starts, so the scene plays on [0, voLen] with the authored beats and cards still landing on the voice.
  // During the pre-roll the scene clock is negative: poses hold their first key while cameras, snow and light drift.
  const vo = def.vo ?? 0;
  return <C t={t - vo} len={len - vo} p={{ ...(def.p ?? {}), __rt: t }} />;
};
