import React from 'react';
import { clamp, lerp, kf, easeOut, easeInOut, easeIn, camT, rnd, FONT, Hero, basePose, poseAt, faceAt, walkPose, LOOKS, type Pose } from '../../engine';
import { COL, DAD, LEO, SARAH, WrappedGift, ToyTrain, Snowfall, SnowChunks, Chip, BreathPuff, PineRow, mod } from './art';

type P = Record<string, any>;

// ---------- helpers ---------------------------------------------------------------------------------------------
const CrackWeb: React.FC<{ cx: number; cy: number; r: number; n?: number; seed?: number; o?: number; color?: string; w?: number }> = ({ cx, cy, r, n = 18, seed = 1, o = 0.9, color = '#DCEEFF', w = 3 }) => {
  const lines: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + rnd(seed, i) * 0.3;
    const len = r * (0.45 + rnd(seed + 2, i) * 0.75);
    const kink = (rnd(seed + 4, i) - 0.5) * 0.36;
    const mx = cx + Math.cos(a + kink * 0.4) * len * 0.55;
    const my = cy + Math.sin(a + kink * 0.4) * len * 0.55;
    const ex = cx + Math.cos(a + kink) * len;
    const ey = cy + Math.sin(a + kink) * len;
    lines.push(<path key={`l${i}`} d={`M ${cx} ${cy} L ${mx} ${my} L ${ex} ${ey}`} stroke={color} strokeWidth={w} fill="none" opacity={o * (0.45 + rnd(seed + 6, i) * 0.5)} strokeLinecap="round" />);
    if (i % 2 === 0) {
      const r1 = len * (0.42 + rnd(seed + 8, i) * 0.22), r2 = r1 + r * 0.16;
      const a0 = (i / n) * Math.PI * 2 + 0.1, a1 = ((i + 1) / n) * Math.PI * 2 + 0.1;
      lines.push(<path key={`c${i}`} d={`M ${cx + Math.cos(a0) * r1} ${cy + Math.sin(a0) * r1} L ${cx + Math.cos((a0 + a1) / 2) * r1 * 1.05} ${cy + Math.sin((a0 + a1) / 2) * r1 * 1.05} L ${cx + Math.cos(a1) * r2} ${cy + Math.sin(a1) * r2}`} stroke={color} strokeWidth={w * 0.7} fill="none" opacity={o * 0.4} strokeLinecap="round" />);
    }
  }
  return <g>{lines}</g>;
};

