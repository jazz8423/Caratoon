import React from 'react';
import { clamp, lerp, kf, easeOut, easeInOut, easeIn, camT, rnd, FONT, Hero, basePose, poseAt, faceAt, type Pose, type Expr } from '../../engine';
import { COL, DAD, DAD_CASUAL, LEO, LEO_CASUAL, LEO_PJ, SARAH, Snowfall, WrappedGift, ToyTrain, Bike, Pine, mod, BreathPuff } from './art';

type P = Record<string, any>;

// =================================================================================================================
// The warm world above the snow: the family kitchen, the front window, and the three memories Dad holds on to.
// =================================================================================================================

const Win: React.FC<{ x: number; y: number; w: number; h: number; t: number; kind?: 'dawn' | 'day' | 'grey' | 'dusk' | 'night'; snow?: number; seed?: number }> = ({
  x, y, w, h, t, kind = 'dawn', snow = 1, seed = 3,
}) => {
  const id = `hw${x}_${y}`;
  const sky = kind === 'day' ? '#9CC8EC' : kind === 'grey' ? '#A9B8CD' : kind === 'dusk' ? '#5C4E86' : kind === 'night' ? '#101B3A' : '#E8B58C';
  const sky2 = kind === 'day' ? '#DDEFFB' : kind === 'grey' ? '#D8E2EE' : kind === 'dusk' ? '#F0A66C' : kind === 'night' ? '#253C6B' : '#F7DFC0';
  return (
    <g>
      <clipPath id={id}><rect x={x} y={y} width={w} height={h} rx={10} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <rect x={x} y={y} width={w} height={h} fill={sky} />
        <rect x={x} y={y + h * 0.45} width={w} height={h * 0.55} fill={sky2} />
        {(kind === 'dawn' || kind === 'dusk' || kind === 'day') ? (
          <g>
            <circle cx={x + w * 0.62} cy={y + h * 0.56} r={w * 0.3} fill={kind === 'day' ? '#FFF3C8' : '#FFD9A0'} opacity={0.55} filter="url(#sbBlur14)" />
            <circle cx={x + w * 0.62} cy={y + h * 0.56} r={w * 0.08} fill="#FFF4D8" />
          </g>
        ) : null}
        <path d={`M ${x} ${y + h * 0.84} Q ${x + w * 0.3} ${y + h * 0.7} ${x + w * 0.6} ${y + h * 0.8} Q ${x + w * 0.82} ${y + h * 0.7} ${x + w} ${y + h * 0.8} L ${x + w} ${y + h} L ${x} ${y + h} Z`} fill="#F3FAFF" />
        <path d={`M ${x} ${y + h * 0.92} Q ${x + w * 0.45} ${y + h * 0.82} ${x + w} ${y + h * 0.93} L ${x + w} ${y + h} L ${x} ${y + h} Z`} fill="#D4E4F4" />
        <Pine x={x + w * 0.18} y={y + h * 0.82} s={w * 0.0011} snow={0.85} seed={seed} dark />
        <Pine x={x + w * 0.83} y={y + h * 0.86} s={w * 0.0009} snow={0.85} seed={seed + 5} dark />
        {snow > 0 ? <Snowfall t={t} n={26} x0={x} y0={y} w={w} h={h} wind={0.7} seed={seed + 9} o={0.85 * snow} /> : null}
      </g>
      <rect x={x} y={y} width={w} height={h} rx={10} fill="none" stroke="#F7F1E7" strokeWidth={18} />
      <rect x={x - 8} y={y - 8} width={w + 16} height={h + 16} rx={14} fill="none" stroke="#9C7B5F" strokeWidth={10} />
      <line x1={x + w / 2} y1={y} x2={x + w / 2} y2={y + h} stroke="#F7F1E7" strokeWidth={12} />
      <line x1={x} y1={y + h * 0.48} x2={x + w} y2={y + h * 0.48} stroke="#F7F1E7" strokeWidth={12} />
      <rect x={x - 34} y={y + h + 2} width={w + 68} height={26} rx={8} fill="#B89473" stroke="#6E5441" strokeWidth={6} />
    </g>
  );
};

const Pot: React.FC<{ x: number; y: number; t: number; s?: number; steam?: boolean }> = ({ x, y, t, s = 1, steam = true }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={96} ry={18} fill="#000" opacity={0.2} />
    <path d="M -86 -28 L -96 4 Q 0 28 96 4 L 86 -28 Z" fill="#3B3F4A" stroke="#15171E" strokeWidth={6} />
    <ellipse cx={0} cy={-28} rx={86} ry={20} fill="#565B68" stroke="#15171E" strokeWidth={6} />
    <ellipse cx={0} cy={-26} rx={74} ry={14} fill="#E8B25C" />
    <ellipse cx={-22} cy={-28} rx={30} ry={8} fill="#F7D28C" />
    <rect x={-118} y={-22} width={36} height={14} rx={7} fill="#23262E" />
    <rect x={82} y={-22} width={36} height={14} rx={7} fill="#23262E" />
    {steam ? [0, 1, 2].map((i) => {
      const ph = mod(t * 0.03 + i * 0.33, 1);
      return <path key={i} d={`M ${-34 + i * 36} -44 q ${-18 + Math.sin(ph * 6 + i) * 16} -34 ${4} -62 q ${16} -26 ${-6 + Math.sin(ph * 5 + i) * 10} -54`} stroke="#FFF7EA" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.5 * (1 - ph) * (1 - ph) * 2} />;
    }) : null}
  </g>
);

const WallClock: React.FC<{ x: number; y: number; time: string }> = ({ x, y, time }) => {
  const parts = time.split(':').map(Number);
  const hh = parts[0] % 12, mm = parts[1] || 0;
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={66} fill="#D7C2A6" stroke="#5C4433" strokeWidth={10} />
      <circle r={50} fill="#FFF8EA" stroke="#B79E82" strokeWidth={4} />
      {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={0} y1={-44} x2={0} y2={i % 3 === 0 ? -34 : -38} stroke="#5C4433" strokeWidth={i % 3 === 0 ? 6 : 3} transform={`rotate(${i * 30})`} />)}
      <line x1={0} y1={0} x2={0} y2={-26} stroke="#2B211B" strokeWidth={8} strokeLinecap="round" transform={`rotate(${hh * 30 + mm * 0.5})`} />
      <line x1={0} y1={0} x2={0} y2={-38} stroke="#2B211B" strokeWidth={5} strokeLinecap="round" transform={`rotate(${mm * 6})`} />
      <circle r={6} fill="#C4553B" />
    </g>
  );
};

