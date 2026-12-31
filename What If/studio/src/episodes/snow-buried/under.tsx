import React from 'react';
import { clamp, lerp, kf, easeOut, easeInOut, easeIn, camT, rnd, FONT, Hero, basePose, poseAt, LOOKS, type Pose, type Expr } from '../../engine';
import { COL, DAD, RESCUER, Plow, Pine, PineRow, Snowfall, SnowChunks, Chip, BreathPuff, TearStreak, mod } from './art';

type P = Record<string, any>;

// =================================================================================================================
// The cavity under the snow: a cutaway through the road, the packed snow, the crashed SUV and the narrow gap
// between its nose and the rock wall. Every buried beat of the episode lives in this one consistent world.
// =================================================================================================================

const HX = 648, HY = 848, HS = 1.08;

const makeDadPose = (state: string, t: number, p: P): Pose => {
  const base: Pose = {
    ...basePose, x: HX, y: HY, scale: HS, yaw: 0.56, facing: 1, tilt: 4, headTilt: -2,
    armL: { a: 62, b: -26 }, armR: { a: 46, b: 16 }, legL: { a: 10, b: -8 }, legR: { a: -4, b: 6 },
    expr: 'worried', look: 0.5, blink: 0, handL: 'open', handR: 'open',
  };
  const sw = p.shiver ?? 0;
  const jx = sw * Math.sin(t * 3.3) * 2.6;
  const jt = sw * Math.sin(t * 3.0 + 0.7) * 2.2;
  const jh = sw * Math.sin(t * 3.7 + 1.2) * 3;
  const D = (o: Partial<Pose>): Pose => ({ ...base, x: base.x + jx, tilt: base.tilt + jt, headTilt: base.headTilt + jh, ...o } as Pose);
  switch (state) {
    case 'standGap': return D({});
    case 'crawlOut': return D({ x: 735, y: 850, yaw: -0.5, facing: -1, tilt: -18, headTilt: -4, look: -0.5, armL: { a: 82, b: -10 }, armR: { a: -64, b: 16 }, legL: { a: 30, b: -42 }, legR: { a: -6, b: 22 }, expr: 'worried' });
    case 'gapDrop': return D({ x: 650, y: 838, tilt: -6, yaw: 0.5, armL: { a: 78, b: -16 }, armR: { a: 74, b: 8 }, legL: { a: 34, b: -40 }, legR: { a: 22, b: -22 }, expr: 'shock', headTilt: -6 });
    case 'snowLegs': return D({ y: 852, tilt: 10, headTilt: 8, look: 0.25, armL: { a: 60, b: -20 }, armR: { a: 34, b: 44 }, legR: { a: 20, b: -22 }, legL: { a: 6, b: -4 } });
    case 'liftBoot': return D({ y: 848, tilt: 18 + Math.sin(t * 1.9) * 2, headTilt: 12, look: 0.12, armL: { a: 58, b: -18 }, armR: { a: 34 + Math.sin(t * 1.9) * 4, b: 62 }, legR: { a: 52 + Math.sin(t * 1.9) * 6, b: -48 }, legL: { a: 4, b: 0 } });
    case 'chip': return D({ y: 868, tilt: 28, headTilt: 16, look: 0.15, armL: { a: 50, b: -12 }, armR: { a: 24 + Math.sin(t * 2.8) * 8, b: 62 + Math.sin(t * 2.8) * 18 }, legR: { a: 56 + Math.sin(t * 1.2) * 4, b: -50 }, legL: { a: 8, b: -4 } });
    case 'restStep': return D({ x: 712, y: 822, tilt: -6, headTilt: 4, look: 0.3, armL: { a: 26, b: 70 }, armR: { a: 30, b: 64 }, legL: { a: 66, b: -72 }, legR: { a: 86, b: -74 }, expr: 'tired' });
    case 'kneesBuried': return D({ x: 692, y: 840, yaw: 0.46, tilt: -5, headTilt: -8, look: 0.6, armL: { a: 134, b: 34 }, armR: { a: 146, b: 18 }, legL: { a: 76, b: -62 }, legR: { a: 66, b: -56 }, expr: 'shock' });
    case 'shiver': return D({ y: 852, tilt: 10, headTilt: 15, yaw: 0.42, look: -0.15, armL: { a: -22, b: -68 }, armR: { a: -8, b: -74 }, legL: { a: 46, b: -54 }, legR: { a: 54, b: -56 }, expr: 'worried' });
    case 'pocket': return D({ y: 850, tilt: 4, headTilt: 12, look: 0.2, armR: { a: 6, b: -104 }, armL: { a: 58, b: -20 }, legL: { a: 24, b: -30 }, legR: { a: 38, b: -38 } });
    case 'list': return D({ y: 850, tilt: 2, headTilt: 16, look: 0.1, armR: { a: 28, b: -94 }, armL: { a: 24, b: -88 }, legL: { a: 24, b: -30 }, legR: { a: 38, b: -38 } });
    case 'low': return D({ y: 880, tilt: 20, headTilt: 14, look: 0.2, armL: { a: 56, b: -12 }, armR: { a: 42, b: 28 }, legL: { a: 68, b: -64 }, legR: { a: 78, b: -70 }, expr: 'tired' });
    case 'lookUp': return D({ y: 850, yaw: 0.42, tilt: -6, headTilt: -22, look: 0.85, armL: { a: 60, b: -16 }, armR: { a: 24, b: 40 }, expr: 'worried' });
    case 'bang': return D({ y: 848, tilt: -8 + Math.sin(t * 2.7) * 2, headTilt: -12, look: 0.55, armL: { a: 56, b: -14 }, armR: { a: 146 + Math.sin(t * 3.1) * 38, b: 6 }, legL: { a: 12, b: -10 }, legR: { a: -2, b: 6 }, expr: 'shock' });
    case 'pullScarf': return D({ tilt: 0, headTilt: 6, look: 0.5, armR: { a: -34, b: -96 }, armL: { a: -28, b: -86 }, expr: 'worried' });
    case 'beam': return D({ y: 848, tilt: -8, headTilt: -24, yaw: 0.35, look: 0.9, armL: { a: 50, b: -16 }, armR: { a: 124, b: 18 }, expr: 'shock' });
    case 'climb': return D({ x: 700, y: 838, tilt: 16 + Math.sin(t * 1.4) * 1.5, yaw: 0.68, headTilt: -16, look: 0.75, armL: { a: 34, b: 34 }, armR: { a: 142, b: 14 }, legL: { a: 2, b: 8 }, legR: { a: 66, b: -68 }, expr: 'worried' });
    case 'drop': return D({ y: 870, tilt: 6, yaw: 0.45, headTilt: 18, look: -0.1, armL: { a: 44, b: -8 }, armR: { a: 48, b: 10 }, legL: { a: 48, b: -50 }, legR: { a: 58, b: -62 }, expr: 'tired' });
    case 'slump': return D({ x: 636, y: 880, tilt: 16, yaw: 0.38, headTilt: 26, look: -0.2, blink: 0.35, armL: { a: 22, b: 8 }, armR: { a: 18, b: 6 }, legL: { a: 38, b: -44 }, legR: { a: 48, b: -50 }, expr: 'tired' });
    case 'still': return D({ x: 636, y: 882, tilt: 18, yaw: 0.38, headTilt: 30, look: -0.2, blink: 1, armL: { a: 22, b: 8 }, armR: { a: 18, b: 6 }, legL: { a: 38, b: -44 }, legR: { a: 48, b: -50 }, expr: 'tired' });
    case 'pushUp': return D({ x: 658, y: 848, tilt: 6, headTilt: -4, yaw: 0.48, look: 0.6, armL: { a: 62, b: -12 }, armR: { a: 78, b: 12 }, legL: { a: 4, b: 6 }, legR: { a: 62, b: -64 }, expr: 'neutral' });
    case 'crawlFender': return D({ x: 720, y: 846, tilt: 28, yaw: 0.72, headTilt: -8, look: 0.7, armL: { a: 108, b: 12 }, armR: { a: 118, b: 18 }, legL: { a: 20, b: -30 }, legR: { a: 38, b: -54 }, expr: 'neutral' });
    case 'mirrorGrab': return D({ x: 724, y: 844, tilt: 24, yaw: 0.66, headTilt: -4, look: 0.75, armL: { a: 115, b: 14 }, armR: { a: 124, b: 10 }, legL: { a: 18, b: -26 }, legR: { a: 36, b: -52 }, expr: 'neutral' });
    case 'mirrorUp': return D({ x: 708, y: 848, tilt: -6, yaw: 0.48, headTilt: -18, look: 0.9, armL: { a: 150 + Math.sin(t * 0.9) * 2, b: 14 }, armR: { a: 154, b: 16 }, legL: { a: 14, b: -14 }, legR: { a: 28, b: -30 }, expr: 'neutral' });
    case 'recoil': return D({ x: 640, y: 866, tilt: -14, yaw: 0.46, headTilt: -8, look: 0.4, armL: { a: 58, b: -20 }, armR: { a: 160, b: 70 }, legL: { a: 32, b: -38 }, legR: { a: 26, b: -28 }, expr: 'shock' });
    case 'brace': return D({ x: 650, y: 858, tilt: 12, yaw: 0.42, headTilt: 10, look: -0.2, armL: { a: 150, b: 96 }, armR: { a: 152, b: 92 }, legL: { a: 36, b: -42 }, legR: { a: 44, b: -48 }, expr: 'shock' });
    case 'reachUp': return D({ x: 690, y: 850, tilt: -2, yaw: 0.35, headTilt: -24, look: 0.9, armL: { a: 172, b: 2 }, armR: { a: 174, b: 4 }, legL: { a: 8, b: -6 }, legR: { a: 18, b: -18 }, expr: 'worried' });
    case 'pulled': return D({ x: 690, y: 800, tilt: -2, yaw: 0.35, headTilt: -22, look: 0.9, armL: { a: 172, b: 2 }, armR: { a: 174, b: 4 }, legL: { a: 14, b: -12 }, legR: { a: 24, b: -24 }, expr: 'shock' });
    // ---- close-up poses (same body, zoomed)
    case 'closeWorried': return D({ tilt: 5, headTilt: 2, yaw: 0.5, look: 0.45, expr: 'worried' });
    case 'closeShiver': return D({ tilt: 10, headTilt: 8, yaw: 0.5, look: 0.2, armL: { a: -16, b: -60 }, armR: { a: -6, b: -66 }, expr: 'worried' });
    case 'closeGiveUp': return D({ tilt: 16, headTilt: 22, yaw: 0.42, look: -0.1, blink: 0.4, expr: 'tired' });
    case 'closeCalm': return D({ tilt: 12, headTilt: 14, yaw: 0.44, look: 0.0, blink: 0.25, expr: 'neutral' });
    case 'closeResolve': return D({ tilt: 2, headTilt: -2, yaw: 0.48, look: 0.65, expr: 'neutral' });
    case 'closeYell': return D({ tilt: -5, headTilt: -10, yaw: 0.44, look: 0.55, expr: 'shock' });
    case 'closeGasp': return D({ tilt: -2, headTilt: -4, yaw: 0.46, look: 0.7, armL: { a: 58, b: 0 }, armR: { a: 60, b: 20 }, expr: 'shock' });
    case 'closeBeam': return D({ tilt: -6, headTilt: -20, yaw: 0.36, look: 0.95, expr: 'shock' });
    case 'closeSorry': return D({ tilt: 10, headTilt: 15, yaw: 0.44, look: 0.2, blink: 0.6, expr: 'tired' });
    case 'closeWheeze': return D({ tilt: 6, headTilt: 4, yaw: 0.46, look: 0.4, expr: 'worried' });
    case 'closeSnap': return D({ tilt: -4, headTilt: -4, yaw: 0.48, look: 0.7, expr: 'shock' });
    case 'closeFocus': return D({ tilt: 0, headTilt: -2, yaw: 0.5, look: 0.75, expr: 'neutral' });
    case 'closePole': return D({ tilt: -10, headTilt: -8, yaw: 0.42, look: 0.45, armR: { a: 160, b: 70 }, expr: 'shock' });
    case 'closePush': return D({ tilt: 4, headTilt: 2, yaw: 0.5, look: 0.6, expr: 'neutral' });
    default: return D({});
  }
};