// ---------- the cab ---------------------------------------------------------------------------------------------
export const CabScene: React.FC<{ t: number; len: number; p: P }> = ({ t, len, p }) => {
  const view: string = p.view ?? 'drive';
  const outside: 'road' | 'snowwall' | 'dark' = p.outside ?? (['drive', 'gift', 'call', 'heater', 'wheel', 'panic'].includes(view) ? 'road' : 'snowwall');
  const cold = clamp(p.cold ?? (outside === 'road' ? 0 : 0.65));
  const prog = clamp(t / Math.max(1, len));
  const cracked = p.cracked ?? (outside === 'road' ? 0 : 0.7);
  const clock = p.clock ?? '2:00';
  const temp = p.temp ?? '72°';
  const phoneGlow = clamp(p.phoneGlow ?? (view === 'swipe' ? 1 : 0));
  const seatbelt = view === 'chest';

  // camera presets
  const camPreset: Record<string, { z: number; cx: number; cy: number }> = {
    drive: { z: 1.0, cx: 960, cy: 545 },
    heater: { z: 1.7, cx: 980, cy: 730 },
    gift: { z: 2.05, cx: 1490, cy: 735 },
    call: { z: 1.95, cx: 575, cy: 480 },
    wheel: { z: 2.0, cx: 585, cy: 700 },
    panic: { z: 1.9, cx: 560, cy: 500 },
    chest: { z: 2.0, cx: 550, cy: 650 },
    phoneReach: { z: 1.75, cx: 1030, cy: 840 },
    swipe: { z: 2.05, cx: 575, cy: 500 },
    push: { z: 1.55, cx: 410, cy: 570 },
    resolve: { z: 2.0, cx: 560, cy: 500 },
    torch: { z: 2.1, cx: 780, cy: 810 },
    dark: { z: 1.0, cx: 960, cy: 560 },
  };
  const preset = camPreset[view] ?? camPreset.drive;
  const cam = { z: p.z ?? preset.z, cx: p.cx ?? preset.cx, cy: p.cy ?? preset.cy };
  const z = cam.z;
  const shove = view === 'push' ? { x: Math.sin(t * 2.6) * 5, y: Math.cos(t * 3.1) * 3 } : { x: 0, y: 0 };

  // driving pose keys by view
  const base: Partial<Pose> = {
    x: 520, y: 860, scale: 1.5, yaw: 0.48, facing: 1, tilt: 0, headTilt: 0,
    armL: { a: 34, b: 30 }, armR: { a: 44, b: 22 }, legL: { a: 72, b: -66 }, legR: { a: 82, b: -72 },
    expr: 'neutral', look: 0.5, blink: 0,
  };
  let keys: { f: number; p: Partial<Pose>; ease?: (t: number) => number }[] = [
    { f: 0, p: { ...base } },
    { f: len, p: { ...base, tilt: 1, headTilt: Math.sin(t * 0.05) * 1.5 } },
  ];
  let rim = 'rimR';
  let bodyAnim = false;
  if (view === 'drive') {
    keys = [
      { f: 0, p: { ...base, headTilt: 0, expr: 'neutral' } },
      { f: Math.max(2, len - 8), p: { ...base, headTilt: 1.2, expr: 'neutral' } },
      { f: len, p: { ...base, headTilt: 2, expr: 'neutral' } },
    ];
  } else if (view === 'call') {
    keys = [
      { f: 0, p: { ...base, expr: 'happy', armL: { a: 150, b: 48 }, armR: { a: 46, b: 20 }, headTilt: -3 } },
      { f: len, p: { ...base, expr: 'happy', armL: { a: 150, b: 44 }, armR: { a: 46, b: 20 }, headTilt: -1 } },
    ];
  } else if (view === 'panic') {
    keys = [
      { f: 0, p: { ...base, expr: 'shock', tilt: -3, armL: { a: 14, b: 12 }, armR: { a: 18, b: 10 }, look: 0.3 } },
      { f: 8, p: { ...base, expr: 'shock', tilt: -12, armL: { a: -18, b: 24 }, armR: { a: 72, b: -34 }, look: 0.6, yaw: 0.36 }, ease: easeOut },
      { f: len, p: { ...base, expr: 'shock', tilt: -10, armL: { a: -22, b: 22 }, armR: { a: 68, b: -30 }, look: 0.5, yaw: 0.4 } },
    ];
  } else if (view === 'chest') {
    keys = [
      { f: 0, p: { ...base, expr: 'worried', tilt: 6, headTilt: 4, armL: { a: -14, b: 92 }, armR: { a: 34, b: 28 }, look: 0.2 } },
      { f: 10, p: { ...base, expr: 'worried', tilt: 8, headTilt: 5, armL: { a: -10, b: 104 }, armR: { a: 34, b: 28 }, look: 0.2 }, ease: easeOut },
      { f: len, p: { ...base, expr: 'worried', tilt: 7, headTilt: 3, armL: { a: -12, b: 96 }, armR: { a: 34, b: 28 } } },
    ];
  } else if (view === 'push') {
    keys = [
      { f: 0, p: { ...base, x: 550, tilt: -12, expr: 'worried', armL: { a: 82, b: 6 }, armR: { a: 34, b: 28 }, yaw: -0.55, look: -0.7 } },
      { f: 8, p: { ...base, x: 500 + Math.sin(t * 1.4) * 6, tilt: -24, expr: 'worried', armL: { a: 94, b: 4 }, armR: { a: 30, b: 40 }, yaw: -0.7, look: -0.8 } },
      { f: len, p: { ...base, x: 505, tilt: -22, expr: 'worried', armL: { a: 92, b: 4 }, armR: { a: 32, b: 36 }, yaw: -0.68, look: -0.8 } },
    ];
  } else if (view === 'resolve') {
    keys = [
      { f: 0, p: { ...base, expr: 'tired', tilt: 5, headTilt: 4, look: 0.2, armL: { a: 28, b: 44 }, armR: { a: 36, b: 30 } } },
      { f: 14, p: { ...base, expr: 'worried', tilt: 2, headTilt: 0, look: 0.45, armL: { a: 30, b: 38 }, armR: { a: 40, b: 24 } } },
      { f: 26, p: { ...base, expr: 'neutral', tilt: 0, headTilt: 0, look: 0.6, armL: { a: 32, b: 34 }, armR: { a: 44, b: 22 } } },
      { f: len, p: { ...base, expr: 'neutral', tilt: 0, headTilt: -1, look: 0.65, armL: { a: 32, b: 34 }, armR: { a: 44, b: 22 } } },
    ];
  } else if (view === 'torch') {
    keys = [
      { f: 0, p: { ...base, expr: 'worried', tilt: 10, armL: { a: 26, b: 50 }, armR: { a: 52, b: 32 } } },
      { f: 12, p: { ...base, expr: 'worried', tilt: 15, armL: { a: 20, b: 56 }, armR: { a: 70, b: 12 } }, ease: easeOut },
      { f: len, p: { ...base, expr: 'worried', tilt: 12, armL: { a: 22, b: 54 }, armR: { a: 64, b: 16 } } },
    ];
  } else if (view === 'swipe' || view === 'dark') {
    keys = [
      { f: 0, p: { ...base, expr: 'worried', tilt: 4, headTilt: 4, look: 0.35, armR: { a: 36, b: 48 }, armL: { a: 30, b: 42 } } },
      { f: len, p: { ...base, expr: 'worried', tilt: 5, headTilt: 5, look: 0.35, armR: { a: 38, b: 46 }, armL: { a: 30, b: 42 } } },
    ];
  } else if (view === 'heater' || view === 'gift' || view === 'wheel' || view === 'phoneReach') {
    keys = [{ f: 0, p: { ...base } }, { f: len, p: { ...base, tilt: 2 } }];
  } else {
    keys = [{ f: 0, p: { ...base } }, { f: len, p: { ...base } }];
  }
  const pose = poseAt(t, keys, { ...basePose, ...base });
  const face = faceAt(t, [[0, pose.expr]]);
  pose.expr = face.expr; pose.blink = face.blink;
  if (bodyAnim) pose.y += Math.sin(t * 0.5) * 2;

  const wheelRot = view === 'wheel' ? Math.sin(t * 2.4) * 46 + Math.sin(t * 1.1) * 16
    : view === 'panic' ? -52 + Math.sin(t * 2.2) * 8
    : view === 'push' ? Math.sin(t * 0.7) * 2
    : Math.sin(t * 0.08) * 3;
  const wheelShake = view === 'wheel' ? { x: Math.sin(t * 3.1) * 4, y: Math.cos(t * 2.7) * 3 } : view === 'panic' ? { x: Math.sin(t * 2.1) * 3, y: 0 } : { x: 0, y: 0 };

  const clockText = clock;
  const showGift = view !== 'chest' && view !== 'wheel' && view !== 'gift';
  const snowRoad = outside === 'road';
  const glassSrc = outside === 'snowwall' ? 'url(#sbSnowGrad)' : outside === 'dark' ? '#081226' : 'url(#sbSkyNight)';

  // dashboard vents heat shimmer positions
  const ventGlow = view === 'heater' ? 1 : 0.35;

  return (
    <g transform={`${camT(cam.cx, cam.cy, cam.z)} translate(${shove.x} ${shove.y})`}>
      {/* dark cab shell */}
      <rect x={-400} y={-400} width={2720} height={1900} fill="#070A13" />
      {/* DRIVER SIDE WINDOW slice */}
      <g>
        <path d="M -20 170 L 120 140 L 150 610 L -20 630 Z" fill={glassSrc} stroke="#1A1F2E" strokeWidth={18} />
        {outside === 'road' ? (
          <g>
            <rect x={-20} y={150} width={190} height={500} fill="url(#sbSkyNight)" />
            <Snowfall t={t} n={18} x0={-10} y0={170} w={150} h={440} wind={2} seed={71} o={0.9} streak />
          </g>
        ) : (
          <g>
            <rect x={-20} y={140} width={190} height={500} fill="url(#sbSnowGrad)" />
            <path d="M 20 180 Q 110 260 60 420 Q 130 500 90 620 L -20 620 L -20 170 Z" fill="#F0F8FF" opacity={0.7} />
            {cracked > 0 ? <CrackWeb cx={62} cy={390} r={130} n={12} seed={41} o={0.75 * cracked} /> : null}
          </g>
        )}
        <path d="M -20 170 L 120 140 L 150 610 L -20 630 Z" fill="none" stroke="#262D40" strokeWidth={12} />
      </g>
      {/* WINDSHIELD opening */}
      <clipPath id="cabWindClip"><path d="M 245 120 Q 960 42 1685 120 L 1790 648 Q 960 694 132 648 Z" /></clipPath>
      <g clipPath="url(#cabWindClip)">
        {outside === 'road' ? (
          <g>
            <rect x={100} y={20} width={1800} height={720} fill="url(#sbSkyNight)" />
            {/* far ridge in the storm */}
            <path d="M 80 430 Q 330 330 560 420 Q 760 350 1000 430 Q 1250 360 1460 430 Q 1680 370 1880 440 L 1880 760 L 80 760 Z" fill="#0B1730" />
            <PineRow y={452} from={90} to={640} n={7} s={0.72} seed={23} snow={0.45} dark />
            <PineRow y={468} from={1320} to={1870} n={6} s={0.78} seed={29} snow={0.45} dark />
            {/* headlight cones on the road ahead */}
            <path d="M 280 720 L 700 466 L 1240 466 L 1660 720 Z" fill="#2A3C5C" />
            <path d="M 490 720 L 850 476 L 1090 476 L 1430 720 Z" fill="#FFE3A6" opacity={0.22} />
            <path d="M 640 720 L 900 486 L 1020 486 L 1280 720 Z" fill="#FFF1C8" opacity={0.2} />
            <path d="M 930 486 L 900 720 M 1000 486 L 1030 720" stroke="#FFF0C0" strokeWidth={6} opacity={0.4} strokeDasharray="36 50" />
            <path d="M 760 490 L 760 720 M 1160 490 L 1160 720" stroke="#DDEBF8" strokeWidth={14} opacity={0.14} />
            {/* snow streaking at the glass */}
            <Snowfall t={t} n={70} x0={150} y0={60} w={1640} h={640} wind={2.6} seed={3} o={0.95} streak size={1.15} />
            <path d="M 180 560 Q 560 510 960 530 Q 1400 510 1760 566 L 1790 660 L 130 660 Z" fill="#DCEBF8" opacity={0.16} />
          </g>
        ) : outside === 'snowwall' ? (
          <g>
            <rect x={100} y={20} width={1800} height={720} fill="url(#sbSnowGrad)" />
            <path d="M 80 180 Q 360 80 660 220 Q 900 130 1220 240 Q 1520 140 1860 260 L 1860 720 L 80 720 Z" fill="#B9D4EC" />
            <path d="M 160 360 Q 420 260 700 380 Q 940 310 1240 420 Q 1510 340 1820 440 L 1820 720 L 140 720 Z" fill="#DCEBF8" />
            <path d="M 200 520 Q 520 420 860 540 Q 1200 470 1640 590 L 1780 720 L 180 720 Z" fill="#9CBEE0" opacity={0.8} />
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <ellipse key={i} cx={260 + i * 290} cy={170 + (i % 3) * 150} rx={200} ry={120} fill="#F2F9FF" opacity={0.35 + 0.15 * (i % 2)} filter="url(#sbBlur14)" />
            ))}
            {cold > 0.2 ? (
              <g opacity={0.5 + cold * 0.4}>
                {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                  <path key={i} d={`M ${140 + i * 220} 700 Q ${190 + i * 220} ${560 - (i % 3) * 34} ${250 + i * 220} 690`} stroke="#D7ECFA" strokeWidth={7} fill="none" opacity={0.35} strokeLinecap="round" />
                ))}
              </g>
            ) : null}
          </g>
        ) : (
          <g>
            <rect x={100} y={20} width={1800} height={720} fill="#081226" />
            <Snowfall t={t} n={16} x0={150} y0={60} w={1640} h={600} wind={0.8} seed={5} o={0.3} />
          </g>
        )}
        {/* wipers */}
        {outside === 'road' ? (
          <g>
            {[0, 1].map((k) => {
              const ang = -74 + (Math.sin(t * 0.28 + k * 2.4) * 0.5 + 0.5) * 56;
              return (
                <g key={k} transform={`translate(${k ? 1170 : 690} 690) rotate(${ang})`}>
                  <line x1={0} y1={0} x2={0} y2={-210} stroke="#0A0D15" strokeWidth={12} strokeLinecap="round" />
                  <line x1={-70} y1={-210} x2={70} y2={-210} stroke="#0A0D15" strokeWidth={15} strokeLinecap="round" />
                </g>
              );
            })}
          </g>
        ) : null}
        {/* glass web from the crash */}
        {cracked > 0.05 ? (
          <g opacity={cracked}>
            <CrackWeb cx={420} cy={380} r={320} n={24} seed={13} o={0.8} w={3.5} />
            <CrackWeb cx={1480} cy={420} r={250} n={18} seed={17} o={0.65} w={3} />
            <path d="M 1030 210 L 1120 320 L 1074 400 L 1170 520" stroke="#E8F5FF" strokeWidth={4} fill="none" opacity={0.55} />
          </g>
        ) : null}
        {/* frost corners */}
        {cold > 0.15 ? (
          <g opacity={cold}>
            {[[150, 130, 1, 1], [1770, 130, -1, 1], [150, 630, 1, -1], [1770, 630, -1, -1]].map(([x, y, sx, sy], i) => (
              <path key={i} d={`M ${x} ${y} q ${90 * sx} ${10 * sy} ${130 * sx} ${74 * sy} q ${-18 * sx} ${34 * sy} ${-64 * sx} ${40 * sy} q ${-26 * sx} ${-8 * sy} ${-38 * sx} ${-40 * sy} q ${-10 * sx} ${-18 * sy} ${-46 * sx} ${-28 * sy} Z`} fill="#E4F3FF" opacity={0.5} filter="url(#sbBlur2)" />
            ))}
          </g>
        ) : null}
        {/* cold blue grade */}
        {cold > 0 ? <rect x={100} y={20} width={1800} height={720} fill="#3E7BC0" opacity={0.16 * cold} /> : null}
      </g>
      {/* windshield frame + roof + pillars */}
      <path d="M 225 132 Q 960 48 1705 132 L 1722 168 Q 960 88 208 168 Z" fill="#121725" />
      <path d="M 245 120 Q 960 42 1685 120 L 1690 102 Q 960 22 240 102 Z" fill="#242B3D" />
      <path d="M 170 660 L 250 110 L 90 110 L -20 640 Z" fill="#10131F" />
      <path d="M 1695 660 L 1690 118 L 1850 60 L 1880 640 Z" fill="#10131F" />
      <path d="M 250 120 L 170 656" stroke="#2D364B" strokeWidth={6} opacity={0.7} />
      {/* rear-view mirror + swinging tree */}
      <g transform="translate(980 172)">
        <rect x={-108} y={-34} width={216} height={74} rx={26} fill="#0B0E18" stroke="#2F3950" strokeWidth={5} />
        <rect x={-86} y={-22} width={172} height={50} rx={16} fill="#1D3550" opacity={0.65} />
        <line x1={0} y1={36} x2={Math.sin(t * 0.09) * 14} y2={108} stroke="#56708C" strokeWidth={3} />
        <g transform={`translate(${Math.sin(t * 0.09) * 14} 120) rotate(${Math.sin(t * 0.09) * 14})`}>
          <path d="M 0 -16 L 16 12 L 0 6 L -16 12 Z" fill="#4F8E6B" />
        </g>
      </g>
      {/* DASHBOARD */}
      <path d="M -40 672 Q 460 612 960 640 Q 1440 610 1960 668 L 1960 1120 L -40 1120 Z" fill="#161A28" />
      <path d="M -40 672 Q 460 612 960 640 Q 1440 610 1960 668 L 1960 704 Q 1440 650 960 678 Q 460 652 -40 712 Z" fill="#343D54" />
      <path d="M -40 698 Q 460 638 960 664 Q 1440 638 1960 692" stroke="#52627E" strokeWidth={5} fill="none" opacity={0.55} />
      <path d="M -40 840 Q 460 780 960 806 Q 1440 780 1960 834 L 1960 890 Q 1440 832 960 860 Q 460 834 -40 894 Z" fill="#0F1320" opacity={0.6} />
      {/* passenger-side dash: vents, glovebox seam, air freshener */}
      <g>
        <rect x={1470} y={716} width={228} height={54} rx={16} fill="#0B0F1A" stroke="#3A4560" strokeWidth={4} />
        {[0, 1, 2, 3].map((i) => <rect key={i} x={1492} y={726 + i * 10} width={184} height={4} rx={2} fill="#2A3348" />)}
        <path d="M 1160 860 Q 1500 832 1880 880" stroke="#2A3247" strokeWidth={5} fill="none" />
        <rect x={1660} y={904} width={42} height={7} rx={3.5} fill="#4B5B76" />
        {/* passenger air vent left of seat */}
        <rect x={1180} y={726} width={118} height={48} rx={14} fill="#0B0F1A" stroke="#3A4560" strokeWidth={4} />
      </g>
      {/* instrument cluster behind wheel */}
      <g transform="translate(560 690)">
        <rect x={-190} y={-86} width={380} height={172} rx={34} fill="#090D17" stroke="#2B344B" strokeWidth={5} />
        {[-110, 96].map((cx, i) => (
          <g key={i} transform={`translate(${cx} 6)`}>
            <circle r={64} fill="#0D1320" stroke="#3A4763" strokeWidth={5} />
            {Array.from({ length: 9 }).map((_, k) => {
              const a = (k / 8) * Math.PI * 1.5 + Math.PI * 0.75;
              return <line key={k} x1={Math.cos(a) * 46} y1={Math.sin(a) * 46} x2={Math.cos(a) * 56} y2={Math.sin(a) * 56} stroke={i === 0 ? '#FFB15A' : '#7FD4FF'} strokeWidth={4} strokeLinecap="round" opacity={0.8} />;
            })}
            <line x1={0} y1={0} x2={Math.cos(Math.PI * 0.75 + (i === 0 ? 0.55 : 0.95) + Math.sin(t * 0.12) * 0.04) * 44} y2={Math.sin(Math.PI * 0.75 + (i === 0 ? 0.55 : 0.95)) * 44} stroke={i === 0 ? '#FFB15A' : '#7FD4FF'} strokeWidth={6} strokeLinecap="round" />
            <circle r={8} fill="#56657E" />
          </g>
        ))}
        <rect x={-50} y={-34} width={100} height={54} rx={10} fill="#05080F" stroke="#2B344B" strokeWidth={3} />
        <text x={0} y={2} textAnchor="middle" fontFamily={FONT.ui} fontSize={27} fill={COL.warm}>{clockText}</text>
        <text x={0} y={30} textAnchor="middle" fontFamily={FONT.ui} fontSize={19} fill={COL.cream} opacity={0.65}>AM</text>
      </g>
      {/* centre stack: vents + screen + knobs */}
      <g transform="translate(960 790)">
        <rect x={-170} y={-70} width={340} height={300} rx={28} fill="#0E1320" stroke="#2E3850" strokeWidth={5} />
        <rect x={-142} y={-42} width={128} height={48} rx={12} fill="#070A12" stroke="#39445E" strokeWidth={4} />
        {[0, 1, 2].map((i) => <rect key={i} x={-130} y={-33 + i * 10} width={104} height={4} rx={2} fill="#2D374D" />)}
        <rect x={14} y={-42} width={128} height={48} rx={12} fill="#070A12" stroke="#39445E" strokeWidth={4} />
        {[0, 1, 2].map((i) => <rect key={i} x={26} y={-33 + i * 10} width={104} height={4} rx={2} fill="#2D374D" />)}
        <rect x={-136} y={28} width={272} height={94} rx={14} fill="#08101C" stroke="#2F405C" strokeWidth={4} />
        <text x={-116} y={64} fontFamily={FONT.ui} fontSize={22} fill={COL.cyan} opacity={outside === 'road' ? 0.9 : 0.55}>{outside === 'road' ? 'OUTSIDE 19°F' : 'EXT −4°F'}</text>
        <text x={-116} y={98} fontFamily={FONT.ui} fontSize={22} fill={COL.warm} opacity={0.9}>{`CABIN ${temp}`}</text>
        <circle cx={-108} cy={164} r={28} fill="#1B2234" stroke="#4A5876" strokeWidth={5} />
        <circle cx={-108 + Math.cos(-0.8) * 17} cy={164 + Math.sin(-0.8) * 17} r={5} fill={COL.warm} />
        <circle cx={0} cy={164} r={28} fill="#1B2234" stroke="#4A5876" strokeWidth={5} />
        <circle cx={0} cy={164 - 16} r={5} fill={COL.cyan} />
        <circle cx={108} cy={164} r={28} fill="#1B2234" stroke="#4A5876" strokeWidth={5} />
        <path d="M 108 150 L 108 166 M 108 178 L 108 186" stroke={COL.warm} strokeWidth={5} strokeLinecap="round" />
      </g>
      {/* heat shimmer at vents when warm */}
      {outside === 'road' && view !== 'gift' ? (
        <g opacity={ventGlow * 0.55}>
          {[0, 1, 2, 3, 4].map((i) => (
            <path key={i} d={`M ${856 + i * 16} ${738 - mod(t * 2 + i * 9, 42)} q 8 -16 0 -30 q -8 -14 0 -28`} stroke="#FFD79A" strokeWidth={4} fill="none" opacity={0.45} strokeLinecap="round" />
          ))}
          {[0, 1, 2, 3].map((i) => (
            <path key={`b${i}`} d={`M ${1090 + i * 14} ${734 - mod(t * 2 + i * 11, 40)} q 8 -16 0 -30 q -8 -14 0 -28`} stroke="#FFD79A" strokeWidth={4} fill="none" opacity={0.4} strokeLinecap="round" />
          ))}
        </g>
      ) : null}
      {/* passenger seat + gift */}
      <g>
        <path d="M 1330 1120 L 1350 760 Q 1370 650 1460 640 L 1560 640 Q 1650 650 1670 770 L 1700 1120 Z" fill="#0E1220" />
        <path d="M 1310 980 Q 1380 900 1510 904 Q 1640 908 1720 990 L 1740 1120 L 1290 1120 Z" fill="#191E30" />
        <path d="M 1400 660 Q 1500 620 1600 660 L 1620 760 Q 1500 720 1380 770 Z" fill="#151A2B" />
        {showGift && view !== 'gift' ? <WrappedGift x={1500} y={716 + Math.sin(t * 0.07) * 1.5} s={1.08} rot={-3} /> : null}
      </g>
      {/* cold breath haze when freezing */}
      {cold > 0.3 ? <ellipse cx={1060} cy={360} rx={720} ry={300} fill="#9AC8F0" opacity={0.08} filter="url(#sbBlur24)" /> : null}
      {/* DAD behind the wheel */}
      <Hero look={DAD} pose={pose} rimId={rim} shadow={0} />
      {/* driver seat back hint */}
      <path d="M 300 900 Q 330 620 480 610 L 560 620 Q 470 700 470 930 Z" fill="#0C101C" opacity={0.8} />
      {/* seatbelt across chest (only in chest close-up is it prominent, but always present) */}
      <g opacity={seatbelt ? 1 : 0.75}>
        <path d="M 610 668 L 470 900 L 490 936 L 648 672 Z" fill="#0D111C" opacity={0.92} />
        <path d="M 614 672 L 476 906" stroke="#3B4763" strokeWidth={5} opacity={0.8} />
        <rect x={546} y={790} width={30} height={40} rx={8} fill="#6F819C" transform="rotate(29 560 810)" />
        <circle cx={560} cy={810} r={6} fill="#FF5A4A" />
      </g>
      {/* STEERING WHEEL */}
      <g transform={`translate(${560 + wheelShake.x} ${718 + wheelShake.y})`}>
        <ellipse cx={0} cy={10} rx={214} ry={152} fill="none" stroke="#080B13" strokeWidth={32} />
        <ellipse cx={0} cy={10} rx={214} ry={152} fill="none" stroke="#2C354A" strokeWidth={13} />
        <ellipse cx={0} cy={4} rx={214} ry={152} fill="none" stroke="#637590" strokeWidth={3} opacity={0.5} />
        <g transform={`rotate(${wheelRot})`}>
          <path d="M -196 10 L -56 10 M 196 10 L 56 10 M 0 20 L 0 154" stroke="#1B2233" strokeWidth={30} strokeLinecap="round" />
          <path d="M -196 8 L -56 8 M 196 8 L 56 8" stroke="#43506A" strokeWidth={10} strokeLinecap="round" />
          <ellipse cx={0} cy={14} rx={74} ry={58} fill="#1A2031" stroke="#4B5A77" strokeWidth={6} />
          <path d="M -26 14 Q 0 -8 26 14" stroke={COL.warm} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.75} />
          <circle cx={-40} cy={-8} r={6} fill={COL.cyan} opacity={0.6} />
        </g>
      </g>
      {/* hands over the rim */}
      {view !== 'wheel' && view !== 'panic' ? (
        <g>
          <g transform={`translate(${392 + wheelShake.x} ${640 + wheelShake.y}) rotate(-34)`}>
            <ellipse cx={0} cy={0} rx={40} ry={32} fill={DAD.hand} stroke={DAD.line} strokeWidth={6} />
            <path d="M -32 14 Q -52 34 -20 36" stroke={DAD.jacket} strokeWidth={34} fill="none" strokeLinecap="round" />
            <path d="M -12 -18 Q 2 -6 -12 6 M 8 -18 Q 22 -6 8 6" stroke={DAD.line} strokeWidth={4} fill="none" opacity={0.5} strokeLinecap="round" />
          </g>
          <g transform={`translate(${728 + wheelShake.x} ${668 + wheelShake.y}) rotate(32)`}>
            <ellipse cx={0} cy={0} rx={40} ry={32} fill={DAD.hand} stroke={DAD.line} strokeWidth={6} />
            <path d="M 32 14 Q 52 34 20 36" stroke={DAD.jacket} strokeWidth={34} fill="none" strokeLinecap="round" />
            <path d="M -8 -18 Q -22 -6 -8 6 M 12 -18 Q -2 -6 12 6" stroke={DAD.line} strokeWidth={4} fill="none" opacity={0.5} strokeLinecap="round" />
          </g>
        </g>
      ) : null}
      {/* view-specific inserts */}
      {view === 'heater' ? (
        <g>
          <ellipse cx={970} cy={690} rx={380} ry={180} fill="url(#sbWarmGlow)" opacity={0.35} />
          <g transform="translate(1210 742) rotate(8)">
            <ellipse cx={0} cy={0} rx={38} ry={30} fill={DAD.hand} stroke={DAD.line} strokeWidth={6} />
            <path d="M 34 12 Q 58 30 34 44" stroke={DAD.jacket} strokeWidth={36} fill="none" strokeLinecap="round" />
          </g>
        </g>
      ) : null}
      {view === 'gift' ? (
        <g>
          <WrappedGift x={1490} y={706} s={1.62} rot={-3} />
          {/* dad's hand reaching over to steady the box */}
          <g transform="translate(1330 800) rotate(34)">
            <ellipse cx={0} cy={0} rx={44} ry={34} fill={DAD.hand} stroke={DAD.line} strokeWidth={6} />
            <path d="M -34 18 Q -58 46 -14 50" stroke={DAD.jacket} strokeWidth={40} fill="none" strokeLinecap="round" />
          </g>
          <circle cx={1450} cy={610} r={130} fill="url(#sbWarmGlow)" opacity={0.28} />
        </g>
      ) : null}
      {view === 'wheel' ? (
        <g>
          {/* two hands trying to grab a wheel that has gone light */}
          <g transform={`translate(${382 + Math.sin(t * 2.1) * 3} ${642 + Math.cos(t * 3) * 3}) rotate(-30)`}>
            <ellipse cx={0} cy={0} rx={40} ry={32} fill={DAD.hand} stroke={DAD.line} strokeWidth={6} />
            <path d="M -30 16 Q -54 38 -18 40" stroke={DAD.jacket} strokeWidth={36} fill="none" strokeLinecap="round" />
          </g>
          <g transform={`translate(${738 + Math.sin(t * 2.4) * 3} ${656 + Math.cos(t * 2.7) * 3}) rotate(30)`}>
            <ellipse cx={0} cy={0} rx={40} ry={32} fill={DAD.hand} stroke={DAD.line} strokeWidth={6} />
            <path d="M 30 16 Q 54 38 18 40" stroke={DAD.jacket} strokeWidth={36} fill="none" strokeLinecap="round" />
          </g>
          {/* amber warning triangle on cluster */}
          <g transform="translate(684 650)">
            <path d="M 0 -24 L 26 20 L -26 20 Z" fill={COL.warm} opacity={mod(t, 14) < 8 ? 0.95 : 0.4} />
            <rect x={-3} y={-6} width={6} height={16} fill="#1B130A" />
            <circle cx={0} cy={15} r={4} fill="#1B130A" />
          </g>
        </g>
      ) : null}
      {view === 'call' ? (
        <g>
          {/* phone held to his ear, Sarah on the line */}
          <g transform="translate(438 512) rotate(-16)">
            <rect x={-34} y={-92} width={68} height={160} rx={18} fill="#0B0F1B" stroke="#3E4B66" strokeWidth={5} />
            <rect x={-24} y={-76} width={48} height={122} rx={10} fill="#1E426A" />
            <circle cx={0} cy={48} r={7} fill="none" stroke="#536481" strokeWidth={3} />
          </g>
          <g transform="translate(374 600) rotate(18)">
            <ellipse cx={0} cy={0} rx={42} ry={34} fill={DAD.hand} stroke={DAD.line} strokeWidth={6} />
            <path d="M -10 34 L -46 92" stroke={DAD.jacket} strokeWidth={40} fill="none" strokeLinecap="round" />
          </g>
          <Chip x={1440} y={200} text="SARAH · ON CALL" color="#5BE08A" size={24} o={0.9} />
        </g>
      ) : null}
      {view === 'panic' && cracked < 0.3 ? (
        <g opacity={0.45}>
          {[0, 1, 2].map((i) => <path key={i} d={`M ${300 + i * 24} ${430 + i * 22} q 42 -22 84 0`} stroke="#DDEBF8" strokeWidth={6} fill="none" strokeLinecap="round" />)}
        </g>
      ) : null}
      {view === 'phoneReach' ? (
        <g>
          {/* phone on the rubber floor mat, screen glowing up */}
          <g transform="translate(1010 884) rotate(-14)">
            <ellipse cx={0} cy={0} rx={130} ry={110} fill="url(#sbCoolGlow)" opacity={0.85} />
            <rect x={-52} y={-92} width={104} height={180} rx={20} fill="#080C15" stroke="#4F6482" strokeWidth={5} />
            <rect x={-40} y={-76} width={80} height={144} rx={10} fill="#8AD4FF" />
            <rect x={-40} y={-76} width={80} height={144} rx={10} fill="#163A60" opacity={0.35} />
            <text x={0} y={-34} textAnchor="middle" fontFamily={FONT.ui} fontSize={25} fill="#F6EFE3">2:07</text>
            <text x={0} y={8} textAnchor="middle" fontFamily={FONT.ui} fontSize={15} fill="#CFE9FF">12%</text>
            <circle cx={4} cy={42} r={14} fill="#E2A77C" />
            <path d="M -8 58 Q 4 40 16 58 Z" fill="#7D3F47" />
          </g>
          {/* reaching arm from driver's seat */}
          <g transform={`translate(${lerp(730, 900, easeOut(clamp(t / 18)))} ${lerp(880, 920, easeOut(clamp(t / 18)))}) rotate(${lerp(38, 12, easeOut(clamp(t / 18)))})`}>
            <path d="M -220 0 L -10 0" stroke={DAD.jacket} strokeWidth={78} strokeLinecap="round" />
            <path d="M -220 0 L -10 0" stroke={DAD.jacketShade} strokeWidth={26} strokeLinecap="round" opacity={0.5} />
            <ellipse cx={24} cy={0} rx={52} ry={40} fill={DAD.hand} stroke={DAD.line} strokeWidth={6} />
            <path d="M 56 -18 Q 88 -24 84 4 Q 60 16 42 8" stroke={DAD.hand} strokeWidth={22} fill="none" />
          </g>
        </g>
      ) : null}
      {view === 'swipe' || (phoneGlow > 0 && view !== 'phoneReach') ? (
        <g>
          <ellipse cx={720} cy={760} rx={360} ry={250} fill="url(#sbCoolGlow)" opacity={0.72 * phoneGlow} />
          <g transform="translate(735 820) rotate(-12)">
            <rect x={-50} y={-98} width={100} height={188} rx={20} fill="#070B14" stroke="#6F8FB4" strokeWidth={5} />
            <rect x={-38} y={-82} width={76} height={150} rx={10} fill="#BFE8FF" opacity={0.92} />
            <text x={0} y={-20} textAnchor="middle" fontFamily={FONT.ui} fontSize={20} fill="#0C223A">911</text>
            <rect x={-28} y={2} width={56} height={8} rx={4} fill="#0C223A" opacity={0.5} />
            <circle cx={0} cy={42} r={22} fill="#E6534B" />
            <path d="M -8 36 q 8 14 16 0" stroke="#FFF" strokeWidth={4} fill="none" strokeLinecap="round" />
          </g>
          <g transform="translate(790 824) rotate(14)">
            <ellipse cx={0} cy={0} rx={30} ry={40} fill={DAD.hand} stroke={DAD.line} strokeWidth={5} />
            <path d="M 24 22 Q 64 52 30 76" stroke={DAD.jacket} strokeWidth={38} fill="none" strokeLinecap="round" />
          </g>
        </g>
      ) : null}
      {view === 'chest' ? (
        <g>
          <ellipse cx={560} cy={720} rx={220} ry={170} fill="url(#sbWarmGlow)" opacity={0.35} />
          {/* small strain marks at the belt */}
          <path d="M 500 700 l -22 -10 M 490 726 l -26 2 M 510 756 l -20 14" stroke="#FF9B6A" strokeWidth={6} strokeLinecap="round" opacity={mod(t, 20) < 12 ? 0.8 : 0.35} />
          <g transform="translate(512 768) rotate(36)">
            <ellipse cx={0} cy={0} rx={42} ry={34} fill={DAD.hand} stroke={DAD.line} strokeWidth={6} />
            <path d="M 30 18 Q 62 44 24 58" stroke={DAD.jacket} strokeWidth={40} fill="none" strokeLinecap="round" />
            <path d="M -14 -14 Q 0 -2 -14 12" stroke={DAD.line} strokeWidth={4} fill="none" opacity={0.45} strokeLinecap="round" />
          </g>
        </g>
      ) : null}
      {view === 'torch' ? (
        <g>
          {/* metal flashlight on the seat edge, picked up */}
          <g transform={`translate(${lerp(900, 840, easeOut(clamp(t / 14)))} ${lerp(846, 806, easeOut(clamp(t / 14)))}) rotate(${lerp(-14, -36, easeOut(clamp(t / 14)))})`}>
            <rect x={-110} y={-22} width={220} height={44} rx={14} fill="#273349" stroke="#0C1018" strokeWidth={6} />
            <rect x={-132} y={-28} width={48} height={56} rx={12} fill="#536781" stroke="#0C1018" strokeWidth={6} />
            <rect x={52} y={-27} width={64} height={54} rx={10} fill="#7F96B2" opacity={0.6} />
            <line x1={-56} y1={-22} x2={-56} y2={22} stroke="#0E131E" strokeWidth={8} />
            <circle cx={-108} cy={0} r={10} fill={COL.warm} opacity={0.5 + 0.3 * Math.sin(t * 0.4)} />
          </g>
          <g transform={`translate(${lerp(760, 700, easeOut(clamp(t / 14)))} ${lerp(900, 862, easeOut(clamp(t / 14)))}) rotate(16)`}>
            <ellipse cx={0} cy={0} rx={46} ry={36} fill={DAD.hand} stroke={DAD.line} strokeWidth={6} />
            <path d="M -34 20 Q -66 50 -24 62" stroke={DAD.jacket} strokeWidth={44} fill="none" strokeLinecap="round" />
          </g>
          <circle cx={850} cy={790} r={130} fill="url(#sbWarmGlow)" opacity={0.25} />
        </g>
      ) : null}
      {/* cold blue wash + darkness around the edges */}
      {cold > 0 ? <rect x={-300} y={-200} width={2520} height={1600} fill="#1C4F8A" opacity={0.12 * cold} /> : null}
      <rect x={-300} y={-200} width={2520} height={1600} fill="url(#sbWarmGlow)" opacity={outside === 'road' ? 0.11 : 0.05} />
      {/* breath plume in close-ups */}
      {['push', 'resolve', 'dark', 'chest', 'swipe'].includes(view) ? (
        <g>
          <BreathPuff x={pose.x + 70} y={pose.y - 250} t={t} o={0.34} scale={0.8} />
        </g>
      ) : null}
    </g>
  );
};