const HERO_R = 'rimR';
const HERO_L = 'rimL';
const PStand = (x: number, y: number, s: number, o: Partial<Pose> = {}): Pose => ({
  ...basePose, x, y, scale: s, yaw: 0.35, facing: 1, tilt: 0, headTilt: 0, look: 0.3, expr: 'neutral', armL: { a: 20, b: 20 }, armR: { a: 24, b: 22 }, legL: { a: 10, b: -4 }, legR: { a: -8, b: -4 }, ...o,
} as Pose);

// ---------------------------------------------------------------------------------------------------------------
// Kitchen: cream walls, warm pendant light, a window on the left, a griddle of pancakes, the table in front.
// ---------------------------------------------------------------------------------------------------------------

const KitchenBack: React.FC<{ t: number; kind: 'dawn' | 'day' | 'grey' | 'dusk'; clock: string; dark?: boolean; warm?: number; windowSeed?: number }> = ({ t, kind, clock, dark = false, warm = 1, windowSeed = 3 }) => (
  <g>
    <rect x={-200} y={-200} width={2320} height={1400} fill="#EADBC6" />
    <rect x={-200} y={-200} width={2320} height={160} fill="#E2D0B8" />
    <rect x={-200} y={600} width={2320} height={64} fill="#B7C7C2" />
    <rect x={-200} y={664} width={2320} height={420} fill="#E6D7C2" />
    {Array.from({ length: 13 }).map((_, i) => <line key={i} x1={-160 + i * 186} y1={670} x2={-160 + i * 186} y2={1080} stroke="#D3C1A9" strokeWidth={5} opacity={0.7} />)}
    <Win x={110} y={150} w={430} h={410} t={t} kind={kind} snow={1} seed={windowSeed} />
    <WallClock x={720} y={250} time={clock} />
    {/* upper cabinets */}
    <g>
      <rect x={860} y={110} width={560} height={330} rx={10} fill="#93AFA8" stroke="#4F6A66" strokeWidth={8} />
      <line x1={1140} y1={110} x2={1140} y2={440} stroke="#4F6A66" strokeWidth={8} />
      <line x1={860} y1={300} x2={1420} y2={300} stroke="#4F6A66" strokeWidth={5} opacity={0.5} />
      <rect x={1100} y={330} width={12} height={54} rx={6} fill="#E9D8B8" />
      <rect x={1168} y={330} width={12} height={54} rx={6} fill="#E9D8B8" />
      <rect x={900} y={132} width={220} height={140} rx={8} fill="#A8C1BA" opacity={0.5} />
    </g>
    {/* open shelf with jars */}
    <rect x={1480} y={150} width={300} height={16} rx={6} fill="#9A7A5C" />
    {[0, 1, 2].map((i) => (
      <g key={i} transform={`translate(${1520 + i * 86} 150)`}>
        <rect x={-26} y={-84 + i * 8} width={52} height={84 - i * 8} rx={10} fill={['#E8B25C', '#C4553B', '#F1E6D2'][i]} stroke="#6E5441" strokeWidth={5} />
        <rect x={-30} y={-96 + i * 8} width={60} height={16} rx={6} fill="#6E5441" />
      </g>
    ))}
    {/* counter + stove */}
    <rect x={60} y={664} width={1400} height={38} fill="#8A6A4F" />
    <rect x={60} y={702} width={1400} height={20} fill="#6E5441" />
    {/* lower cabinets */}
    <rect x={360} y={722} width={1100} height={330} fill="#7E9B94" />
    {Array.from({ length: 5 }).map((_, i) => <rect key={i} x={380 + i * 214} y={744} width={190} height={286} rx={8} fill="none" stroke="#54706B" strokeWidth={7} />)}
    {Array.from({ length: 5 }).map((_, i) => <rect key={i} x={462 + i * 214} y={772} width={26} height={12} rx={6} fill="#EBDCBE" />)}
    {/* sink */}
    <path d="M 150 664 L 340 664 L 322 700 L 168 700 Z" fill="#C6D5D6" stroke="#7F9296" strokeWidth={5} />
    <path d="M 236 660 Q 240 580 290 580 L 300 580" stroke="#8E9EA2" strokeWidth={14} fill="none" strokeLinecap="round" />
    {/* griddle + pot */}
    <rect x={780} y={650} width={300} height={20} rx={8} fill="#2A2D35" />
    <Pot x={930} y={642} t={t} s={1.05} steam />
    <ellipse cx={930} cy={630} rx={128} ry={54} fill="url(#sbWarmGlow)" opacity={0.35 * warm} />
    {/* oven with clock */}
    <rect x={1500} y={520} width={360} height={130} rx={14} fill="#D8DEE0" stroke="#7C8B90" strokeWidth={8} />
    <rect x={1540} y={690} width={280} height={170} rx={12} fill="#3A3F48" stroke="#15171E" strokeWidth={8} />
    <rect x={1570} y={716} width={220} height={100} rx={8} fill="#FFB15A" opacity={0.35 + 0.08 * Math.sin(t * 0.2)} />
    <rect x={1560} y={664} width={240} height={18} rx={8} fill="#C9D1D4" />
    {[0, 1, 2, 3].map((i) => <circle key={i} cx={1584 + i * 64} cy={560} r={14} fill="#535E63" />)}
    <rect x={1570} y={540} width={130} height={36} rx={6} fill="#1B2A24" />
    <text x={1635} y={566} textAnchor="middle" fontFamily={FONT.ui} fontSize={22} fill="#8DFFB0">{clock}</text>
    {/* fridge with Leo's drawings */}
    <rect x={1672} y={120} width={290} height={786} rx={18} fill="#E9E3D6" stroke="#9A9384" strokeWidth={8} />
    <line x1={1672} y1={470} x2={1962} y2={470} stroke="#9A9384" strokeWidth={8} />
    <rect x={1696} y={440} width={16} height={104} rx={8} fill="#8A8478" />
    <rect x={1696} y={494} width={16} height={104} rx={8} fill="#8A8478" />
    <g transform="translate(1800 270)">
      <rect x={-86} y={-70} width={172} height={130} rx={4} fill="#FFFDF7" transform="rotate(-4)" />
      <circle cx={-28} cy={-6} r={26} fill="#F2C05C" />
      <circle cx={36} cy={-14} r={20} fill="#E2695B" />
      <path d="M -56 44 L -12 10 L 22 40 L 52 14 L 72 44" stroke="#4A8C6A" strokeWidth={8} fill="none" strokeLinecap="round" />
    </g>
    <g transform="translate(1820 370)">
      <rect x={-62} y={-46} width={124} height={92} rx={4} fill="#FFF1C8" transform="rotate(6)" />
      <path d="M -34 10 L -4 -20 L 16 4 L 36 -14" stroke="#C4553B" strokeWidth={9} fill="none" strokeLinecap="round" />
      <circle cx={-36} cy={-10} r={9} fill="#D4543E" /><circle cx={8} cy={24} r={9} fill="#D4543E" /><circle cx={40} cy={22} r={9} fill="#4F7FC0" />
    </g>
    {/* pendant lamps */}
    {[500, 1010, 1440].map((lx, i) => (
      <g key={i}>
        <line x1={lx} y1={-100} x2={lx} y2={110 + i * 14} stroke="#54402F" strokeWidth={7} />
        <path d={`M ${lx - 70} ${160 + i * 14} L ${lx - 30} ${106 + i * 14} L ${lx + 30} ${106 + i * 14} L ${lx + 70} ${160 + i * 14} Z`} fill={['#E9B45C', '#D9794C', '#E9B45C'][i]} stroke="#54402F" strokeWidth={7} />
        <ellipse cx={lx} cy={190 + i * 14} rx={120} ry={72} fill="#FFDF9E" opacity={0.28 * warm} filter="url(#sbBlur24)" />
      </g>
    ))}
    {/* warm window light shaft */}
    <path d="M 540 160 L 1180 320 L 1300 1080 L 180 1080 Z" fill="#FFE8B8" opacity={0.1 * warm} />
    {dark ? <rect x={-200} y={-200} width={2320} height={1400} fill="#1A2338" opacity={dark ? 0.42 : 0} /> : null}
  </g>
);