const MirrorProp: React.FC<{ x: number; y: number; rot?: number; glow?: number }> = ({ x, y, rot = 0, glow = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    {glow > 0 ? <circle cx={0} cy={-6} r={70 + glow * 30} fill="url(#sbSunGlow)" opacity={0.7 * glow} /> : null}
    <rect x={-46} y={-36} width={92} height={68} rx={12} fill="#1B2232" stroke="#080C14" strokeWidth={6} />
    <rect x={-36} y={-26} width={72} height={48} rx={6} fill={glow > 0 ? '#FFF6D2' : '#8FB9D8'} opacity={0.9} />
    <path d="M -30 12 L 18 -22 M -8 18 L 32 -10" stroke="#FFFFFF" strokeWidth={5} opacity={0.6} />
    <path d="M -46 26 L 46 22 L 40 40 L -40 42 Z" fill="#111622" />
  </g>
);

const Pole: React.FC<{ x: number; top: number; tip: number; burst: number; t: number }> = ({ x, top, tip, burst, t }) => {
  const hit = clamp(burst);
  return (
    <g>
      {/* telescoping search pole, angled slightly toward the pocket */}
      <line x1={x + 44} y1={top} x2={x} y2={tip} stroke="#0B1019" strokeWidth={22} strokeLinecap="round" />
      <line x1={x + 44} y1={top} x2={x} y2={tip} stroke="#B7C9DC" strokeWidth={12} strokeLinecap="round" />
      <line x1={x + 44} y1={top} x2={x} y2={tip} stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" opacity={0.6} />
      {[-0.65, -0.3].map((k, i) => (
        <rect key={i} x={x + 44 + (0 - 44) * k - 13} y={top + (tip - top) * k - 8} width={26} height={16} rx={5} fill="#26334A" stroke="#0B1019" strokeWidth={4} />
      ))}
      {hit > 0 ? (
        <g>
          <circle cx={x} cy={tip - 26} r={34 + hit * 60} fill="#EAF6FF" opacity={0.55 * hit} filter="url(#sbBlur4)" />
          <SnowChunks t={t} x={x} y={tip - 20} w={150} n={18} seed={37} o={hit} fall={150} />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => {
            const a = -Math.PI + (i / 6) * Math.PI;
            return <line key={i} x1={x + Math.cos(a) * 26} y1={tip - 22 + Math.sin(a) * 20} x2={x + Math.cos(a) * 74} y2={tip - 22 + Math.sin(a) * 56} stroke="#F4FAFF" strokeWidth={6} strokeLinecap="round" opacity={hit * 0.8} />;
          })}
        </g>
      ) : null}
    </g>
  );
};