// ---------- the cracked side window -----------------------------------------------------------------------------
export const SideWindowScene: React.FC<{ t: number; len: number; p: P }> = ({ t, len, p }) => {
  const hitAt = p.hitAt ?? Math.round(len * 0.42);
  const hitDone = t >= hitAt;
  const hit = clamp((t - hitAt + 1) / 4);
  const wind = clamp(1 - Math.abs(t - hitAt) / 5); // wind-up -> strike
  const swing = hitDone ? 1 : easeIn(wind);
  const holeR = hitDone ? lerp(0, 120, easeOut(clamp((t - hitAt) / 8))) : 0;
  const cam = { z: p.z ?? 1, cx: p.cx ?? 960, cy: p.cy ?? 540 };
  const sh = hitDone && t < hitAt + 8 ? { x: Math.sin(t * 4.2) * 13 * (1 - (t - hitAt) / 8), y: Math.cos(t * 5.1) * 9 * (1 - (t - hitAt) / 8) } : { x: 0, y: 0 };
  return (
    <g transform={`${camT(cam.cx, cam.cy, cam.z)} translate(${sh.x} ${sh.y})`}>
      <rect x={-400} y={-400} width={2720} height={1900} fill="#070B15" />
      {/* the window opening, packed snow pressed hard against the glass */}
      <clipPath id="sideWinClip"><rect x={170} y={120} width={1580} height={740} rx={80} /></clipPath>
      <g clipPath="url(#sideWinClip)">
        <rect x={150} y={100} width={1620} height={780} fill="url(#sbSnowGrad)" />
        <path d="M 120 260 Q 430 140 760 290 Q 1020 190 1320 320 Q 1560 240 1820 350 L 1820 900 L 120 900 Z" fill="#BCD7EF" />
        <path d="M 160 480 Q 480 360 780 500 Q 1080 410 1380 540 Q 1620 460 1800 560 L 1800 900 L 160 900 Z" fill="#DDEBF8" />
        <path d="M 150 680 Q 520 560 880 700 Q 1190 620 1540 730 Q 1700 690 1820 740 L 1820 900 L 150 900 Z" fill="#A7C7E5" />
        <ellipse cx={520} cy={380} rx={280} ry={160} fill="#F4FAFF" opacity={0.35} filter="url(#sbBlur14)" />
        <ellipse cx={1390} cy={420} rx={260} ry={180} fill="#F4FAFF" opacity={0.28} filter="url(#sbBlur14)" />
        {/* thick snow pressing right on the glass */}
        <path d="M 170 640 Q 420 560 720 660 Q 1020 590 1310 690 Q 1530 630 1750 700 L 1750 880 L 170 880 Z" fill="#EFF8FF" opacity={0.85} />
        {/* frost ferns on the inside */}
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <g key={i} transform={`translate(${220 + i * 205} ${150 + (i % 2) * 40})`} opacity={0.45}>
            <path d="M 0 0 L 0 150 M 0 30 L -42 66 M 0 30 L 42 66 M 0 70 L -48 110 M 0 70 L 48 110 M 0 108 L -34 140 M 0 108 L 34 140" stroke="#F2FAFF" strokeWidth={4} strokeLinecap="round" />
          </g>
        ))}
        {/* crack web before and after */}
        <g opacity={hitDone ? 0.55 : 1}>
          <CrackWeb cx={1180} cy={430} r={hitDone ? 470 : 420} n={30} seed={9} o={0.85} w={4} />
          <CrackWeb cx={640} cy={560} r={240} n={16} seed={15} o={0.55} w={3} />
        </g>
        {/* the smashed hole and bursting snow */}
        {hitDone ? (
          <g>
            <circle cx={1180} cy={430} r={holeR + 24} fill="#F4FAFF" opacity={0.9} />
            <circle cx={1180} cy={430} r={holeR} fill="#223E62" opacity={0.55} />
            <circle cx={1180} cy={430} r={holeR * 0.72} fill="#0C1528" />
            <SnowChunks t={t - hitAt} x={1180} y={430} w={380} n={30} seed={33} o={1} fall={260} />
            {Array.from({ length: 14 }).map((_, i) => {
              const a = (i / 14) * Math.PI * 2 + 0.2;
              const d = 40 + easeOut(clamp((t - hitAt) / 10)) * (70 + (i % 4) * 24);
              return <path key={i} d={`M ${1180 + Math.cos(a) * d} ${430 + Math.sin(a) * d} l ${Math.cos(a) * 34} ${Math.sin(a) * 34} l ${-Math.cos(a + 0.5) * 18} ${-Math.sin(a + 0.5) * 18} Z`} fill="#E9F6FF" opacity={clamp(1 - (t - hitAt) / 22)} />;
            })}
          </g>
        ) : null}
        {/* white snow light wash from window */}
        <ellipse cx={960} cy={440} rx={780} ry={360} fill="#BFE2FF" opacity={0.1} />
      </g>
      {/* car door frame */}
      <rect x={170} y={120} width={1580} height={740} rx={80} fill="none" stroke="#10141F" strokeWidth={70} />
      <rect x={204} y={154} width={1512} height={672} rx={56} fill="none" stroke="#303B52" strokeWidth={9} opacity={0.8} />
      <path d="M 140 882 L 1780 882 L 1920 1080 L -80 1080 Z" fill="#0A0E18" />
      <path d="M 80 900 Q 960 842 1840 900" stroke="#2B3348" strokeWidth={10} fill="none" />
      <path d="M 1300 886 L 1390 1080" stroke="#242C40" strokeWidth={8} opacity={0.7} />
      {/* flashlight arm, entering from the right */}
      <g transform={`translate(${lerp(1470, 1280, swing)} ${lerp(810, 560, swing)}) rotate(${lerp(38, -22, swing)})`}>
        <path d="M 0 0 L 170 90" stroke={DAD.jacket} strokeWidth={92} strokeLinecap="round" />
        <path d="M 0 0 L 170 90" stroke={DAD.jacketShade} strokeWidth={28} strokeLinecap="round" opacity={0.5} />
        <ellipse cx={-24} cy={-14} rx={52} ry={42} fill={DAD.hand} stroke={DAD.line} strokeWidth={6} />
        <g transform="translate(-102 -38) rotate(-78)">
          <rect x={-110} y={-24} width={220} height={48} rx={14} fill="#2B3850" stroke="#0B0F18" strokeWidth={6} />
          <rect x={-136} y={-30} width={52} height={60} rx={12} fill="#6F86A2" stroke="#0B0F18" strokeWidth={6} />
          <rect x={44} y={-29} width={70} height={58} rx={10} fill="#93AAC5" opacity={0.6} />
          <line x1={-58} y1={-24} x2={-58} y2={24} stroke="#0E131E" strokeWidth={8} />
        </g>
      </g>
      {/* impact flash and glass shards in front */}
      {hitDone && t < hitAt + 20 ? (
        <g>
          <circle cx={1180} cy={430} r={170 + (t - hitAt) * 18} fill="#EAF7FF" opacity={clamp(0.55 - (t - hitAt) / 24)} filter="url(#sbBlur14)" />
          {Array.from({ length: 18 }).map((_, i) => {
            const a = (i / 18) * Math.PI * 2;
            const dt = t - hitAt;
            const x = 1180 + Math.cos(a) * (80 + dt * 24) + Math.sin(i) * 20;
            const y = 430 + Math.sin(a) * (80 + dt * 24) + dt * dt * 0.9;
            return <path key={i} d={`M ${x} ${y} l 18 6 l -8 16 Z`} fill="#DDF2FF" opacity={clamp(1 - dt / 24)} />;
          })}
        </g>
      ) : null}
      {/* cold light on the frame */}
      <rect x={-300} y={-200} width={2520} height={1600} fill="#245C9E" opacity={0.07} />
    </g>
  );
};