const TableTop: React.FC<{ t: number; y?: number }> = ({ t, y = 806 }) => (
  <g>
    <ellipse cx={960} cy={y + 96} rx={640} ry={70} fill="#000" opacity={0.16} />
    <rect x={560} y={y + 18} width={42} height={230} fill="#7A5A40" stroke="#4C3727" strokeWidth={7} />
    <rect x={1318} y={y + 18} width={42} height={230} fill="#7A5A40" stroke="#4C3727" strokeWidth={7} />
    <path d={`M 330 ${y} Q 960 ${y - 66} 1590 ${y} L 1560 ${y + 46} Q 960 ${y + 4} 360 ${y + 46} Z`} fill="#B07E52" stroke="#5E4129" strokeWidth={8} />
    <path d={`M 360 ${y + 46} Q 960 ${y + 4} 1560 ${y + 46} L 1548 ${y + 72} Q 960 ${y + 36} 372 ${y + 72} Z`} fill="#8A603E" />
  </g>
);

const PlateStack: React.FC<{ x: number; y: number; s?: number; n?: number }> = ({ x, y, s = 1, n = 4 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={8} rx={116} ry={26} fill="#000" opacity={0.2} />
    {Array.from({ length: n }).map((_, i) => (
      <g key={i} transform={`translate(0 ${-i * 15})`}>
        <ellipse cx={0} cy={0} rx={108} ry={24} fill="#E9DFD0" stroke="#9C8468" strokeWidth={5} />
        <ellipse cx={0} cy={-4} rx={100} ry={18} fill="#F5B95E" />
        {i === n - 1 ? <g><ellipse cx={-18} cy={-8} rx={62} ry={12} fill="#F9D28E" /><rect x={-38} y={-18} width={26} height={18} rx={7} fill="#FFF3D0" /><circle cx={26} cy={-10} r={8} fill="#D8452F" /></g> : null}
      </g>
    ))}
  </g>
);

const Mug: React.FC<{ x: number; y: number; s?: number; t: number; color?: string; steam?: boolean }> = ({ x, y, s = 1, t, color = '#D9794C', steam = true }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={30} rx={46} ry={10} fill="#000" opacity={0.18} />
    <path d="M 34 -18 Q 72 -14 62 12 Q 56 26 34 20" stroke={color} strokeWidth={13} fill="none" strokeLinecap="round" />
    <path d="M -38 -40 L -32 26 Q 0 40 32 26 L 38 -40 Z" fill={color} stroke="#3B2518" strokeWidth={6} />
    <ellipse cx={0} cy={-40} rx={38} ry={12} fill="#6E3A26" stroke="#3B2518" strokeWidth={6} />
    <ellipse cx={0} cy={-40} rx={30} ry={8} fill="#5A2E1E" />
    {steam ? [0, 1].map((i) => { const ph = mod(t * 0.035 + i * 0.5, 1); return <path key={i} d={`M ${-14 + i * 26} -52 q -14 -24 2 -42 q 14 -18 -2 -34`} stroke="#FFF8EC" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.5 * (1 - ph)} />; }) : null}
  </g>
);

// ---------------------------------------------------------------------------------------------------------------
// HomeScene: one entry point for every warm-world picture.
// ---------------------------------------------------------------------------------------------------------------