/** The full cutaway world. Close-ups simply frame the same world around Dad. */
const UnderWorld: React.FC<{ t: number; len: number; p: P; close?: boolean }> = ({ t, len, p, close = false }) => {
  const state: string = p.dad ?? 'standGap';
  const pose = makeDadPose(state, t, p);
  const sky: 'night' | 'storm' | 'morning' | 'afternoon' = p.sky ?? 'night';
  const daylight = sky === 'morning' || sky === 'afternoon';
  const sag = clamp(p.sag ?? 0);
  const collapse = clamp(p.collapse ?? 0);
  const hole = clamp(p.hole ?? 0);
  const beam = clamp(p.beam ?? 0);
  const drips = clamp(p.drips ?? 0);
  const wet = clamp(p.wet ?? 0);
  const warm = clamp(p.warm ?? 0);
  const avalanche = clamp(p.avalanche ?? 0);
  const truck: number | undefined = p.truck;
  const pole: number = p.pole ?? -1;
  const closeZ = p.z ?? (close ? 2.7 : 1);
  const cam = close
    ? { z: closeZ, cx: p.cx ?? pose.x + 24, cy: p.cy ?? pose.y - 132 }
    : { z: p.z ?? 1, cx: p.cx ?? 960, cy: p.cy ?? 545 };
  const showTop = !close || closeZ < 1.6;

  // ceiling bottom contour: snow sags most over the middle of the pocket
  const ceilY = (x: number) => 458 + sag * 86 * Math.exp(-Math.pow((x - 990) / 340, 2)) + (p.ceilPress ?? 0) * 34 * Math.exp(-Math.pow((x - 900) / 240, 2));
  const ceilPts: [number, number][] = [];
  for (let i = 0; i <= 26; i++) { const x = 400 + (1140 * i) / 26; ceilPts.push([x, ceilY(x)]); }
  const ceilLine = ceilPts.map(([x, y], i) => `${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  const ceilPath = `${ceilLine} L 1540 200 L 400 200 Z`;

  // day sky hill top
  const skyFill = daylight ? (sky === 'morning' ? 'url(#sbSkyMorning)' : 'url(#sbSkyNoon)') : 'url(#sbSkyNight)';

  // a scraping spray of snow from the ceiling when things hit
  const fallSnow = p.fallSnow ?? 0;
  const sh = p.shake ?? 0;
  const shake = sh > 0 ? { x: Math.sin(t * 3.9) * sh, y: Math.cos(t * 4.7) * sh * 0.7 } : { x: 0, y: 0 };

  // warm head centre for tears / breath
  const hx = pose.x + 26 * pose.scale, hy = pose.y - 190 * pose.scale;

  return (
    <g transform={`${camT(cam.cx, cam.cy, cam.z)} translate(${shake.x} ${shake.y})`}>
      {/* ---------------- underground fill ---------------- */}
      <rect x={-500} y={-500} width={2920} height={2100} fill="url(#sbUnder)" />
      {/* strata waves */}
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={`M -300 ${300 + i * 160} Q 380 ${262 + i * 168} 960 ${320 + i * 150} Q 1540 ${376 + i * 148} 2200 ${320 + i * 166} L 2200 ${360 + i * 166} Q 1540 ${414 + i * 148} 960 ${358 + i * 150} Q 380 ${300 + i * 168} -300 ${340 + i * 160} Z`} fill="#9FC4E8" opacity={0.035 + i * 0.008} />
      ))}
      {Array.from({ length: 70 }).map((_, i) => (
        <circle key={i} cx={-100 + rnd(201, i) * 2120} cy={240 + rnd(203, i) * 760} r={1.6 + rnd(205, i) * 2.4} fill="#CDE5FB" opacity={0.1 + rnd(207, i) * 0.18} />
      ))}

      {/* ---------------- sky + surface road at the top ---------------- */}
      <g>
        <rect x={-500} y={-500} width={2920} height={650} fill={skyFill} />
        {daylight ? (
          <g>
            <circle cx={310} cy={150} r={260} fill="url(#sbSunGlow)" opacity={sky === 'afternoon' ? 0.9 : 0.7} />
            <circle cx={310} cy={150} r={46} fill="#FFF6D6" />
            {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={200 + i * 180} cy={96 + (i % 2) * 24} rx={140} ry={34} fill="#FFE7C8" opacity={0.37} filter="url(#sbBlur8)" />)}
          </g>
        ) : (
          <g>
            {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={(rnd(301, i) * 2100 + t * (0.5 + i * 0.2)) % 2300 - 150} cy={40 + i * 18} rx={360} ry={84} fill="#070C1C" opacity={0.6} filter="url(#sbBlur14)" />)}
            <Snowfall t={t} n={30} y0={-20} h={230} wind={1.6} seed={47} o={0.55} streak />
          </g>
        )}
        {/* far ridge silhouette */}
        <path d="M -400 210 L -100 150 L 150 186 L 360 130 L 620 178 L 860 140 L 1120 184 L 1380 136 L 1640 184 L 1920 142 L 2300 192 L 2300 260 L -400 260 Z" fill={daylight ? '#6A87A8' : '#0A1530'} opacity={daylight ? 0.65 : 0.9} />
        {/* the snow surface and the highway above the pocket */}
        <path d="M -500 208 Q 300 176 900 200 Q 1400 186 2300 206 L 2300 248 L -500 248 Z" fill={daylight ? '#E3EFFA' : '#4B6C96'} />
        <g>
          <rect x={-500} y={172} width={2800} height={54} fill={daylight ? '#4E617C' : '#172337'} />
          <path d="M -500 172 L 2300 172" stroke={daylight ? '#F1F8FF' : '#87A5C6'} strokeWidth={11} opacity={0.75} />
          <path d="M -500 226 L 2300 226" stroke={daylight ? '#F1F8FF' : '#87A5C6'} strokeWidth={11} opacity={0.65} />
          <path d="M -500 199 L 2300 199" stroke="#E4B85C" strokeWidth={6} strokeDasharray="44 62" opacity={0.6} />
        </g>
        {/* surface pines + broken guardrail near the cave-in */}
        <Pine x={86} y={186} s={0.72} snow={0.75} seed={5} lit={daylight ? '#4C8A90' : undefined} />
        <Pine x={176} y={196} s={0.55} snow={0.7} seed={7} lit={daylight ? '#4C8A90' : undefined} />
        <Pine x={1770} y={188} s={0.86} snow={0.75} seed={9} lit={daylight ? '#4C8A90' : undefined} />
        <Pine x={1874} y={198} s={0.64} snow={0.7} seed={11} lit={daylight ? '#4C8A90' : undefined} />
        <Pine x={1668} y={198} s={0.46} snow={0.65} seed={13} lit={daylight ? '#4C8A90' : undefined} />
        {/* the gap in the guardrail: the exact spot the SUV went through */}
        <g>
          <path d="M 636 224 L 690 232" stroke="#A9BDD0" strokeWidth={9} strokeLinecap="round" />
          {[646, 672].map((x) => <rect key={x} x={x} y={218} width={7} height={28} fill="#3B4759" />)}
          <path d="M 702 232 Q 762 272 816 242 L 824 260 Q 760 292 700 252 Z" fill="#9BB2C7" stroke="#0E141F" strokeWidth={4} />
          <path d="M 856 238 Q 910 270 954 246 L 962 264 Q 908 290 852 256 Z" fill="#9BB2C7" stroke="#0E141F" strokeWidth={4} />
          <path d="M 966 222 L 1090 220" stroke="#A9BDD0" strokeWidth={9} strokeLinecap="round" />
          {[980, 1024, 1068].map((x) => <rect key={x} x={x} y={218} width={7} height={28} fill="#3B4759" />)}
          <path d="M 834 254 l 16 52" stroke="#3B4759" strokeWidth={9} strokeLinecap="round" transform="rotate(18 840 270)" />
        </g>
        {/* the rescue snowplow passing along the road above */}
        {typeof truck === 'number' && truck >= 0 ? (
          <g>
            <Plow x={lerp(140, 1780, clamp(truck))} y={188} s={0.64} t={t} spray={0.8} />
            <ellipse cx={lerp(140, 1780, clamp(truck))} cy={196} rx={260} ry={72} fill="#FFC13B" opacity={0.25 * (mod(t, 16) < 8 ? 1 : 0.5)} filter="url(#sbBlur14)" />
          </g>
        ) : null}
        {/* workers on the surface at the end: their boots and the pole */}
        {p.topWorkers ? (
          <g>
            <Hero look={RESCUER} pose={{ ...basePose, x: 900, y: 74, scale: 0.62, yaw: 0.2, armL: { a: 20, b: 30 }, armR: { a: 36, b: 50 }, legL: { a: 16, b: -8 }, legR: { a: -10, b: -6 }, tilt: 6, headTilt: 4, look: 0.2, expr: 'neutral' }} rimId="rimR" shadow={0} />
            <Hero look={RESCUER} pose={{ ...basePose, x: 1010, y: 70, scale: 0.64, yaw: -0.25, armL: { a: 42, b: 50 }, armR: { a: 24, b: 34 }, legL: { a: 14, b: -10 }, legR: { a: -12, b: -8 }, tilt: -8, headTilt: 8, look: -0.3, expr: 'neutral' }} rimId="rimR" shadow={0} />
            <path d="M 872 122 l 26 -16 l 10 28 l -28 10 Z" fill="#FFE27A" />
            <path d="M 1008 118 l 26 -14 l 8 28 l -28 8 Z" fill="#FFE27A" />
          </g>
        ) : null}
        {/* thin snowdrift lip over the buried car */}
        <path d="M 430 212 Q 620 196 808 218 Q 944 204 1140 222 Q 1350 204 1540 216 L 1540 250 L 430 250 Z" fill={daylight ? '#EFF7FF' : '#5A7CA5'} />
      </g>

      {/* ---------------- rock wall on the left ---------------- */}
      <g>
        <path d="M -500 250 L 436 250 L 462 330 L 420 402 L 482 470 L 450 548 L 494 620 L 446 704 L 486 792 L 438 878 L 478 956 L 420 1080 L 420 1600 L -500 1600 Z" fill={COL.rock} />
        <path d="M 436 250 L 462 330 L 420 402 L 482 470 L 450 548 L 494 620 L 446 704 L 486 792 L 438 878 L 478 956 L 420 1080 L 300 1100 L 330 900 L 300 760 L 350 600 L 300 430 L 350 300 Z" fill={COL.rock2} />
        <path d="M 360 270 L 422 322 L 390 402 L 446 468 L 420 550 L 462 624 L 414 706 L 452 794 L 404 880 L 446 956 L 388 1080" stroke={COL.rock3} strokeWidth={9} fill="none" opacity={0.8} />
        <path d="M 200 320 L 260 500 L 210 650 L 280 820 L 220 1000 M 60 380 L 120 560 L 70 760 L 150 960" stroke="#242942" strokeWidth={8} fill="none" opacity={0.65} />
        <path d="M 432 256 Q 452 330 414 404 M 476 474 L 446 550 M 490 624 L 444 706 M 482 796 L 438 876" stroke="#C4DDF2" strokeWidth={10} fill="none" opacity={0.52} strokeLinecap="round" />
        {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M ${120 + i * 56} ${300 + i * 80} l 34 22 l 20 -12`} stroke="#6E96BF" strokeWidth={5} fill="none" opacity={0.2} strokeLinecap="round" />)}
      </g>

      {/* ---------------- the dark pocket under the snow ---------------- */}
      <path d="M 470 476 Q 560 446 700 456 L 1010 448 Q 1300 440 1500 500 Q 1570 650 1520 900 Q 1470 986 1310 980 L 640 980 Q 500 972 458 892 Q 448 700 470 476 Z" fill="url(#sbCavity)" />
      <path d="M 500 700 Q 900 640 1500 700 L 1500 960 L 480 960 Z" fill="#03070F" opacity={0.72} />
      {/* snow floor / drift inside the pocket */}
      <path d="M 450 944 Q 690 906 940 926 Q 1210 896 1530 932 L 1530 1000 L 450 1000 Z" fill="#0A1B32" />
      <path d="M 470 950 Q 700 920 930 938 Q 1210 910 1510 940" stroke="#6C92BC" strokeWidth={8} fill="none" opacity={0.28} strokeLinecap="round" />

      {/* ---------------- the crashed SUV ---------------- */}
      <g transform="translate(1108 684) rotate(-22) scale(-1.14 1.14)">
        <CarBodyCrashed t={t} morning={daylight} />
      </g>
      {/* hood light when the morning beam finally catches the bent hood */}
      {beam > 0.1 ? <ellipse cx={780} cy={742} rx={90} ry={60} fill="url(#sbWarmGlow)" opacity={0.5 * beam} /> : null}

      {/* ---------------- snow ceiling above the pocket ---------------- */}
      <g>
        <path d={ceilPath} fill={daylight ? '#A8C6E4' : 'url(#sbSnowNight)'} />
        {/* layered blue shading inside the ceiling */}
        <path d={`${ceilLine} L 1540 330 L 400 330 Z`} fill="#081326" opacity={0.24} />
        <path d={ceilLine} stroke={daylight ? '#F3FAFF' : '#BFD9F1'} strokeWidth={16} fill="none" opacity={0.7} strokeLinecap="round" />
        <path d={ceilLine} stroke="#FFFFFF" strokeWidth={5} fill="none" opacity={0.36} strokeLinecap="round" transform="translate(0 -7)" />
        {/* snow speckles and little icicle nubs */}
        {Array.from({ length: 26 }).map((_, i) => {
          const x = 470 + rnd(211, i) * 1020, y = 250 + rnd(213, i) * 150;
          return <circle key={i} cx={x} cy={y} r={2 + rnd(215, i) * 4} fill="#E8F4FF" opacity={0.28} />;
        })}
        {Array.from({ length: 13 }).map((_, i) => {
          const x = 500 + i * 82 + rnd(217, i) * 24, y = ceilY(x);
          return <path key={i} d={`M ${x - 9} ${y + 2} q 9 ${12 + rnd(219, i) * 14} 18 0 Z`} fill="#DCEBF8" opacity={0.55} />;
        })}
        {/* tension cracks across the ceiling when the weight shifts */}
        {sag > 0.25 || (p.ceilPress ?? 0) > 0.2 ? (
          <g opacity={0.75}>
            <path d="M 760 380 Q 850 410 930 392 Q 1010 420 1120 396" stroke="#08152A" strokeWidth={8} fill="none" strokeLinecap="round" />
            <path d="M 900 392 L 880 440 M 1010 404 L 1038 446 M 820 402 L 800 438" stroke="#08152A" strokeWidth={6} fill="none" strokeLinecap="round" />
          </g>
        ) : null}
      </g>

      {/* ---------------- Dad, in the gap ---------------- */}
      {state !== 'none' ? (
        <g opacity={p.dadOpacity ?? 1}>
          {/* warm adrenalin halo */}
          {warm > 0 ? <ellipse cx={pose.x + 6} cy={pose.y - 96} rx={150} ry={210} fill="url(#sbWarmGlow)" opacity={0.55 * warm} /> : null}
          {/* rim light from the sunbeam / phone / daylight */}
          <Hero look={DAD} pose={pose} rimId={daylight || warm > 0.3 ? 'rimR' : beam > 0.2 || close ? 'rimBlue' : 'rimBlue'} shadow={0} />
          {/* paper list in his hands */}
          {state === 'list' ? (
            <g transform={`translate(${pose.x + 48} ${pose.y - 150}) rotate(7)`}>
              <rect x={-44} y={-54} width={88} height={104} rx={5} fill="#F6EFE3" stroke="#B7A68F" strokeWidth={3} />
              {[0, 1, 2, 3].map((i) => <path key={i} d={`M -28 ${-32 + i * 20} L 24 ${-34 + i * 20}`} stroke="#7A6A5A" strokeWidth={4} strokeLinecap="round" opacity={0.65} />)}
              <path d="M -30 52 Q 0 60 34 50" stroke="#E86A2A" strokeWidth={4} fill="none" />
            </g>
          ) : null}
          {/* the snapped side mirror in his hands, lifted into the beam */}
          {state === 'mirrorGrab' ? <MirrorProp x={pose.x + 118} y={pose.y - 196} rot={-16} glow={p.mirrorGlow ?? 0.15} /> : null}
          {state === 'mirrorUp' ? <MirrorProp x={pose.x + 58} y={pose.y - 204} rot={-10} glow={p.mirrorGlow ?? 1} /> : null}
        </g>
      ) : null}

      {/* ---------------- collapsed snow burying his legs ---------------- */}
      {collapse > 0.01 ? (
        <g transform={`translate(0 ${(1 - collapse) * 210})`}>
          <path d="M 452 812 Q 540 770 630 784 Q 700 762 760 778 Q 830 756 910 790 Q 1030 768 1160 806 Q 1340 780 1510 836 L 1530 1010 L 450 1010 Z" fill={daylight ? '#B8D4EC' : '#385B85'} />
          <path d="M 470 804 Q 550 772 632 786 Q 704 764 760 780 Q 832 758 906 792 Q 1030 770 1158 808 Q 1344 784 1504 836" stroke={daylight ? '#F4FAFF' : '#DCECFA'} strokeWidth={14} fill="none" opacity={0.7} strokeLinecap="round" />
          <path d="M 520 840 Q 720 812 930 836 Q 1150 812 1420 850" stroke={daylight ? '#F4FAFF' : '#93B6D9'} strokeWidth={6} fill="none" opacity={0.34} />
          {[0, 1, 2, 3, 4, 5].map((i) => <ellipse key={i} cx={520 + i * 150} cy={792 + (i % 2) * 8} rx={70} ry={22} fill={daylight ? '#E4F1FC' : '#6F93BC'} opacity={0.45} filter="url(#sbBlur4)" />)}
        </g>
      ) : null}

      {/* ---------------- avalanche pouring over the roof (collapse event) ---------------- */}
      {avalanche > 0.01 ? (
        <g>
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
            const k = clamp(avalanche * 1.35 - i * 0.045);
            const x = 1040 - i * 52 + Math.sin(t * 0.24 + i) * 22;
            const y = lerp(340, 820 + (i % 3) * 24, easeIn(k));
            const rx = 70 + k * 110;
            const ry = 40 + k * 70;
            return <ellipse key={i} cx={x} cy={y} rx={rx} ry={ry} fill={i % 2 ? '#E7F3FD' : '#C4DDF4'} opacity={0.88 - i * 0.045} filter="url(#sbBlur2)" />;
          })}
          {Array.from({ length: 16 }).map((_, i) => {
            const ph = mod(t * (0.022 + rnd(231, i) * 0.014) + rnd(233, i), 1);
            return <circle key={i} cx={780 + rnd(235, i) * 470 + Math.sin(ph * 5 + i) * 18} cy={360 + ph * 500} r={10 + rnd(237, i) * 30} fill="#E3F0FB" opacity={0.72 * avalanche} filter="url(#sbBlur2)" />;
          })}
          <path d="M 800 390 Q 880 600 1000 800 M 980 380 Q 1030 590 1110 790 M 1160 400 Q 1150 560 1200 690" stroke="#F2FAFF" strokeWidth={12} fill="none" opacity={0.35 * avalanche} strokeLinecap="round" />
        </g>
      ) : null}

      {/* ---------------- morning light beam through the crack near the hood ---------------- */}
      {beam > 0.01 ? (
        <g opacity={beam}>
          <path d="M 944 226 L 960 226 L 868 764 L 716 752 Z" fill="url(#sbBeam)" opacity={0.68} />
          <path d="M 952 228 L 794 758" stroke="#FFF3C8" strokeWidth={9} opacity={0.55} strokeLinecap="round" />
          <path d="M 948 228 L 738 750" stroke="#FFE6A8" strokeWidth={3} opacity={0.35} />
          {Array.from({ length: 18 }).map((_, i) => {
            const k = mod(t * (0.008 + rnd(241, i) * 0.006) + rnd(243, i), 1);
            const x = lerp(950, 800, k) + (rnd(245, i) - 0.5) * (30 + k * 90);
            const y = lerp(250, 760, k);
            return <circle key={i} cx={x} cy={y} r={1.8 + rnd(247, i) * 2.2} fill="#FFF3C8" opacity={0.6 * Math.sin(k * Math.PI)} />;
          })}
          {/* the crack in the snow roof */}
          <path d="M 930 226 Q 946 238 960 224 Q 972 236 980 226" stroke="#FFF6D6" strokeWidth={9} fill="none" opacity={0.85} strokeLinecap="round" />
          <ellipse cx={952} cy={228} rx={38} ry={14} fill="#FFF2C8" opacity={0.6} filter="url(#sbBlur4)" />
        </g>
      ) : null}

      {/* ---------------- morning meltwater drips ---------------- */}
      {drips > 0.01 ? (
        <g opacity={drips}>
          {[0, 1, 2, 3, 4].map((i) => {
            const x0 = [700, 738, 664, 760, 684][i];
            const y0 = ceilY(x0) + 8;
            const ph = mod(t * (0.026 + i * 0.004) + i * 0.19, 1);
            const y = lerp(y0, 774 + (i % 2) * 10, easeIn(ph));
            return (
              <g key={i}>
                <line x1={x0} y1={y0} x2={x0} y2={y0 + 26} stroke="#CDEBFF" strokeWidth={5} strokeLinecap="round" opacity={0.45} />
                <ellipse cx={x0} cy={y} rx={7} ry={13} fill="#CDEBFF" opacity={0.92} />
                <circle cx={x0} cy={y - 5} r={2.5} fill="#FFFFFF" opacity={0.8} />
                {ph > 0.82 ? <path d={`M ${x0 - 18} ${y + 18} q 18 -14 36 0`} stroke="#9BD2F5" strokeWidth={4} fill="none" opacity={0.5} /> : null}
              </g>
            );
          })}
          <path d="M 650 786 Q 700 798 750 786" stroke="#8FC8EF" strokeWidth={6} fill="none" opacity={0.32} strokeLinecap="round" />
        </g>
      ) : null}

      {/* wet soak darkening the jacket */}
      {wet > 0.01 ? <ellipse cx={pose.x + 14} cy={pose.y - 96} rx={64} ry={96} fill="#0B3A68" opacity={0.45 * wet} filter="url(#sbBlur8)" /> : null}

      {/* ---------------- the rescue pole punching through ---------------- */}
      {pole >= 0 ? <Pole x={832} top={120} tip={lerp(236, 594, clamp(pole))} burst={p.poleBurst ?? 0} t={t} /> : null}
      {p.poleBurst && p.poleBurst > 0 ? (
        <g>
          <SnowChunks t={t} x={832} y={470} w={220} n={22} seed={41} o={0.95} fall={230} />
          <circle cx={832} cy={474} r={36 + clamp(p.poleBurst) * 60} fill="#D6ECFF" opacity={0.4 * clamp(p.poleBurst)} filter="url(#sbBlur8)" />
        </g>
      ) : null}

      {/* ---------------- the hole dug from above ---------------- */}
      {hole > 0.01 ? (
        <g>
          <clipPath id="holeClip"><ellipse cx={900} cy={414} rx={70 + hole * 170} ry={24 + hole * 64} /></clipPath>
          <g clipPath="url(#holeClip)">
            <rect x={700} y={320} width={420} height={220} fill="url(#sbHoleSky)" />
            <circle cx={836} cy={368} r={42} fill="#FFF6D6" opacity={0.9} />
            <Pine x={1020} y={430} s={0.42} snow={0} seed={3} dark />
            <Pine x={960} y={424} s={0.3} snow={0} seed={5} dark />
            <SnowChunks t={t} x={900} y={418} w={300} n={18} seed={47} o={0.85} fall={120} />
          </g>
          <ellipse cx={900} cy={414} rx={70 + hole * 170} ry={24 + hole * 64} fill="none" stroke="#EAF6FF" strokeWidth={18} opacity={0.22} />
          {/* the light spilling down */}
          <path d={`M ${900 - (70 + hole * 170)} 418 L ${900 + (70 + hole * 170)} 418 L 1040 800 L 690 800 Z`} fill="url(#sbHoleLight)" opacity={0.5 + hole * 0.5} />
        </g>
      ) : null}

      {/* ---------------- loose snow falling from the ceiling ---------------- */}
      {fallSnow > 0.01 ? (
        <g opacity={fallSnow}>
          <SnowChunks t={t} x={880} y={460} w={640} n={26} seed={53} o={0.9} fall={240} />
        </g>
      ) : null}

      {/* ---------------- closing foreground snow edges ---------------- */}
      <g>
        <path d="M 1500 500 Q 1570 650 1520 900 Q 1470 986 1310 980 L 1340 1010 Q 1620 1000 1600 760 Q 1620 560 1540 480 Z" fill="#0A1528" opacity={0.85} />
        <path d="M 450 250 L 436 250 L 462 330 L 420 402 L 482 470 L 450 548 L 494 620 L 446 704 L 486 792 L 438 878 L 478 956 L 420 1080 L 456 1080 L 520 950 L 480 870 L 530 790 L 490 704 L 538 620 L 496 548 L 526 468 L 466 400 L 506 330 L 482 250 Z" fill="#070B16" opacity={0.55} />
      </g>

      {/* ---------------- close-up overlays: tears, breath, frost ---------------- */}
      {close ? (
        <g>
          {(p.tears ?? 0) > 0.01 ? (
            <g>
              <TearStreak x={hx + 14} y={hy - 14} t={t + 12} len={112} o={clamp(p.tears)} />
              <TearStreak x={hx - 14} y={hy - 16} t={t + 26} len={132} o={clamp(p.tears) * 0.85} />
            </g>
          ) : null}
          {p.breath && p.breath > 0.01 ? (
            <g>
              <BreathPuff x={hx + 28} y={hy + 46} t={t} o={0.55 * clamp(p.breath)} scale={0.9} color="#E2F0FF" />
              {p.coldBreath ? <circle cx={hx + 50} cy={hy + 58} r={20} fill="#E2F0FF" opacity={0.25 * p.coldBreath} filter="url(#sbBlur4)" /> : null}
            </g>
          ) : null}
          {/* frost creeping in at frame edges (world coordinates around the head) */}
          {p.frost && p.frost > 0.01 ? (
            <g opacity={clamp(p.frost)}>
              <ellipse cx={hx - 320} cy={hy - 170} rx={260} ry={190} fill="#D6ECFF" opacity={0.5} filter="url(#sbBlur24)" />
              <ellipse cx={hx + 340} cy={hy + 190} rx={280} ry={180} fill="#BFE0FA" opacity={0.45} filter="url(#sbBlur24)" />
              <ellipse cx={hx + 300} cy={hy - 200} rx={200} ry={140} fill="#EAF6FF" opacity={0.3} filter="url(#sbBlur24)" />
            </g>
          ) : null}
          {p.lightEdge ? (
            <g opacity={0.85}>
              <path d={`M ${hx - 350} ${hy - 250} L ${hx - 180} ${hy - 250} L ${hx + 160} ${hy + 260} L ${hx - 60} ${hy + 260} Z`} fill="#FFF3C8" opacity={0.12} />
            </g>
          ) : null}
        </g>
      ) : null}

      {/* glow from the phone / camera framing dark */}
      {p.dim ? <rect x={-600} y={-600} width={3120} height={2300} fill="#03060E" opacity={clamp(p.dim)} /> : null}
      {p.wet > 0.3 ? <Snowfall t={t} n={0} /> : null}
    </g>
  );
};