// ---------- the phone UI ----------------------------------------------------------------------------------------
export const PhoneScene: React.FC<{ t: number; len: number; p: P }> = ({ t, len, p }) => {
  const mode: string = p.mode ?? 'lock';
  const zoom = p.zoom ?? 1.18;
  const prog = clamp(t / Math.max(1, len));
  const tilt = p.tilt ?? -3;
  const drain = mode === 'drain' ? easeInOut(clamp((t - 6) / Math.max(1, len * 0.62))) : 0;
  const batt = mode === 'lock' ? 12 : mode === 'dial' ? 12 : mode === 'drain' ? Math.max(0, Math.round(12 * (1 - drain))) : 0;
  const black = mode === 'black' || (mode === 'drain' && drain >= 0.985);
  const screenBright = mode === 'drain' ? 1 - clamp((drain - 0.8) / 0.2) : 1;
  const frost = mode === 'drain' ? 0.25 + drain * 0.75 : mode === 'black' ? 1 : 0.12;
  const thumb = mode === 'dial' ? 1 : 0;
  const press = mode === 'dial' ? (Math.sin(t * 0.25) * 0.5 + 0.5) * 0.5 + 0.5 : 0;
  const sigBar = mode === 'dial' ? (mod(t, 26) < 16 ? 1 : 0.3) : 1;

  // phone body
  const W = 640, H = 1010, X = 640, Y = 40;
  const R = 62;
  return (
    <g>
      <rect x={-300} y={-300} width={2520} height={1680} fill="#060A14" />
      {/* blurred cab shapes */}
      <ellipse cx={440} cy={340} rx={420} ry={220} fill="#1A3354" opacity={0.5} filter="url(#sbBlur24)" />
      <ellipse cx={1520} cy={800} rx={460} ry={260} fill="#3F2B36" opacity={0.5} filter="url(#sbBlur24)" />
      <Snowfall t={t} n={24} wind={0.6} seed={17} o={0.28} size={1.5} />
      <g transform={camT(960, 545, zoom)}>
        <g transform={`translate(960 545) rotate(${tilt + Math.sin(t * 0.06) * 0.6}) translate(-960 -545)`}>
          {/* hand shadow / palm behind the phone */}
          <ellipse cx={960} cy={1030} rx={430} ry={190} fill="#241812" opacity={0.9} />
          <rect x={X - 22} y={Y - 18} width={W + 44} height={H + 36} rx={R + 22} fill="#05070C" />
          <rect x={X - 8} y={Y - 8} width={W + 16} height={H + 16} rx={R + 8} fill="#2A3246" />
          <rect x={X} y={Y} width={W} height={H} rx={R} fill={black ? '#02040A' : '#0B1220'} />
          <clipPath id="phoneClip"><rect x={X + 18} y={Y + 18} width={W - 36} height={H - 36} rx={R - 16} /></clipPath>
          <g clipPath="url(#phoneClip)">
            {!black ? (
              <g opacity={screenBright}>
                {/* lock screen wallpaper: Sarah and Leo in a warm kitchen, drawn as a soft photo */}
                <rect x={X} y={Y} width={W} height={H} fill="#2B435F" />
                <rect x={X} y={Y} width={W} height={H} fill="url(#sbWarmBeam)" opacity={0.5} />
                {/* wallpaper: snowy pines + warm bokeh */}
                <path d="M 640 760 Q 800 600 960 700 Q 1120 580 1280 750 L 1280 1060 L 640 1060 Z" fill="#3E5C82" />
                <ellipse cx={850} cy={270} rx={220} ry={150} fill="#FFD08A" opacity={0.3} filter="url(#sbBlur24)" />
                <ellipse cx={1100} cy={250} rx={120} ry={90} fill="#FFCF8E" opacity={0.4} filter="url(#sbBlur14)" />
                {/* the two of them */}
                <Hero look={SARAH} pose={{ ...basePose, x: 835, y: 880, scale: 1.12, yaw: 0.25, expr: 'happy', look: 0.25, headTilt: -3, armL: { a: 20, b: 12 }, armR: { a: 30, b: 30 }, tilt: 0, blink: 0 }} rimId="rimR" shadow={0} />
                <Hero look={LEO} pose={{ ...basePose, x: 1060, y: 842, scale: 0.86, yaw: -0.28, expr: 'happy', look: -0.2, headTilt: 2, armL: { a: 16, b: 8 }, armR: { a: 160, b: 12 }, tilt: 0, blink: 0 }} rimId="rimL" shadow={0} />
                {/* dark gradient behind status/time for legibility */}
                <rect x={X} y={Y} width={W} height={300} fill="#040812" opacity={0.35} />
                {/* status bar */}
                <text x={X + 54} y={Y + 64} fontFamily={FONT.ui} fontSize={26} fill="#F6EFE3">2:07</text>
                <g transform={`translate(${X + W - 220} ${Y + 44})`} opacity={sigBar}>
                  {[0, 1, 2, 3].map((i) => <rect key={i} x={i * 12} y={20 - i * 5} width={7} height={6 + i * 5} rx={2} fill={i === 0 ? COL.cream : '#F6EFE3'} opacity={i === 0 ? 1 : 0.28} />)}
                </g>
                <g transform={`translate(${X + W - 154} ${Y + 42})`}>
                  <rect x={0} y={0} width={70} height={34} rx={9} fill="none" stroke="#F6EFE3" strokeWidth={3.5} opacity={0.75} />
                  <rect x={72} y={10} width={8} height={14} rx={3} fill="#F6EFE3" opacity={0.6} />
                  <rect x={6} y={6} width={Math.max(4, 58 * (batt / 12))} height={22} rx={4} fill={batt <= 3 ? '#FF5A4A' : COL.warm} />
                  <text x={-12} y={27} textAnchor="end" fontFamily={FONT.ui} fontSize={24} fill={batt <= 3 ? '#FF6B5E' : COL.cream}>{`${batt}%`}</text>
                </g>
                {/* big lock clock */}
                <text x={960} y={Y + 198} textAnchor="middle" fontFamily={FONT.title} fontWeight={700} fontSize={124} fill="#F6EFE3" letterSpacing={2}>2:07</text>
                <text x={960} y={Y + 246} textAnchor="middle" fontFamily={FONT.ui} fontSize={24} fill={COL.cream} opacity={0.8} letterSpacing={3}>SATURDAY · 2:07 AM</text>
                {/* notification card or emergency call card */}
                {mode === 'lock' ? (
                  <g transform={`translate(694 ${Y + 286})`}>
                    <rect width={532} height={72} rx={26} fill="#070C17" opacity={0.66} />
                    <circle cx={44} cy={36} r={18} fill="#E8B06E" />
                    <text x={78} y={34} fontFamily={FONT.ui} fontSize={21} fill={COL.cream}>Sarah ♥</text>
                    <text x={78} y={56} fontFamily={FONT.ui} fontSize={18} fill={COL.cream} opacity={0.65}>lock-screen photo</text>
                  </g>
                ) : null}
              </g>
            ) : null}
            {/* emergency call card */}
            {!black && (mode === 'dial' || mode === 'drain') ? (
              <g opacity={screenBright}>
                <rect x={678} y={Y + 286} width={564} height={330} rx={32} fill="#0A1120" opacity={0.9} stroke="#F6EFE3" strokeOpacity={0.14} strokeWidth={3} />
                <text x={960} y={Y + 338} textAnchor="middle" fontFamily={FONT.ui} fontSize={24} fill={COL.cream} opacity={0.65} letterSpacing={3}>EMERGENCY CALL</text>
                <text x={960} y={Y + 440} textAnchor="middle" fontFamily={FONT.title} fontWeight={800} fontSize={108} fill="#FF6B5E" letterSpacing={6}>911</text>
                <g transform={`translate(760 ${Y + 480})`}>
                  <rect width={400} height={85} rx={42} fill="#2C8F5D" stroke="#6BE0A1" strokeWidth={4} opacity={0.95} />
                  <text x={200} y={54} textAnchor="middle" fontFamily={FONT.title} fontWeight={700} fontSize={36} fill="#F6EFE3">SLIDE TO CALL</text>
                  <circle cx={50 + easeInOut(clamp(t / 18)) * 300} cy={42} r={30} fill="#F6EFE3" />
                  <path d={`M ${50 + easeInOut(clamp(t / 18)) * 300} 32 l 12 10 l -12 10`} stroke="#2C8F5D" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                </g>
                {drain > 0.15 ? (
                  <text x={960} y={Y + 612} textAnchor="middle" fontFamily={FONT.ui} fontSize={24} fill="#FF8E7E" opacity={0.9}>BATTERY TOO COLD</text>
                ) : null}
              </g>
            ) : null}
            {/* black frozen screen: frost crystals and a faint reflection */}
            {black ? (
              <g>
                <rect x={X} y={Y} width={W} height={H} fill="#02050C" />
                <g opacity={mode === 'drain' ? 0.55 : 0.8}>
                  <ellipse cx={985} cy={470} rx={116} ry={86} fill="#32527A" opacity={0.3} filter="url(#sbBlur8)" />
                  <ellipse cx={926} cy={472} rx={22} ry={15} fill="#B8DCF6" opacity={0.45} />
                  <ellipse cx={1022} cy={472} rx={22} ry={15} fill="#B8DCF6" opacity={0.45} />
                  <circle cx={926} cy={472} r={8} fill="#07101C" />
                  <circle cx={1022} cy={472} r={8} fill="#07101C" />
                  <path d="M 938 540 Q 982 522 1024 540" stroke="#0B1727" strokeWidth={10} fill="none" strokeLinecap="round" />
                </g>
                <CrackWeb cx={X + 70} cy={Y + 80} r={280} n={18} seed={51} o={0.5} color="#B9DCF5" w={4} />
                <CrackWeb cx={X + W - 70} cy={Y + H - 100} r={300} n={20} seed={57} o={0.45} color="#B9DCF5" w={4} />
                {[0, 1, 2, 3, 4].map((i) => (
                  <path key={i} d={`M ${X + 20} ${Y + 220 + i * 150} q 128 ${-36 + i * 10} 250 28 q -118 34 -250 -28 Z`} fill="#D7EDFF" opacity={0.06} />
                ))}
              </g>
            ) : null}
            {/* frost creeping in on all screens */}
            {frost > 0.01 ? (
              <g opacity={frost}>
                <CrackWeb cx={X + 34} cy={Y + 70} r={160 + 160 * frost} n={12} seed={61} o={0.65} color="#D8EEFF" w={4} />
                <CrackWeb cx={X + W - 34} cy={Y + 70} r={180 + 170 * frost} n={14} seed={65} o={0.65} color="#D8EEFF" w={4} />
                <CrackWeb cx={X + 40} cy={Y + H - 50} r={170 + 170 * frost} n={12} seed={69} o={0.6} color="#D8EEFF" w={4} />
                <CrackWeb cx={X + W - 40} cy={Y + H - 60} r={160 + 170 * frost} n={12} seed={73} o={0.6} color="#D8EEFF" w={4} />
                {frost > 0.7 ? <rect x={X + 18} y={Y + 18} width={W - 36} height={H - 36} fill="#6CA4D8" opacity={0.1} /> : null}
              </g>
            ) : null}
            {/* danger flash when the charge drops */}
            {mode === 'drain' && drain > 0.02 && drain < 0.3 ? <rect x={X} y={Y} width={W} height={H} fill="#FF4A3C" opacity={(0.34 - drain) * 1.1} /> : null}
            {/* dynamic island / notch */}
            <rect x={960 - 70} y={Y + 24} width={140} height={34} rx={17} fill="#05070C" />
            {/* glass sheen */}
            <path d={`M ${X} ${Y + 200} L ${X + 260} ${Y} L ${X + 400} ${Y} L ${X} ${Y + 350} Z`} fill="#FFFFFF" opacity={black ? 0.035 : 0.07} />
          </g>
          {/* thumb pressing the call button */}
          {thumb > 0 ? (
            <g transform={`translate(${lerp(1060, 1070, press)} ${lerp(980, 960, press)}) rotate(-30)`}>
              <path d="M 140 90 Q 50 30 10 70 Q -12 96 30 130 L 130 200 Z" fill={DAD.hand} stroke={DAD.line} strokeWidth={7} />
              <ellipse cx={14} cy={84} rx={32} ry={40} fill={DAD.hand} stroke={DAD.line} strokeWidth={7} transform="rotate(-38 14 84)" />
              <path d="M 18 62 q 16 8 22 24" stroke={DAD.line} strokeWidth={4} fill="none" opacity={0.45} />
            </g>
          ) : null}
        </g>
      </g>
      {/* tiny top readout to teach the stakes without narration text */}
      {(mode === 'lock' || mode === 'dial') ? (
        <g opacity={0.9}>
          <rect x={64} y={64} width={300} height={58} rx={29} fill="#070B16" opacity={0.7} stroke="#F6EFE3" strokeOpacity={0.16} strokeWidth={2} />
          <circle cx={96} cy={93} r={8} fill={COL.red} />
          <text x={116} y={103} fontFamily={FONT.ui} fontSize={25} fill={COL.cream}>1 BAR · 12%</text>
        </g>
      ) : null}
      {mode === 'drain' && drain < 0.95 ? (
        <g opacity={0.9}>
          <rect x={64} y={64} width={350} height={58} rx={29} fill="#070B16" opacity={0.7} stroke="#F6EFE3" strokeOpacity={0.16} strokeWidth={2} />
          <circle cx={96} cy={93} r={8} fill={batt <= 3 ? COL.red : COL.warm} />
          <text x={116} y={103} fontFamily={FONT.ui} fontSize={25} fill={COL.cream}>{`COLD · ${batt}%`}</text>
        </g>
      ) : null}
    </g>
  );
};