export const HomeScene: React.FC<{ t: number; len: number; p: P }> = ({ t, len, p }) => {
  const mode: string = p.mode ?? 'kitchen';
  const kind: 'dawn' | 'day' | 'grey' | 'dusk' = p.kind ?? 'dawn';
  const clock: string = p.clock ?? '7:10';
  const cam = { z: p.z ?? 1, cx: p.cx ?? 960, cy: p.cy ?? 540 };
  const smile = Math.sin(t * 0.06) * 2;

  // ============================== MEMORY: teaching Leo to ride ===============================================
  if (mode === 'bike') {
    const prog = clamp(t / Math.max(1, len));
    const wheels = t * 7;
    const lx = 880;
    // Leo rides in a straight line; Dad runs behind, then lets go
    const release = clamp((t - len * 0.52) / 18);
    const dx = lx - 250 - release * 120 + Math.sin(t * 0.12) * 6;
    const leoP: Pose = {
      ...basePose, x: lx - 8, y: 714, scale: 1.02, yaw: 0.1, facing: 1, tilt: 2, headTilt: -2 - release * 2, look: 0.4, expr: 'happy',
      armL: { a: 58, b: 14 }, armR: { a: 62, b: 12 }, legL: { a: 58, b: -52 }, legR: { a: 96, b: -62 }, blink: 0,
    };
    const dadP: Pose = {
      ...basePose, x: dx, y: 760, scale: 1.5, yaw: 0.25, facing: 1, tilt: lerp(14, 4, release), headTilt: -4, look: 0.5, expr: release > 0.4 ? 'happy' : 'worried',
      armL: { a: lerp(74, 36, release), b: lerp(20, 60, release) }, armR: { a: lerp(82, 44, release), b: lerp(16, 58, release) },
      legL: { a: 36 + Math.sin(t * 0.55) * 24, b: -34 }, legR: { a: 36 - Math.sin(t * 0.55) * 24, b: -30 }, blink: 0,
    };
    const bikeX = lx + 26 + easeInOut(clamp((t - 20) / Math.max(1, len - 20))) * 250;
    const bikeY = 852;
    return (
      <g transform={camT(cam.cx, cam.cy, cam.z)}>
        <rect x={-200} y={-200} width={2320} height={760} fill="#8EC7EE" />
        <rect x={-200} y={300} width={2320} height={280} fill="#D7EEFB" />
        <circle cx={1520} cy={160} r={200} fill="#FFF1C4" opacity={0.6} filter="url(#sbBlur24)" />
        <circle cx={1520} cy={160} r={64} fill="#FFF7DC" />
        {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={mod(260 + i * 520 + t * 0.6, 2300) - 200} cy={130 + (i % 2) * 62} rx={170} ry={40} fill="#FFFFFF" opacity={0.55} filter="url(#sbBlur8)" />)}
        <path d="M -200 470 Q 300 420 700 456 Q 1100 400 1500 448 Q 1800 420 2200 456 L 2200 640 L -200 640 Z" fill="#7DA98B" />
        <path d="M -200 520 Q 400 480 900 516 Q 1400 470 2200 516 L 2200 660 L -200 660 Z" fill="#6C9A7E" />
        <Pine x={180} y={560} s={1.5} snow={0.2} seed={8} lit="#4E8670" />
        <Pine x={330} y={548} s={1.2} snow={0.2} seed={11} lit="#5A927A" />
        <Pine x={1700} y={564} s={1.7} snow={0.2} seed={13} lit="#4E8670" />
        <Pine x={1860} y={548} s={1.2} snow={0.2} seed={15} lit="#5A927A" />
        {/* houses on the street */}
        <g transform="translate(1260 430)">
          <path d="M -120 0 L -120 -116 L 0 -204 L 120 -116 L 120 0 Z" fill="#EADDC8" stroke="#6E5441" strokeWidth={7} />
          <path d="M -150 -108 L 0 -222 L 150 -108" stroke="#A8523D" strokeWidth={20} fill="none" strokeLinecap="round" />
          <rect x={-48} y={-96} width={40} height={46} fill="#8FC3E6" stroke="#6E5441" strokeWidth={5} />
          <rect x={12} y={-96} width={40} height={46} fill="#8FC3E6" stroke="#6E5441" strokeWidth={5} />
          <rect x={-24} y={-44} width={48} height={44} fill="#A8523D" stroke="#6E5441" strokeWidth={5} />
        </g>
        {/* pavement */}
        <rect x={-200} y={600} width={2320} height={140} fill="#B9BFC8" />
        <rect x={-200} y={598} width={2320} height={16} fill="#D8DDE4" />
        <rect x={-200} y={740} width={2320} height={620} fill="#6B7482" />
        <path d="M -200 880 L 2200 880" stroke="#E6D08A" strokeWidth={12} strokeDasharray="110 90" opacity={0.75} />
        {/* warm shadows */}
        <ellipse cx={lx + 30} cy={934} rx={330} ry={40} fill="#1B2230" opacity={0.28} />
        <Hero look={DAD_CASUAL} pose={dadP} rimId={HERO_R} shadow={0} />
        <Bike x={bikeX} y={bikeY} s={1.72} wheelRot={bikeX * 1.6} training={false} />
        <Hero look={LEO_CASUAL} pose={{ ...leoP, x: bikeX - 14 }} rimId={HERO_R} shadow={0} />
        {/* speed lines */}
        {Array.from({ length: 7 }).map((_, i) => (
          <line key={i} x1={bikeX - 330 - i * 30 - (t * 9) % 40} y1={720 + i * 26} x2={bikeX - 250 - i * 30 - (t * 9) % 40} y2={720 + i * 26} stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" opacity={0.45 * (0.4 + release)} />
        ))}
        <ellipse cx={960} cy={560} rx={1100} ry={520} fill="#FFE9BC" opacity={0.1} />
      </g>
    );
  }

  // ============================== MEMORY: holding Dad's thumb in the parking lot ============================
  if (mode === 'thumb') {
    // close-up: Dad's big hand hangs down; Leo's small hand grips his thumb
    const push = kf(t, [[0, 0], [len, 1]]);
    const sway = Math.sin(t * 0.055) * 10;
    return (
      <g transform={camT(cam.cx, cam.cy, cam.z)}>
        <rect x={-200} y={-200} width={2320} height={1400} fill="#9AA4B2" />
        <rect x={-200} y={-200} width={2320} height={420} fill="#C9D3DF" />
        {/* blurred parked cars + storefront */}
        <ellipse cx={420} cy={520} rx={320} ry={130} fill="#7B8798" opacity={0.65} filter="url(#sbBlur24)" />
        <ellipse cx={1540} cy={540} rx={350} ry={140} fill="#8893A4" opacity={0.65} filter="url(#sbBlur24)" />
        <rect x={-200} y={640} width={2320} height={700} fill="#687282" />
        {Array.from({ length: 9 }).map((_, i) => <rect key={i} x={-160 + i * 280 - push * 60} y={690 + (i % 2) * 24} width={150} height={26} rx={10} fill="#E9D68C" opacity={0.5} />)}
        <ellipse cx={960} cy={980} rx={640} ry={100} fill="#2A3342" opacity={0.4} />
        {/* Dad's arm coming down from top right, jacket cuff, hand, thumb */}
        <g transform={`translate(${40 + sway} ${0})`}>
          <path d="M 1320 -120 L 1530 -120 L 1420 360 L 1210 340 Z" fill={DAD_CASUAL.jacket} stroke="#1D2A26" strokeWidth={14} strokeLinejoin="round" />
          <path d="M 1210 340 L 1420 360 L 1396 440 L 1196 414 Z" fill={DAD_CASUAL.accent} stroke="#1D2A26" strokeWidth={12} />
          {/* palm */}
          <path d="M 1196 410 Q 1110 500 1130 650 Q 1150 760 1260 790 Q 1370 790 1392 690 L 1396 436 Z" fill={DAD_CASUAL.skin} stroke="#3A2418" strokeWidth={14} strokeLinejoin="round" />
          {/* fingers curled down */}
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <rect x={1136 + i * 58} y={700} width={54} height={190 - i * 12} rx={27} fill={DAD_CASUAL.skin} stroke="#3A2418" strokeWidth={13} />
              <path d={`M ${1146 + i * 58} ${812 - i * 10} q 20 12 40 0`} stroke={DAD_CASUAL.skinShade} strokeWidth={9} fill="none" strokeLinecap="round" />
            </g>
          ))}
          {/* the thumb, sticking out to the left */}
          <path d="M 1136 500 Q 1030 520 984 590 Q 972 642 1016 670 Q 1064 682 1094 632 Q 1120 592 1150 594 Z" fill={DAD_CASUAL.skin} stroke="#3A2418" strokeWidth={14} strokeLinejoin="round" />
          <ellipse cx={1030} cy={614} rx={26} ry={30} fill="#EDC0A0" stroke="#3A2418" strokeWidth={8} />
        </g>
        {/* Leo's small arm from lower left + hand wrapped round the thumb */}
        <g transform={`translate(${-sway * 0.6} ${sway * 0.4})`}>
          <path d="M 420 1130 L 520 1130 L 700 760 L 610 720 Z" fill={LEO_CASUAL.jacket} stroke="#16233C" strokeWidth={14} strokeLinejoin="round" />
          <path d="M 600 740 L 690 776 L 716 730 L 628 690 Z" fill={LEO_CASUAL.accent} stroke="#16233C" strokeWidth={12} />
          {/* Leo's hand: palm + four little fingers curled over the thumb */}
          <path d="M 628 692 Q 660 610 760 588 Q 840 580 862 632 Q 870 690 800 716 Q 730 744 700 760 Z" fill={LEO_CASUAL.skin} stroke="#3A2418" strokeWidth={13} strokeLinejoin="round" />
          {[0, 1, 2, 3].map((i) => (
            <g key={i} transform={`translate(${760 + i * 26} ${566 - i * 8}) rotate(${-18 + i * 12})`}>
              <rect x={-15} y={0} width={30} height={72} rx={15} fill={LEO_CASUAL.skin} stroke="#3A2418" strokeWidth={11} />
            </g>
          ))}
          {/* sleeve seams */}
          <path d="M 640 720 Q 680 690 720 700" stroke="#16233C" strokeWidth={8} fill="none" opacity={0.6} />
        </g>
        {/* small warm highlight */}
        <ellipse cx={980} cy={620} rx={340} ry={230} fill="#FFE9C0" opacity={0.12} filter="url(#sbBlur24)" />
      </g>
    );
  }

  // ============================== MEMORY: dinner, Sarah laughing ============================================
  if (mode === 'dinner') {
    const sway = Math.sin(t * 0.14);
    const sarahP: Pose = {
      ...basePose, x: 560, y: 780, scale: 1.62, yaw: 0.2, facing: 1, tilt: -6 + sway * 3, headTilt: -12 + sway * 4, look: 0.5, expr: 'happy',
      armL: { a: 160, b: 64 }, armR: { a: 22, b: 40 }, blink: 0, handL: 'open',
    };
    const leoP: Pose = {
      ...basePose, x: 1330, y: 800, scale: 0.92, yaw: -0.3, facing: -1, tilt: 2, headTilt: 4 + sway * 2, look: 0.4, expr: 'happy',
      armL: { a: 26, b: 30 }, armR: { a: 76, b: 26 }, blink: 0,
    };
    const dadP: Pose = {
      ...basePose, x: 1600, y: 806, scale: 1.24, yaw: -0.35, facing: -1, tilt: 2, headTilt: 3, look: 0.45, expr: 'happy',
      armL: { a: 34, b: 30 }, armR: { a: 58, b: 40 }, blink: 0,
    };
    return (
      <g transform={camT(cam.cx, cam.cy, cam.z)}>
        <rect x={-200} y={-200} width={2320} height={1400} fill="#2C2438" />
        <rect x={-200} y={640} width={2320} height={460} fill="#3C2E44" />
        <Win x={1220} y={130} w={420} h={360} t={t} kind="night" snow={0.7} seed={12} />
        <rect x={120} y={130} width={330} height={380} rx={12} fill="#4A3A52" stroke="#2A2030" strokeWidth={12} />
        {Array.from({ length: 6 }).map((_, i) => <rect key={i} x={150} y={170 + i * 52} width={270} height={14} rx={6} fill="#E0B06C" opacity={0.55} />)}
        {/* hanging lamp */}
        <line x1={960} y1={-100} x2={960} y2={180} stroke="#1A1520" strokeWidth={8} />
        <path d="M 880 220 L 920 168 L 1000 168 L 1040 220 Z" fill="#E0A04E" stroke="#1A1520" strokeWidth={8} />
        <ellipse cx={960} cy={330} rx={520} ry={190} fill="#FFCF86" opacity={0.3 + 0.04 * Math.sin(t * 0.1)} filter="url(#sbBlur24)" />
        <ellipse cx={960} cy={760} rx={660} ry={180} fill="#B57A3E" opacity={0.16} />
        {/* table + dishes in front */}
        <ellipse cx={960} cy={892} rx={760} ry={90} fill="#FFDFA6" opacity={0.22} />
        <path d="M 200 862 Q 960 800 1720 862 L 1790 1080 L 130 1080 Z" fill="#8A5E3C" stroke="#3E2A1C" strokeWidth={10} />
        <ellipse cx={580} cy={862} rx={150} ry={34} fill="#F4EADB" stroke="#8A6E52" strokeWidth={6} />
        <ellipse cx={580} cy={856} rx={112} ry={22} fill="#E6A24E" />
        <ellipse cx={1310} cy={862} rx={132} ry={30} fill="#F4EADB" stroke="#8A6E52" strokeWidth={6} />
        <ellipse cx={1310} cy={856} rx={98} ry={19} fill="#E6A24E" />
        <g transform="translate(960 830)"><rect x={-30} y={-84} width={60} height={84} rx={12} fill="#8FB7D9" opacity={0.8} /><rect x={-20} y={-120} width={40} height={44} rx={10} fill="#C8E0F4" opacity={0.7} /></g>
        <Hero look={SARAH} pose={sarahP} rimId={HERO_R} shadow={0} />
        <Hero look={LEO_CASUAL} pose={leoP} rimId={HERO_R} shadow={0} />
        <Hero look={DAD_CASUAL} pose={dadP} rimId={HERO_R} shadow={0} />
        {/* laugh marks */}
        {[0, 1, 2].map((i) => { const ph = mod(t * 0.06 + i * 0.33, 1); return <path key={i} d={`M ${640 + i * 26 + ph * 30} ${320 - i * 16 - ph * 40} q 14 -18 0 -34`} stroke="#FFE7B0" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.7 * (1 - ph)} />; })}
        <rect x={-200} y={-200} width={2320} height={1400} fill="#3B1E3A" opacity={0.12} />
      </g>
    );
  }

  // ============================== THE LIVING ROOM / FRONT WINDOW =============================================
  if (mode === 'living' || mode === 'driveway') {
    // Big picture window with the empty driveway; Leo (pajamas) sits on the window seat, watching.
    const mom = !!p.mom;
    const leoLook: Pose = {
      ...basePose, x: 660, y: 892, scale: 1.28, yaw: -0.72, facing: 1, look: 0.9, tilt: 6, headTilt: -2 + Math.sin(t * 0.05) * 1.5, expr: p.expr ?? 'tired',
      armL: { a: 74, b: 34 }, armR: { a: 78, b: 30 }, legL: { a: 84, b: -80 }, legR: { a: 84, b: -80 }, blink: 0.3,
    };
    const momLook: Pose = {
      ...basePose, x: 1430, y: 884, scale: 1.22, yaw: -0.4, facing: -1, look: -0.3, tilt: 4, headTilt: 8, expr: 'worried',
      armL: { a: 30, b: 40 }, armR: { a: 96, b: 28 }, blink: 0,
    };
    const sky = kind === 'day' ? '#BFD9EF' : kind === 'grey' ? '#9DAEC4' : kind === 'dusk' ? '#7B6A9A' : '#2B3C60';
    const sky2 = kind === 'day' ? '#F4F8FC' : kind === 'grey' ? '#D4DEEA' : kind === 'dusk' ? '#F0B88A' : '#5A6B92';
    const w = 300;
    return (
      <g transform={camT(cam.cx, cam.cy, cam.z)}>
        <rect x={-200} y={-200} width={2320} height={1400} fill="#5D5064" />
        <rect x={-200} y={760} width={2320} height={500} fill="#463A4E" />
        {/* birthday banner */}
        {Array.from({ length: 11 }).map((_, i) => {
          const x = 250 + i * 142, y = 96 + Math.sin(i * 0.9) * 22;
          const c = ['#E8B25C', '#D9794C', '#7FA9C9', '#C95B5B', '#8FB59A'][i % 5];
          return <path key={i} d={`M ${x} ${y} l 70 8 l 22 60 l -62 -8 l -52 16 Z`} fill={c} stroke="#2E2233" strokeWidth={5} strokeLinejoin="round" />;
        })}
        <path d="M 220 84 Q 960 140 1700 84" stroke="#2E2233" strokeWidth={7} fill="none" />
        {/* picture window with the driveway */}
        <clipPath id="livWin"><rect x={w} y={190} width={1320} height={560} rx={18} /></clipPath>
        <g clipPath="url(#livWin)">
          <rect x={w} y={190} width={1320} height={560} fill={sky} />
          <rect x={w} y={520} width={1320} height={230} fill={sky2} />
          {kind === 'dusk' || kind === 'dawn' ? <ellipse cx={1420} cy={480} rx={240} ry={150} fill="#FFD08A" opacity={0.5} filter="url(#sbBlur24)" /> : null}
          <Pine x={330} y={560} s={2.6} snow={0.92} seed={21} lit="#3E6E7C" />
          <Pine x={1480} y={580} s={2.4} snow={0.92} seed={23} lit="#3E6E7C" />
          <Pine x={1660} y={600} s={1.8} snow={0.92} seed={25} lit="#3E6E7C" />
          <path d="M 260 590 Q 700 560 960 590 Q 1300 570 1640 600 L 1640 780 L 260 780 Z" fill="#F0F7FF" />
          {/* the empty driveway, swept snow, no tyre tracks */}
          <path d="M 880 760 L 1020 610 L 1310 610 L 1420 760 Z" fill="#CFE0F0" />
          <path d="M 900 760 L 1030 618" stroke="#B4CAE0" strokeWidth={8} />
          <path d="M 1400 760 L 1300 618" stroke="#B4CAE0" strokeWidth={8} />
          {/* house across / bare tree */}
          <g transform="translate(1220 590)">
            <path d="M -90 10 L -90 -100 L 0 -170 L 90 -100 L 90 10 Z" fill="#7C7F96" />
            <path d="M -110 -96 L 0 -184 L 110 -96" stroke="#4E5068" strokeWidth={16} fill="none" strokeLinecap="round" />
            <rect x={-18} y={-70} width={36} height={40} fill="#FFD98C" opacity={kind === 'day' || kind === 'grey' ? 0.25 : 0.85} />
          </g>
          {/* mail box at the end of the drive */}
          <g transform="translate(1000 630)">
            <rect x={-6} y={0} width={12} height={86} fill="#5A4636" />
            <path d="M -34 0 L -34 -36 Q 0 -58 34 -36 L 34 0 Z" fill="#8A3F3B" stroke="#2E1D1A" strokeWidth={5} />
          </g>
          <Snowfall t={t} n={kind === 'day' ? 18 : 70} x0={w} y0={190} w={1320} h={560} wind={0.6} seed={31} o={kind === 'day' ? 0.5 : 0.9} />
        </g>
        <rect x={w} y={190} width={1320} height={560} rx={18} fill="none" stroke="#F4EDE2" strokeWidth={26} />
        <rect x={w - 14} y={176} width={1348} height={588} rx={24} fill="none" stroke="#6B5442" strokeWidth={14} />
        <line x1={w + 660} y1={190} x2={w + 660} y2={750} stroke="#F4EDE2" strokeWidth={16} />
        <line x1={w} y1={470} x2={w + 1320} y2={470} stroke="#F4EDE2" strokeWidth={16} />
        {/* window seat */}
        <rect x={180} y={764} width={1560} height={70} rx={14} fill="#8A6A52" stroke="#3E2C20" strokeWidth={10} />
        <rect x={170} y={828} width={1580} height={260} fill="#6E5342" />
        {/* small birthday gifts on the seat */}
        <WrappedGift x={350} y={706} s={0.72} rot={-3} />
        <WrappedGift x={480} y={724} s={0.5} rot={5} />
        {/* Leo at the window, Mom behind */}
        <Hero look={LEO_PJ} pose={leoLook} rimId={HERO_L} shadow={0} />
        {mom ? <Hero look={SARAH} pose={momLook} rimId={HERO_R} shadow={0} /> : null}
        {/* cold window light on the sill */}
        <rect x={200} y={752} width={1520} height={26} fill="#CFE4FA" opacity={0.5} />
        {kind !== 'dusk' && kind !== 'day' ? <rect x={-200} y={-200} width={2320} height={1400} fill="#1B2440" opacity={kind === 'grey' ? 0.12 : 0.26} /> : null}
      </g>
    );
  }

  // ============================== KITCHEN VARIANTS =========================================================
  const variant: string = p.variant ?? 'family';
  const sunX = 340;
  let cast: React.ReactNode = null;
  let line = '';

  if (variant === 'family') {
    // breakfast: Dad at the griddle with the pancake stack, Leo at the table, Sarah with coffee by the window
    const dadP = PStand(1180, 930, 1.5, { x: 1180, y: 930, facing: -1, yaw: -0.4, look: 0.1, expr: 'happy', tilt: 2, headTilt: 4, armL: { a: 76, b: 16 - Math.sin(t * 0.18) * 14 }, armR: { a: 108, b: 14 }, legL: { a: 8, b: -4 }, legR: { a: -8, b: -4 } });
    const leoP = PStand(690, 936, 0.94, { x: 690, y: 936, facing: 1, yaw: 0.3, look: 0.6, expr: 'happy', headTilt: -6, tilt: 0, armL: { a: 20, b: 22 }, armR: { a: 118, b: 22 + Math.sin(t * 0.3) * 8 } });
    const sarahP = PStand(320, 932, 1.46, { x: 320, y: 932, facing: 1, yaw: 0.42, look: 0.65, expr: p.expr ?? 'happy', tilt: -2, headTilt: -4, armL: { a: 34, b: 34 }, armR: { a: 92, b: 88 } });
    cast = (
      <g>
        <Hero look={SARAH} pose={sarahP} rimId={HERO_L} shadow={0} />
        <Hero look={LEO_CASUAL} pose={leoP} rimId={HERO_L} shadow={0} />
        <Hero look={DAD} pose={dadP} rimId={HERO_R} shadow={0} />
      </g>
    );
    line = 'SIT DOWN, BUDDY';
  } else if (variant === 'dadleo') {
    // Dad kneels beside Leo at the table, the birthday list between them
    const dadP: Pose = {
      ...basePose, x: 1120, y: 950, scale: 1.52, yaw: 0.52, facing: -1, look: 0.25, tilt: 12, headTilt: 8 + smile * 0.4, expr: p.expr ?? 'happy',
      armL: { a: 66, b: 30 }, armR: { a: 96, b: 26 }, legL: { a: 46, b: -76 }, legR: { a: 42, b: -70 }, blink: 0.2,
    };
    const leoP = PStand(640, 940, 0.98, { x: 640, y: 940, facing: 1, yaw: 0.3, look: 0.65, expr: 'happy', headTilt: -6, armL: { a: 30, b: 34 }, armR: { a: 72, b: 20 } });
    cast = (
      <g>
        <Hero look={LEO_CASUAL} pose={leoP} rimId={HERO_L} shadow={0} />
        <Hero look={DAD} pose={dadP} rimId={HERO_R} shadow={0} />
      </g>
    );
    line = 'PANCAKES, BACON, A TRAIN SET';
  } else if (variant === 'sarah') {
    // Sarah alone, coffee in both hands, looking at the clock, the empty chair across from her
    const sarahP = PStand(960, 950, 1.78, { x: 960, y: 950, facing: 1, yaw: 0.1, look: 0.1, expr: p.expr ?? 'worried', tilt: 0, headTilt: -8, armL: { a: 44, b: 96 }, armR: { a: 56, b: 92 } });
    cast = <Hero look={SARAH} pose={sarahP} rimId={HERO_L} shadow={0} />;
    line = 'HE SHOULD HAVE CALLED BY NOW';
  } else if (variant === 'sarahPhone') {
    // Sarah on the phone to the state troopers, one hand to her ear, by the window
    const sarahP = PStand(700, 940, 1.66, { x: 700, y: 940, facing: 1, yaw: 0.4, look: 0.5, expr: p.expr ?? 'worried', tilt: -4, headTilt: -3 + Math.sin(t * 0.2) * 1.5, armR: { a: 148, b: 112 }, armL: { a: 24 + Math.sin(t * 0.16) * 10, b: 30 } });
    cast = <Hero look={SARAH} pose={sarahP} rimId={HERO_L} shadow={0} />;
    line = 'MY HUSBAND NEVER CAME HOME';
  } else if (variant === 'empty') {
    // the kitchen with nobody in it: a plate of pancakes going cold at Leo's place
    cast = (
      <g>
        <PlateStack x={690} y={792} s={1.05} n={5} />
        <Mug x={880} y={800} s={0.9} t={t} />
        <WrappedGift x={1200} y={770} s={0.9} rot={4} />
      </g>
    );
  }

  if (p.line !== undefined) line = p.line;
  return (
    <g transform={camT(cam.cx, cam.cy, cam.z)}>
      <KitchenBack t={t} kind={kind} clock={clock} warm={p.warm ?? 1} windowSeed={p.seed ?? 3} />
      {/* sun shaft */}
      <path d="M 130 220 L 470 190 L 1280 960 L 700 1080 Z" fill="#FFEBC2" opacity={kind === 'dusk' ? 0.16 : 0.1} />
      {variant === 'dadleo' || variant === 'empty' ? (
        <g>
          {/* table in front of the cast */}
          <TableTop t={t} y={812} />
          {variant === 'dadleo' ? (
            <g>
              <PlateStack x={770} y={796} s={0.9} n={5} />
              <g transform="translate(1010 790) rotate(-6)">
                <rect x={-64} y={-46} width={128} height={92} rx={4} fill="#FFFDF4" stroke="#B79E82" strokeWidth={5} />
                {[0, 1, 2, 3].map((i) => <line key={i} x1={-40} y1={-26 + i * 18} x2={20 + (i % 2) * 26} y2={-26 + i * 18} stroke="#8A725C" strokeWidth={5} strokeLinecap="round" />)}
                <path d="M 34 -24 l 8 8 l 12 -14" stroke="#C4553B" strokeWidth={5} fill="none" strokeLinecap="round" />
              </g>
              <Mug x={1260} y={796} s={0.85} t={t} color="#E9B45C" />
            </g>
          ) : (
            <g>
              <PlateStack x={690} y={790} s={1.05} n={5} />
              <Mug x={900} y={800} s={0.9} t={t} color="#7FA9C9" />
              <g transform="translate(1150 794)"><ellipse cx={0} cy={6} rx={94} ry={20} fill="#000" opacity={0.18} /><ellipse cx={0} cy={0} rx={90} ry={20} fill="#F2E8DA" stroke="#9C8468" strokeWidth={5} /><ellipse cx={0} cy={-3} rx={72} ry={13} fill="#E9A94F" /></g>
            </g>
          )}
        </g>
      ) : null}
      {variant === 'family' ? (
        <g>
          {/* breakfast bar in front of the cook, plates going out */}
          <path d="M 860 842 Q 1200 812 1500 842 L 1500 880 Q 1200 850 860 880 Z" fill="#B07E52" stroke="#5E4129" strokeWidth={8} />
          <rect x={900} y={876} width={560} height={230} fill="#8A603E" />
          <PlateStack x={1120} y={822} s={1.0} n={6} />
          <Mug x={1390} y={828} s={0.9} t={t} />
          {/* foreground table left: orange juice, plate, gift */}
          <TableTop t={t} y={850} />
          <PlateStack x={540} y={836} s={0.8} n={3} />
          <g transform="translate(800 834)">
            <path d="M -36 -74 L -28 26 Q 0 38 28 26 L 36 -74 Z" fill="#F2B24E" opacity={0.9} stroke="#3B2518" strokeWidth={6} />
            <ellipse cx={0} cy={-74} rx={36} ry={12} fill="#F7C978" stroke="#3B2518" strokeWidth={6} />
            <line x1={16} y1={-70} x2={30} y2={-150} stroke="#C4553B" strokeWidth={8} strokeLinecap="round" />
          </g>
          <WrappedGift x={1330} y={896} s={0.82} rot={4} />
        </g>
      ) : null}
      {variant === 'sarah' || variant === 'sarahPhone' ? (
        <g>
          <TableTop t={t} y={862} />
          {variant === 'sarah' ? (
            <g>
              <Mug x={1280} y={846} s={0.95} t={t} color="#D9794C" />
              <g transform="translate(560 850)"><ellipse cx={0} cy={6} rx={90} ry={20} fill="#000" opacity={0.15} /><ellipse cx={0} cy={0} rx={86} ry={20} fill="#F2E8DA" stroke="#9C8468" strokeWidth={5} /></g>
            </g>
          ) : (
            <g>
              <rect x={1120} y={824} width={150} height={40} rx={10} fill="#2C3340" stroke="#11151E" strokeWidth={6} />
              <rect x={1140} y={808} width={96} height={22} rx={8} fill="#24364E" />
              <Mug x={1380} y={840} s={0.8} t={t} color="#7FA9C9" />
            </g>
          )}
        </g>
      ) : null}
      {cast}
      {/* foreground light + hand-lettered notes */}
      <ellipse cx={960} cy={560} rx={1000} ry={560} fill="#FFD79A" opacity={0.08} />
      {line ? (
        <g opacity={0.92}>
          <text x={72} y={1016} fontFamily={FONT.hand} fontSize={40} fill="#4A3426" transform="rotate(-2 72 1016)">{line}</text>
          <path d="M 70 1030 Q 320 1016 560 1034" stroke="#4A3426" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.6} />
        </g>
      ) : null}
    </g>
  );
};