/** The SUV body in the pocket, with snow load, cracked glass and a dead lamp. */
const CarBodyCrashed: React.FC<{ t: number; morning?: boolean }> = ({ t, morning }) => {
  const body = COL.car, dark = COL.carDark, light = COL.carLight;
  const wheel = (wx: number) => (
    <g transform={`translate(${wx} 48)`}>
      <circle r={39} fill="#090B12" />
      <circle r={30} fill="#161B27" />
      <circle r={20} fill="#46556C" />
      <circle r={8} fill="#1C2230" />
    </g>
  );
  return (
    <g>
      <ellipse cx={0} cy={92} rx={180} ry={16} fill="#000" opacity={0.45} />
      <path d="M -162 20 L -154 -26 Q -130 -50 -76 -52 L -38 -88 Q 6 -102 58 -94 L 108 -58 Q 150 -48 164 -16 L 172 14 Q 172 40 148 44 L -150 44 Q -170 38 -162 20 Z" fill={body} stroke="#0F0A0E" strokeWidth={5} strokeLinejoin="round" />
      <path d="M -160 22 Q 0 34 166 14 L 170 24 Q 170 42 148 45 L -148 45 Q -164 40 -160 22 Z" fill={dark} />
      <path d="M -70 -44 Q 0 -58 100 -48 L 120 -26 Q 20 -32 -140 -20 L -144 -28 Z" fill={light} opacity={0.42} />
      {/* windows with crack webs */}
      <path d="M 8 -82 L 56 -86 Q 82 -76 96 -56 L 24 -56 Z" fill="#142A45" stroke="#0F0A0E" strokeWidth={4} />
      <path d="M -8 -80 L -38 -78 L -64 -56 L -18 -56 Z" fill="#142A45" stroke="#0F0A0E" strokeWidth={4} />
      <path d="M 34 -82 L 18 -66 L 42 -64 L 30 -54 M 46 -80 L 62 -68 L 50 -60" stroke="#C9E2F6" strokeWidth={3} fill="none" opacity={0.75} />
      <path d="M -22 -78 L -38 -66 L -14 -64 M -50 -66 L -64 -58" stroke="#C9E2F6" strokeWidth={3} fill="none" opacity={0.7} />
      <path d="M -10 -80 L -16 -56 M -76 -52 L -78 38 M 40 -54 L 40 36" stroke="#2A1116" strokeWidth={4} opacity={0.8} fill="none" />
      {/* crumpled hood + dead lamp */}
      <path d="M 104 -50 L 148 -32 L 126 -12 L 162 2 L 120 18 L 156 30 L 104 36 L 88 -8 Z" fill="#250F14" opacity={0.78} />
      <path d="M 128 -38 L 152 -22 L 134 -12 L 154 6 M 116 18 L 144 26" stroke="#EACDB4" strokeWidth={3} opacity={0.6} fill="none" />
      <ellipse cx={166} cy={2} rx={15} ry={9} fill="#5B4A3A" stroke="#1B0E12" strokeWidth={4} />
      <path d="M 156 -2 l 10 8 l 10 -8" stroke="#1B0E12" strokeWidth={3} fill="none" />
      <ellipse cx={-166} cy={0} rx={10} ry={11} fill="#4B161C" stroke="#1B0E12" strokeWidth={4} />
      {/* snow load on roof and rear */}
      <path d="M -64 -92 Q 4 -114 74 -95 Q 42 -106 6 -105 Q -30 -106 -64 -92 Z" fill="#D7E9F9" opacity={0.9} />
      <path d="M -150 -32 Q -128 -54 -76 -56 L -40 -90 L -24 -92 L -62 -52 Q -118 -48 -136 -28 Z" fill="#BFD8EF" opacity={0.55} />
      {wheel(-98)}
      {wheel(102)}
      {/* frost */}
      <path d="M 8 -82 L 26 -84 L 10 -60 Z" fill="#D6ECFF" opacity={0.25} />
      {morning ? <ellipse cx={92} cy={-50} rx={90} ry={26} fill="#FFE1A8" opacity={0.22} /> : null}
    </g>
  );
};

export const CutawayScene: React.FC<{ t: number; len: number; p: P }> = ({ t, len, p }) => <UnderWorld t={t} len={len} p={p} close={false} />;
export const DadCloseScene: React.FC<{ t: number; len: number; p: P }> = ({ t, len, p }) => <UnderWorld t={t} len={len} p={p} close />;
