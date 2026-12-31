import React from 'react';
import { clamp, easeInOut, easeOut, lerp, mod, rnd } from '../../engine/anim';
import { CineStage, liveCam, Beam, Breath, CINE, Snow, Fog } from '../../engine/cine';
import { CineActor, CineKey, CineHand, CAST, liveFace, livePose } from '../../engine/puppet';
import { Pine, Suv, Gift, Mirror } from '../snow-pilot/scenes';

// Home scenes: the warm kitchen and living room (present + imagined morning), and three summer memories.
// All of them run CineStage with weather:'day' + flakes:0 so the cold navy wash stays off the warm palette.

const WARM = { weather: 'day', flakes: 0, vig: 0.5, grainO: 0.4, lift: 0.02, gain: 1.02 };

/** A cosy kitchen wall + snowy window, shared by the kitchen beats. */
const KitchenBack: React.FC<{ t: number; sky?: 'dawn' | 'day'; warm?: number }> = ({ t, sky = 'dawn', warm = 0 }) => (
  <g>
    <rect x={-100} y={-100} width={2120} height={1160} fill="#3A2A2C" />
    <rect x={-100} y={-100} width={2120} height={700} fill="#5A3A30" />
    {/* wallpaper stripes */}
    {Array.from({ length: 14 }, (_, i) => <rect key={i} x={-60 + i * 150} y={0} width={54} height={700} fill="#6B4636" opacity={0.4} />)}
    {/* window with the snowy yard */}
    <g>
      <rect x={130} y={130} width={560} height={470} rx={10} fill="#0C1526" />
      <rect x={150} y={150} width={520} height={430} fill={sky === 'dawn' ? 'url(#cineDawn)' : 'url(#cineDay)'} />
      <path d="M 150 470 Q 300 420 450 460 Q 590 430 670 470 L 670 580 L 150 580 Z" fill="#DCEBF7" />
      {[200, 330, 470, 600].map((x, i) => <Pine key={i} x={x} y={480 + (i % 2) * 20} s={0.52 + (i % 3) * 0.12} snow={0.85} />)}
      <Snow t={t} n={34} seed={21} wind={0.8} w={520} h={430} o={0.75} />
      <rect x={404} y={150} width={12} height={430} fill="#F0E2D0" />
      <rect x={150} y={356} width={520} height={12} fill="#F0E2D0" />
      <rect x={130} y={130} width={560} height={470} rx={10} fill="none" stroke="#2A1C18" strokeWidth={18} />
      <rect x={90} y={592} width={640} height={30} rx={8} fill="#2A1C18" />
      {/* warm curtain edges */}
      <path d="M 100 110 L 200 110 Q 150 320 180 620 L 100 620 Z" fill="#8B4A55" opacity={0.9} />
      <path d="M 720 110 L 620 110 Q 670 320 640 620 L 720 620 Z" fill="#8B4A55" opacity={0.9} />
    </g>
    {/* upper cabinets and hanging utensils */}
    <rect x={1380} y={140} width={560} height={210} rx={10} fill="#4A2E26" stroke="#2A1C18" strokeWidth={8} />
    <path d="M 1566 140 V 350 M 1750 140 V 350" stroke="#2A1C18" strokeWidth={8} />
    <circle cx={1470} cy={250} r={12} fill="#E8A748" /><circle cx={1660} cy={250} r={12} fill="#E8A748" /><circle cx={1840} cy={250} r={12} fill="#E8A748" />
    {[980, 1040, 1100].map((x, i) => (
      <g key={i} transform={`translate(${x} 130)`}>
        <path d="M 0 0 V 34" stroke="#2A1C18" strokeWidth={5} />
        <ellipse cx={0} cy={62 - (i % 2) * 8} rx={20} ry={32} fill="#C6D2DC" stroke="#2A1C18" strokeWidth={5} />
      </g>
    ))}
    {/* warm lamp glow */}
    <ellipse cx={960} cy={420} rx={900} ry={520} fill="url(#cineLamp)" opacity={0.34 + warm * 0.2} />
    {warm > 0 ? <rect x={-100} y={-100} width={2120} height={1160} fill="#FFB163" opacity={warm * 0.14} style={{ mixBlendMode: 'screen' }} /> : null}
  </g>
);

const WallClock: React.FC<{ x: number; y: number; hh: number; mm: number; r?: number; light?: string }> = ({ x, y, hh, mm, r = 64, light = '#F3E8D2' }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill={light} stroke="#2A1C18" strokeWidth={9} />
    {Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2;
      return <circle key={i} cx={Math.cos(a) * (r - 12)} cy={Math.sin(a) * (r - 12)} r={3} fill="#5A4A44" />;
    })}
    <path d={`M 0 0 L ${Math.cos(((hh % 12) / 12) * Math.PI * 2 - Math.PI / 2) * r * 0.46} ${Math.sin(((hh % 12) / 12) * Math.PI * 2 - Math.PI / 2) * r * 0.46}`} stroke="#2A1C18" strokeWidth={8} strokeLinecap="round" />
    <path d={`M 0 0 L ${Math.cos((mm / 60) * Math.PI * 2 - Math.PI / 2) * r * 0.72} ${Math.sin((mm / 60) * Math.PI * 2 - Math.PI / 2) * r * 0.72}`} stroke="#B44745" strokeWidth={5} strokeLinecap="round" />
    <circle r={7} fill="#2A1C18" />
  </g>
);

const Pancakes: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={16} rx={132} ry={34} fill="#F3E8D2" stroke="#2A1C18" strokeWidth={6} />
    <ellipse cx={0} cy={10} rx={104} ry={24} fill="#E9DCC4" />
    {[0, 1, 2, 3].map((i) => (
      <g key={i} transform={`translate(0 ${-6 - i * 20})`}>
        <ellipse cx={0} cy={0} rx={96 - i * 3} ry={24} fill={i % 2 ? '#D9A05A' : '#E3B06A'} stroke="#8A5A2A" strokeWidth={4} />
        <path d="M -60 -2 Q 0 -16 60 -2 Q 30 10 0 8 Q -30 8 -60 -2 Z" fill="#B5702E" opacity={0.75} />
      </g>
    ))}
    {/* butter pat + syrup drip */}
    <rect x={-20} y={-100} width={40} height={18} rx={4} fill="#FFE08A" />
    <path d="M 26 -80 Q 44 -40 30 -24" stroke="#B5702E" strokeWidth={8} fill="none" strokeLinecap="round" />
  </g>
);

export const ShotKitchen: React.FC<any> = ({ t, len, p }) => {
  const mode = p.mode ?? 'family';
  if (mode === 'family') {
    // the table set for eight o'clock: pancakes with a candle, bacon, juice, a banner, one empty chair
    return (
      <CineStage t={t} len={len} p={{ ...WARM, ...p }}>
        <g transform={liveCam(t, len, 960, 480, 1.0, 1.05, 5)}>
          <KitchenBack t={t} sky="dawn" />
          <WallClock x={1010} y={250} hh={7} mm={5} />
          {/* birthday banner */}
          <path d="M 760 110 Q 1100 190 1440 110" stroke="#2A1C18" strokeWidth={5} fill="none" />
          {['H', 'A', 'P', 'P', 'Y', ' ', '7'].map((ch, i) => {
            const x = 820 + i * 92, y = 124 + Math.sin((i / 6) * Math.PI) * 34;
            return (
              <g key={i} transform={`translate(${x} ${y}) rotate(${(i - 3) * 3})`}>
                <path d="M -36 -30 L 36 -30 L 30 44 L 0 26 L -30 44 Z" fill={i % 2 ? '#E8A748' : '#E07A6E'} stroke="#2A1C18" strokeWidth={5} strokeLinejoin="round" />
                <text x={0} y={22} textAnchor="middle" fontFamily="Bricolage Grotesque, sans-serif" fontWeight={800} fontSize={46} fill="#2A1C18">{ch}</text>
              </g>
            );
          })}
          {/* the table in the foreground */}
          <path d="M -100 640 Q 500 580 960 600 Q 1500 580 2020 640 L 2020 1020 L -100 1020 Z" fill="#6B4636" />
          <path d="M -100 640 Q 500 580 960 600 Q 1500 580 2020 640" stroke="#9A6A4E" strokeWidth={10} fill="none" opacity={0.7} />
          <path d="M -100 760 Q 500 720 960 736 Q 1500 720 2020 760" stroke="#4A2E26" strokeWidth={6} fill="none" opacity={0.6} />
          {/* striped placemat + plate stack for Dad */}
          <ellipse cx={940} cy={770} rx={420} ry={140} fill="#8B4A55" opacity={0.75} />
          {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M ${560 + i * 160} 690 L ${520 + i * 160} 860`} stroke="#E8A748" strokeWidth={8} opacity={0.35} />)}
          <ellipse cx={860} cy={780} rx={250} ry={92} fill="#F3E8D2" stroke="#2A1C18" strokeWidth={8} />
          <ellipse cx={860} cy={776} rx={196} ry={68} fill="#E9DCC4" />
          <Pancakes x={860} y={742} s={1.2} />
          {/* a birthday candle shaped as a 7 on top */}
          <g transform="translate(860 560)">
            <path d="M -32 -70 L 34 -70 L 4 6 L -14 6 L 0 -44 L -32 -44 Z" fill="#E07A6E" stroke="#2A1C18" strokeWidth={6} strokeLinejoin="round" />
            <path d="M -4 -70 Q -6 -104 8 -122 Q 20 -98 8 -70 Z" fill="#FFD98D" />
            <circle cx={4} cy={-84} r={16} fill="#FFE9A8" opacity={0.5 + 0.3 * Math.sin(t * 0.4)} />
          </g>
          {/* bacon plate, juice, coffee */}
          <g transform="translate(1340 780) rotate(-4)">
            <ellipse cx={0} cy={0} rx={160} ry={60} fill="#F3E8D2" stroke="#2A1C18" strokeWidth={8} />
            {[0, 1, 2].map((i) => <path key={i} d={`M -100 ${-22 + i * 22} Q -40 ${-40 + i * 22} 0 ${-18 + i * 22} Q 50 ${0 + i * 22} 102 ${-20 + i * 22}`} stroke={i % 2 ? '#B44745' : '#D66A55'} strokeWidth={20} fill="none" strokeLinecap="round" />)}
            {[0, 1].map((i) => <path key={i} d={`M ${-90 + i * 20} ${-27 + i * 22} Q -40 ${-45 + i * 22} 0 ${-23 + i * 22} Q 50 ${-5 + i * 22} 96 ${-25 + i * 22}`} stroke="#F3D2B0" strokeWidth={5} fill="none" opacity={0.8} />)}
          </g>
          <g transform="translate(470 760)">
            <path d="M -50 -90 L 50 -90 L 40 70 L -40 70 Z" fill="#E8A748" opacity={0.85} stroke="#2A1C18" strokeWidth={7} />
            <path d="M -44 -60 L 44 -60 L 40 30 Q 0 40 -40 30 Z" fill="#FFB53A" opacity={0.9} />
            <circle cx={24} cy={70} r={26} fill="#FFB53A" stroke="#2A1C18" strokeWidth={7} />
          </g>
          <g transform="translate(1800 720)">
            <ellipse cx={0} cy={72} rx={90} ry={24} fill="#F3E8D2" stroke="#2A1C18" strokeWidth={7} />
            <path d="M -64 -20 L 64 -20 L 54 62 L -54 62 Z" fill="#8B4A55" stroke="#2A1C18" strokeWidth={8} />
            <path d="M 62 0 Q 110 6 98 40 Q 84 58 58 48" fill="none" stroke="#2A1C18" strokeWidth={10} />
            <ellipse cx={0} cy={-20} rx={64} ry={14} fill="#4A2A1A" />
            {[0, 1].map((i) => { const q = mod(t * 0.03 + i * 0.5, 1); return <ellipse key={i} cx={q * 30 + Math.sin(q * 7 + i) * 12} cy={-36 - q * 140} rx={14 + q * 22} ry={10 + q * 14} fill="#EAF4FF" opacity={(1 - q) * 0.28} />; })}
          </g>
          {/* his chair, still empty, pushed out slightly */}
          <g transform="translate(1010 940) rotate(-3)" opacity={0.9}>
            <rect x={-250} y={-20} width={500} height={70} rx={16} fill="#4A2E26" stroke="#2A1C18" strokeWidth={8} />
          </g>
          <ellipse cx={960} cy={600} rx={700} ry={420} fill="url(#cineLamp)" opacity={0.3} />
          <Breath x={860} y={520} t={t} o={0.5} />
        </g>
      </CineStage>
    );
  }
  if (mode === 'phone') {
    // Sarah at the counter, phone to her ear: "Drive slow on that pass."
    const keys: CineKey[] = [
      { f: 0, p: { x: 1180, y: 900, scale: 2.05, yaw: -0.3, tilt: -2, armR: { a: 120, b: -140 }, armL: { a: 30, b: -60 }, headTilt: -4, expr: 'worried', look: -0.4 } },
      { f: Math.round(len * 0.3), p: { headTilt: 4, tilt: 2, armL: { a: 54, b: -96 }, expr: 'neutral' } },
      { f: Math.round(len * 0.6), p: { headTilt: 0, tilt: 0, armL: { a: 40, b: -70 }, expr: 'worried' } },
      { f: Math.round(len * 0.85), p: { headTilt: 8, tilt: 3, expr: 'happy' } },
      { f: len - 6, p: { headTilt: 2, tilt: 0, armL: { a: 30, b: -60 }, expr: 'worried' } },
    ];
    const pose = livePose(t, keys);
    const face = liveFace(t, [[0, 'worried'], [len * 0.3, 'neutral'], [len * 0.58, 'worried'], [len * 0.82, 'happy'], [len - 10, 'worried']]);
    return (
      <CineStage t={t} len={len} p={{ ...WARM, ...p }}>
        <g transform={liveCam(t, len, 960, 480, 1.0, 1.045, 4)}>
          <KitchenBack t={t} sky="dawn" />
          <WallClock x={1010} y={250} hh={6} mm={15} />
          {/* counter with a coffee maker */}
          <path d="M 900 760 L 2020 740 L 2020 1020 L 900 1020 Z" fill="#3A2622" />
          <path d="M 900 760 L 2020 740" stroke="#8A6A4E" strokeWidth={8} />
          <g transform="translate(1000 640)">
            <rect x={-80} y={0} width={160} height={130} rx={12} fill="#1B1E2A" stroke="#0A0C14" strokeWidth={7} />
            <rect x={-58} y={130} width={116} height={14} rx={4} fill="#0A0C14" />
            <path d="M -40 20 H 40 V 52 H -40 Z" fill="#4FB2C9" opacity={0.6} />
            {[0, 1].map((i) => { const q = mod(t * 0.04 + i * 0.5, 1); return <ellipse key={i} cx={Math.sin(q * 6 + i) * 8} cy={-10 - q * 100} rx={12 + q * 18} ry={9 + q * 12} fill="#EAF4FF" opacity={(1 - q) * 0.3} />; })}
          </g>
          <CineActor pose={{ ...pose, ...face }} look={CAST.sarah} />
          {/* the phone pressed to her ear */}
          <g transform={`translate(${pose.x + 118} ${pose.y - 398}) rotate(14)`}>
            <rect x={-30} y={-58} width={60} height={116} rx={12} fill="#0E1626" stroke="#070A12" strokeWidth={6} />
            <rect x={-22} y={-46} width={44} height={88} rx={7} fill="#3A6D98" />
            <circle cx={0} cy={52} r={5} fill="#4A5672" />
          </g>
          <CineHand x={pose.x + 96} y={pose.y - 360} a={-64} s={1.5} glove={CAST.sarah.skin} open={0.2} />
          {/* wire from the wall to the handset: a landline in the kitchen */}
          <path d={`M 760 560 Q ${pose.x - 180} ${pose.y - 180} ${pose.x + 60} ${pose.y - 330}`} stroke="#2A1C18" strokeWidth={8} fill="none" opacity={0.8} />
          <Breath x={pose.x - 90} y={pose.y - 290} t={t} o={0.6} />
        </g>
      </CineStage>
    );
  }
  if (mode === 'dadleo') {
    // memory: Leo at the kitchen table, Dad leaning in beside him
    const keysD: CineKey[] = [
      { f: 0, p: { x: 1220, y: 800, scale: 2.0, yaw: -0.3, tilt: 10, armL: { a: 96, b: -20 }, armR: { a: 40, b: -60 }, headTilt: 12, expr: 'happy', look: -0.5 } },
      { f: Math.round(len * 0.4), p: { tilt: 14, headTilt: 16, armL: { a: 102, b: -14 } } },
      { f: Math.round(len * 0.75), p: { tilt: 8, headTilt: 8, armL: { a: 88, b: -28 } } },
      { f: len - 6, p: { tilt: 12, headTilt: 14 } },
    ];
    const keysL: CineKey[] = [
      { f: 0, p: { x: 760, y: 800, scale: 1.72, yaw: 0.3, tilt: 4, armL: { a: 70, b: -100 }, armR: { a: 74, b: -98 }, headTilt: -6, expr: 'happy', look: 0.4 } },
      { f: Math.round(len * 0.35), p: { headTilt: -14, tilt: 0, armR: { a: 96, b: -110 }, expr: 'shock' } },
      { f: Math.round(len * 0.65), p: { headTilt: -4, armR: { a: 80, b: -100 }, expr: 'happy', yaw: 0.5, look: 0.7 } },
      { f: len - 6, p: { headTilt: -8, expr: 'happy' } },
    ];
    const pd = { ...livePose(t, keysD), ...liveFace(t, [[0, 'happy'], [len - 10, 'happy']]) };
    const pl = { ...livePose(t, keysL), ...liveFace(t, [[0, 'happy'], [len * 0.32, 'shock'], [len * 0.5, 'happy']]) };
    return (
      <CineStage t={t} len={len} p={{ ...WARM, vig: 0.62, ...p }}>
        <g transform={liveCam(t, len, 960, 470, 1.0, 1.06, 5)}>
          <KitchenBack t={t} sky="day" warm={1} />
          {/* soft memory edges */}
          <rect width={1920} height={960} fill="none" stroke="#FFD9A0" strokeWidth={120} opacity={0.22} filter="url(#cineSoft)" />
          <CineActor pose={pd} look={CAST.dad} />
          <CineActor pose={pl} look={CAST.leo} />
          {/* Dad's hand resting on Leo's shoulder */}
          <CineHand x={900} y={420} a={146} s={1.6} glove={CAST.dad.skin} open={0.3} />
          {/* table in the foreground with pancakes Leo is eyeing */}
          <path d="M -100 760 Q 500 720 960 740 Q 1500 720 2020 760 L 2020 1020 L -100 1020 Z" fill="#6B4636" />
          <path d="M -100 760 Q 500 720 960 740 Q 1500 720 2020 760" stroke="#9A6A4E" strokeWidth={10} fill="none" opacity={0.7} />
          <ellipse cx={760} cy={800} rx={280} ry={92} fill="#F3E8D2" stroke="#2A1C18" strokeWidth={8} />
          <Pancakes x={760} y={766} s={1.1} />
          <g transform="translate(1350 800)">
            <path d="M -70 -70 L 70 -70 L 58 60 L -58 60 Z" fill="#E8A748" stroke="#2A1C18" strokeWidth={7} />
            <ellipse cx={0} cy={-70} rx={70} ry={18} fill="#D66A55" />
          </g>
          {[0, 1].map((i) => { const q = mod(t * 0.03 + i * 0.5, 1); return <ellipse key={i} cx={760 + q * 24 + Math.sin(q * 7 + i) * 10} cy={700 - q * 120} rx={14 + q * 22} ry={9 + q * 14} fill="#FFF3DE" opacity={(1 - q) * 0.32} />; })}
        </g>
      </CineStage>
    );
  }
  // sarah: 8:05, coffee in hand, glancing at the clock; on the counter his call goes to voicemail
  const keys: CineKey[] = [
    { f: 0, p: { x: 1100, y: 900, scale: 2.05, yaw: -0.25, tilt: -2, armL: { a: 86, b: -112 }, armR: { a: 34, b: -60 }, headTilt: -10, expr: 'worried', look: -0.5 } },
    { f: Math.round(len * 0.3), p: { headTilt: -16, yaw: -0.4, look: -0.7, expr: 'worried', armL: { a: 96, b: -122 } } },
    { f: Math.round(len * 0.6), p: { headTilt: 14, yaw: -0.1, look: -0.2, expr: 'tired', armL: { a: 70, b: -96 } } },
    { f: Math.round(len * 0.85), p: { headTilt: 18, look: -0.6, expr: 'tired', armR: { a: 60, b: -90 } } },
    { f: len - 6, p: { headTilt: 16, look: -0.6, expr: 'tired' } },
  ];
  const pose = livePose(t, keys);
  const face = liveFace(t, [[0, 'worried'], [len * 0.55, 'tired'], [len - 6, 'tired']]);
  return (
    <CineStage t={t} len={len} p={{ ...WARM, vig: 0.5, ...p }}>
      <g transform={liveCam(t, len, 960, 470, 1.0, 1.05, 4)}>
        <KitchenBack t={t} sky="day" warm={1} />
        <WallClock x={1010} y={250} hh={8} mm={5} />
        {/* stove / microwave with the red clock */}
        <g transform="translate(1380 420)">
          <rect x={0} y={0} width={420} height={260} rx={14} fill="#2A2228" stroke="#0A0C14" strokeWidth={9} />
          <rect x={24} y={24} width={240} height={210} rx={8} fill="#14121A" stroke="#4A3A38" strokeWidth={6} />
          <rect x={290} y={40} width={104} height={56} rx={6} fill="#0A0C14" />
          <text x={342} y={80} textAnchor="middle" fontFamily="Bahnschrift, sans-serif" fontSize={36} fill="#FF5A4A" opacity={0.75 + 0.25 * Math.sin(t * 0.2)}>8:05</text>
          {[0, 1, 2].map((i) => <circle key={i} cx={310 + i * 36} cy={140} r={12} fill="#4A3A38" />)}
        </g>
        {/* counter */}
        <path d="M 860 760 L 2020 740 L 2020 1020 L 860 1020 Z" fill="#3A2622" />
        <path d="M 860 760 L 2020 740" stroke="#8A6A4E" strokeWidth={8} />
        {/* his phone on the counter buzzing its way to voicemail */}
        <g transform="translate(1010 770) rotate(-8)">
          <rect x={-46} y={-84} width={92} height={168} rx={18} fill="#0E1626" stroke="#070A12" strokeWidth={7} />
          <rect x={-36} y={-72} width={72} height={132} rx={10} fill="#2A5A86" />
          <text x={0} y={10} textAnchor="middle" fontFamily="Bricolage Grotesque, sans-serif" fontWeight={800} fontSize={30} fill="#EAF4FF">DAD</text>
          {[0, 1, 2].map((i) => { const q = mod(t * 0.14 + i * 0.33, 1); return <path key={i} d={`M ${-54 - q * 50} ${-30 - q * 30} q ${-20 - q * 20} ${60 + q * 30} 0 ${120 + q * 40}`} fill="none" stroke="#FFD98D" strokeWidth={6} opacity={(1 - q) * 0.85} strokeLinecap="round" />; })}
        </g>
        <CineActor pose={{ ...pose, ...face }} look={CAST.sarah} />
        {/* coffee mug in her hand, steam rising */}
        <g transform={`translate(${pose.x - 178} ${pose.y - 240})`}>
          <path d="M -54 -50 L 54 -50 L 44 56 L -44 56 Z" fill="#F3E8D2" stroke="#2A1C18" strokeWidth={8} />
          <path d="M 54 -24 Q 98 -18 88 20 Q 74 40 48 30" fill="none" stroke="#2A1C18" strokeWidth={10} />
          <ellipse cx={0} cy={-50} rx={54} ry={13} fill="#4A2A1A" />
          {[0, 1].map((i) => { const q = mod(t * 0.03 + i * 0.5, 1); return <ellipse key={i} cx={q * 24 + Math.sin(q * 7 + i) * 10} cy={-66 - q * 130} rx={14 + q * 22} ry={10 + q * 14} fill="#FFF3DE" opacity={(1 - q) * 0.3} />; })}
        </g>
        <CineHand x={pose.x - 214} y={pose.y - 250} a={78} s={1.5} glove={CAST.sarah.skin} open={0.2} />
        <Breath x={pose.x - 90} y={pose.y - 290} t={t} o={0.5} />
      </g>
    </CineStage>
  );
};

// ================================================================================================
// LIVING — the train tracks on the rug; later Leo in pyjamas at the window watching an empty driveway
export const ShotLiving: React.FC<any> = ({ t, len, p }) => {
  const mode = p.mode ?? 'tracks';
  if (mode === 'tracks') {
    // the living room rug: a wooden train track loops around a little station, Leo sitting beside it
    const trainAng = (t * 0.075) % (Math.PI * 2);
    const rx = 380, ry = 150, cx = 820, cy = 700;
    const tx = cx + Math.cos(trainAng) * rx, ty = cy + Math.sin(trainAng) * ry;
    const keys: CineKey[] = [
      { f: 0, p: { x: 1420, y: 860, scale: 1.85, yaw: -0.3, tilt: 6, armL: { a: 60, b: -100 }, armR: { a: 76, b: -96 }, headTilt: 14, expr: 'happy', look: -0.5 } },
      { f: Math.round(len * 0.4), p: { armR: { a: 90, b: -104 }, headTilt: 10, tilt: 10 } },
      { f: Math.round(len * 0.7), p: { armL: { a: 76, b: -110 }, headTilt: 18, tilt: 4 } },
      { f: len - 6, p: { headTilt: 14, tilt: 6 } },
    ];
    const pose = { ...livePose(t, keys), ...liveFace(t, [[0, 'happy'], [len - 6, 'happy']]) };
    return (
      <CineStage t={t} len={len} p={{ ...WARM, ...p }}>
        <g transform={liveCam(t, len, 960, 480, 1.0, 1.055, 5)}>
          <rect x={-100} y={-100} width={2120} height={1160} fill="#4A342C" />
          {/* floorboards */}
          {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M -100 ${60 + i * 110} L 2020 ${40 + i * 110}`} stroke="#2E1F1A" strokeWidth={5} opacity={0.6} />)}
          {/* warm wall with framed photos and a window */}
          <rect x={-100} y={-100} width={2120} height={330} fill="#6B4A3C" />
          <rect x={0} y={216} width={1920} height={22} fill="#2E1F1A" />
          {[260, 480, 700].map((x, i) => (
            <g key={i} transform={`translate(${x} 110)`}>
              <rect x={-62} y={-60} width={124} height={100} rx={4} fill="#2E1F1A" stroke="#1A120E" strokeWidth={6} />
              <rect x={-48} y={-46} width={96} height={72} fill={i === 1 ? '#E8A748' : '#8B6A4E'} opacity={0.85} />
              <circle cx={-10} cy={-18} r={14} fill="#F3E8D2" opacity={0.7} /><path d="M -36 24 Q 0 -8 36 24 Z" fill="#F3E8D2" opacity={0.55} />
            </g>
          ))}
          <g transform="translate(1420 110)">
            <rect x={-200} y={-80} width={400} height={230} rx={10} fill="#0C1526" />
            <rect x={-186} y={-66} width={372} height={202} fill="url(#cineDawn)" />
            <path d="M -186 80 Q -60 40 60 70 Q 150 50 186 76 L 186 136 L -186 136 Z" fill="#DCEBF7" />
            {[-130, 0, 120].map((x, i) => <Pine key={i} x={x} y={86 + (i % 2) * 12} s={0.42} snow={0.85} />)}
            <rect x={-6} y={-66} width={10} height={202} fill="#F0E2D0" />
            <rect x={-200} y={-80} width={400} height={230} rx={10} fill="none" stroke="#2A1C18" strokeWidth={14} />
            <path d="M -220 -90 L -140 -90 Q -170 40 -150 160 L -220 160 Z" fill="#8B4A55" />
            <path d="M 220 -90 L 140 -90 Q 170 40 150 160 L 220 160 Z" fill="#8B4A55" />
          </g>
          {/* the big round rug */}
          <ellipse cx={820} cy={720} rx={700} ry={250} fill="#8B4A55" opacity={0.8} />
          <ellipse cx={820} cy={720} rx={620} ry={214} fill="none" stroke="#E8A748" strokeWidth={12} opacity={0.6} />
          <ellipse cx={820} cy={720} rx={520} ry={172} fill="#7A3E48" opacity={0.7} />
          {/* wooden track loop */}
          <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke="#D9B98A" strokeWidth={26} />
          <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke="#8A5A2A" strokeWidth={5} strokeDasharray="6 22" />
          <ellipse cx={cx} cy={cy} rx={rx - 18} ry={ry - 10} fill="none" stroke="#8A5A2A" strokeWidth={4} opacity={0.8} />
          <ellipse cx={cx} cy={cy} rx={rx + 18} ry={ry + 10} fill="none" stroke="#8A5A2A" strokeWidth={4} opacity={0.8} />
          {/* little station and a bridge */}
          <g transform={`translate(${cx - rx} ${cy})`}>
            <rect x={-70} y={-96} width={140} height={90} rx={6} fill="#E8A748" stroke="#2A1C18" strokeWidth={7} />
            <path d="M -92 -96 L 0 -156 L 92 -96 Z" fill="#B44745" stroke="#2A1C18" strokeWidth={7} strokeLinejoin="round" />
            <rect x={-26} y={-60} width={52} height={54} fill="#4A2E26" />
          </g>
          {/* the toy train running the loop */}
          <g transform={`translate(${tx} ${ty}) rotate(${(Math.atan2(Math.cos(trainAng) * ry, -Math.sin(trainAng) * rx) * 180) / Math.PI})`}>
            <rect x={-78} y={-44} width={70} height={48} rx={8} fill="#3F6FA8" stroke="#2A1C18" strokeWidth={6} />
            <rect x={-8} y={-72} width={74} height={76} rx={10} fill="#B44745" stroke="#2A1C18" strokeWidth={6} />
            <rect x={-40} y={-72} width={28} height={24} rx={5} fill="#E8A748" stroke="#2A1C18" strokeWidth={5} />
            <circle cx={-52} cy={8} r={13} fill="#2A1C18" /><circle cx={-12} cy={8} r={13} fill="#2A1C18" /><circle cx={34} cy={8} r={13} fill="#2A1C18" />
            {[0, 1].map((i) => { const q = mod(t * 0.05 + i * 0.5, 1); return <ellipse key={i} cx={30 + q * 30} cy={-84 - q * 70} rx={12 + q * 18} ry={9 + q * 12} fill="#FFF3DE" opacity={(1 - q) * 0.5} />; })}
          </g>
          <CineActor pose={pose} look={CAST.leo} />
          <Breath x={1340} y={620} t={t} o={0.5} />
        </g>
      </CineStage>
    );
  }
  // wait: from inside the living room, Leo in his pyjamas at the front window, staring at the empty driveway
  const shift = Math.sin(t * 0.03) * 6;
  return (
    <CineStage t={t} len={len} p={{ ...WARM, vig: 0.6, ...p }}>
      <g transform={liveCam(t, len, 960, 480, 1.0, 1.05, 4)}>
        <rect width={1920} height={960} fill="#2E2026" />
        {/* the big front window: outside the snow is bright and the driveway is empty */}
        <g>
          <rect x={300} y={90} width={1380} height={660} rx={14} fill="#0C1526" />
          <rect x={322} y={112} width={1336} height={616} fill="url(#cineDay)" />
          <circle cx={1450} cy={230} r={240} fill="url(#cineHeadlight)" opacity={0.6} />
          <circle cx={1450} cy={230} r={50} fill="#FFF8DE" opacity={0.9} />
          {/* the road and the driveway running away from the house, empty */}
          <path d="M 322 520 Q 800 470 1658 500 L 1658 728 L 322 728 Z" fill="url(#cineSnow)" />
          <path d="M 322 580 Q 800 540 1658 560 L 1658 728 L 322 728 Z" fill="#B9D5EC" />
          <path d="M 980 728 L 1120 560 L 1240 560 L 1420 728 Z" fill="#8FB6DA" opacity={0.7} />
          <path d="M 1040 728 L 1140 570 L 1220 570 L 1340 728 Z" fill="#DCEBF7" opacity={0.6} />
          <path d="M 322 728 L 800 700 L 1050 560" stroke="#86A9CB" strokeWidth={5} fill="none" opacity={0.5} />
          {/* the neighbour's house and pines */}
          <g transform="translate(1420 420)">
            <rect x={-110} y={-40} width={220} height={130} fill="#5E4A55" />
            <path d="M -140 -40 L 0 -130 L 140 -40 Z" fill="#EAF4FF" stroke="#3A4A62" strokeWidth={6} />
            <rect x={-30} y={10} width={48} height={80} fill="#3A2A30" />
            <rect x={40} y={10} width={40} height={40} fill="#FFD98D" opacity={0.9} />
          </g>
          {[420, 560, 700, 840].map((x, i) => <Pine key={i} x={x} y={560 + (i % 2) * 30} s={0.6 + (i % 3) * 0.12} snow={0.85} />)}
          <Snow t={t} n={60} seed={37} wind={0.7} w={1336} h={616} o={0.7} />
          <rect x={980} y={112} width={18} height={616} fill="#F0E2D0" />
          <rect x={322} y={410} width={1336} height={16} fill="#F0E2D0" />
          <rect x={300} y={90} width={1380} height={660} rx={14} fill="none" stroke="#2A1C18" strokeWidth={22} />
          {/* curtains */}
          <path d="M 250 70 L 420 70 Q 350 320 400 760 L 250 760 Z" fill="#8B4A55" />
          <path d="M 1730 70 L 1560 70 Q 1630 320 1580 760 L 1730 760 Z" fill="#8B4A55" />
          <path d="M 290 120 Q 320 380 296 700 M 1690 120 Q 1660 380 1684 700" stroke="#68343E" strokeWidth={8} fill="none" opacity={0.7} />
        </g>
        {/* window sill */}
        <rect x={240} y={748} width={1500} height={36} rx={8} fill="#3A2622" />
        {/* Leo, seen from behind, pyjama top, small hands on the sill */}
        <g transform={`translate(${960 + shift} 0)`}>
          <ellipse cx={0} cy={790} rx={160} ry={40} fill="#1A1014" opacity={0.4} />
          {/* pyjama body */}
          <path d="M -150 960 Q -160 640 -92 560 Q -40 520 0 520 Q 40 520 92 560 Q 160 640 150 960 Z" fill="#6C8CC4" stroke="#1A1420" strokeWidth={10} />
          {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={-110 + (i % 4) * 72 + (i % 2) * 16} cy={640 + Math.floor(i / 4) * 96} r={10} fill="#EAF4FF" opacity={0.65} />)}
          {/* collar */}
          <path d="M -70 548 Q 0 590 70 548" stroke="#3A5490" strokeWidth={14} fill="none" />
          {/* head from behind: hair and ears */}
          <ellipse cx={0} cy={440} rx={104} ry={112} fill="#19131B" />
          <path d="M -86 400 Q -40 330 20 346 Q 80 360 96 430 Q 40 388 -20 396 Q -60 402 -86 400 Z" fill="#2E222C" />
          <ellipse cx={-104} cy={456} rx={20} ry={28} fill="#443348" />
          <ellipse cx={104} cy={456} rx={20} ry={28} fill="#443348" />
          <rect x={-76} y={520} width={152} height={46} rx={22} fill="#3A5490" />
          {/* hands on the sill, fingers drumming once */}
          <g transform={`translate(-116 ${716 + Math.sin(t * 0.13) * 3})`}><ellipse rx={38} ry={26} fill="#443348" stroke="#1A1420" strokeWidth={8} /></g>
          <g transform={`translate(116 ${716 + Math.sin(t * 0.11 + 1) * 3})`}><ellipse rx={38} ry={26} fill="#443348" stroke="#1A1420" strokeWidth={8} /></g>
        </g>
        {/* his faint reflection in the glass */}
        <ellipse cx={960} cy={470} rx={120} ry={150} fill="#0A1226" opacity={0.18} />
        {/* the wall clock on the right edge */}
        <WallClock x={1820} y={170} hh={8} mm={10} r={68} />
        <ellipse cx={960} cy={520} rx={900} ry={540} fill="url(#cineCool)" opacity={0.08} />
      </g>
    </CineStage>
  );
};

// ================================================================================================
// MEMORY — three summer memories: the bike, the hand around his thumb, Sunday dinner
export const ShotMemory: React.FC<any> = ({ t, len, p }) => {
  const mode = p.mode ?? 'bike';
  if (mode === 'bike') {
    // the driveway in summer: Dad lets go of the seat; Leo wobbles off on two wheels
    const go = easeInOut(clamp((t - 14) / (len - 34)));
    const bikeX = lerp(880, 1230, go);
    const lean = Math.sin(t * 0.22) * 4 * clamp((t - 14) / 20);
    return (
      <CineStage t={t} len={len} p={{ weather: 'day', flakes: 0, vig: 0.55, grainO: 0.4, lift: 0.03 }}>
        <g transform={liveCam(t, len, 960, 480, 1.0, 1.055, 5)}>
          <rect width={1920} height={960} fill="url(#cineDay)" />
          <circle cx={420} cy={160} r={420} fill="url(#cineHeadlight)" opacity={0.85} />
          <circle cx={420} cy={160} r={80} fill="#FFF8DE" />
          {/* lush green summer trees and a warm house wall */}
          {[120, 300, 520, 1500, 1700, 1860].map((x, i) => (
            <g key={i} transform={`translate(${x} 470)`}>
              <rect x={-14} y={-80} width={28} height={130} fill="#5A3E2A" />
              <circle cx={0} cy={-150} r={120} fill={i % 2 ? '#3E7A4E' : '#4E8F5A'} />
              <circle cx={-70} cy={-100} r={80} fill="#35704A" /><circle cx={70} cy={-106} r={84} fill="#478552" />
              <circle cx={-30} cy={-200} r={60} fill="#6FAE6A" opacity={0.7} />
            </g>
          ))}
          <path d="M 1300 400 L 1300 560 L 1920 560 L 1920 380 Z" fill="#E3D2B8" />
          <path d="M 1300 400 L 1920 380 L 1920 330 L 1320 350 Z" fill="#B44745" />
          <rect x={1480} y={430} width={120} height={100} fill="#6C8CC4" stroke="#4A2E26" strokeWidth={8} />
          {/* the driveway */}
          <path d="M -100 560 L 2020 560 L 2020 1020 L -100 1020 Z" fill="#B9B2A6" />
          <path d="M -100 560 L 2020 560" stroke="#8A7E6E" strokeWidth={8} opacity={0.5} />
          {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M ${-60 + i * 180} 640 L ${-120 + i * 180} 900`} stroke="#A39B8E" strokeWidth={6} opacity={0.5} />)}
          <ellipse cx={960} cy={830} rx={600} ry={60} fill="#6B6258" opacity={0.35} />
          {/* Dad, jogging a step behind, arms out as he lets go */}
          <CineActor pose={{ ...livePose(t, [
            { f: 0, p: { x: 500, y: 860, scale: 1.6, yaw: 0.3, tilt: 10, armL: { a: 70, b: -20 }, armR: { a: 80, b: -16 }, headTilt: 8, expr: 'happy', look: 0.5 } },
            { f: 40, p: { x: 590, y: 856, tilt: 8, armL: { a: 30, b: -30 }, armR: { a: 104, b: -8 } } },
            { f: Math.round(len * 0.7), p: { x: 600, y: 860, tilt: 6, armL: { a: 34, b: -34 }, armR: { a: 44, b: -40 }, expr: 'happy' } },
            { f: len - 5, p: { x: 604, y: 858, armL: { a: 100, b: -10 }, armR: { a: 40, b: -30 }, expr: 'happy' } },
          ]), ...liveFace(t, [[0, 'happy'], [len - 5, 'happy']]) }} look={{ ...CAST.dad, jacket: '#3D6656', scarf: false, hood: false, limb: '#3B4A5E' }} />
          {/* Leo on the bike, no training wheels */}
          <g transform={`translate(${bikeX} 760) rotate(${lean})`}>
            <ellipse cx={0} cy={40} rx={190} ry={20} fill="#4A4238" opacity={0.35} />
            <g transform={`rotate(${t * 3.4})`}>
              <circle cx={-140} cy={16} r={58} fill="none" stroke="#1B1E2A" strokeWidth={14} />
              <path d="M -140 -42 L -140 74 M -198 16 L -82 16 M -180 -24 L -100 56 M -100 -24 L -180 56" stroke="#6E7A8C" strokeWidth={5} />
            </g>
            <g transform={`rotate(${t * 3.4 + 20})`}>
              <circle cx={140} cy={16} r={58} fill="none" stroke="#1B1E2A" strokeWidth={14} />
              <path d="M 140 -42 L 140 74 M 82 16 L 198 16 M 100 -24 L 180 56 M 180 -24 L 100 56" stroke="#6E7A8C" strokeWidth={5} />
            </g>
            <path d="M -140 16 L -30 -80 L 96 -80 L 140 16 M -30 -80 L -8 16 L 96 -80 M -8 16 L -30 -80" stroke="#B44745" strokeWidth={14} fill="none" strokeLinejoin="round" strokeLinecap="round" />
            <path d="M 96 -80 L 110 -130 L 150 -136" stroke="#1B1E2A" strokeWidth={12} fill="none" strokeLinecap="round" />
            <rect x={-58} y={-106} width={56} height={20} rx={8} fill="#2A1C18" />
            <CineActor pose={{ ...livePose(t, [
              { f: 0, p: { x: -6, y: -112, scale: 1.04, yaw: 0.25, tilt: 8, armL: { a: 30, b: -8 }, armR: { a: 34, b: -6 }, headTilt: -6, expr: 'shock', look: 0.4 } },
              { f: Math.round(len * 0.5), p: { tilt: 5, armL: { a: 26, b: -12 }, armR: { a: 36, b: -4 }, expr: 'happy' } },
              { f: len - 5, p: { tilt: 6, armL: { a: 32, b: -6 }, expr: 'happy', headTilt: -10 } },
            ]), ...liveFace(t, [[0, 'shock'], [Math.round(len * 0.42), 'happy']]) }} look={{ ...CAST.leo, jacket: '#E8A748', hood: false }} />
          </g>
          <rect width={1920} height={960} fill="none" stroke="#FFE9C4" strokeWidth={130} opacity={0.24} filter="url(#cineSoft)" />
          {/* the caption line floats as a quote, not a subtitle */}
          <g opacity={clamp((t - 16) / 10) * 0.95} transform="translate(1420 260) rotate(-3)">
            <rect x={-300} y={-58} width={600} height={96} rx={12} fill="#1E140F" opacity={0.6} />
            <text x={0} y={8} textAnchor="middle" fontFamily="Kalam, cursive" fontSize={50} fill="#FFE9C4">"Look Dad, I'm doing it!"</text>
          </g>
        </g>
      </CineStage>
    );
  }
  if (mode === 'thumb') {
    // Leo's small hand wrapped around Dad's thumb, crossing a summer parking lot
    const swing = Math.sin(t * 0.07) * 8;
    return (
      <CineStage t={t} len={len} p={{ weather: 'day', flakes: 0, vig: 0.6, grainO: 0.4, lift: 0.03 }}>
        <g transform={liveCam(t, len, 960, 480, 1.0, 1.06, 5)}>
          <rect width={1920} height={960} fill="#E7C58A" />
          <circle cx={1500} cy={140} r={420} fill="url(#cineHeadlight)" opacity={0.85} />
          <path d="M -100 560 L 2020 500 L 2020 1020 L -100 1020 Z" fill="#8E8A86" />
          {Array.from({ length: 6 }, (_, i) => (
            <path key={i} d={`M ${140 + i * 280} 540 L ${40 + i * 280} 900 L ${150 + i * 280} 900 L ${240 + i * 280} 540 Z`} fill="#F3E8D2" opacity={0.85} />
          ))}
          <rect x={1500} y={300} width={300} height={170} rx={22} fill="#3F6FA8" opacity={0.75} />
          <circle cx={1540} cy={470} r={40} fill="#1B1E2A" /><circle cx={1750} cy={474} r={40} fill="#1B1E2A" />
          {/* big arm from the right, blue sleeve going down-left */}
          <path d={`M 1980 250 Q 1500 ${330 + swing * 0.4} 1180 ${560 + swing}`} stroke="#3D6656" strokeWidth={190} fill="none" strokeLinecap="round" />
          <path d={`M 1960 200 Q 1500 ${270 + swing * 0.4} 1200 ${486 + swing}`} stroke="#5C8A77" strokeWidth={30} fill="none" opacity={0.5} strokeLinecap="round" />
          <path d={`M 1980 250 Q 1500 ${330 + swing * 0.4} 1180 ${560 + swing}`} stroke="#070A12" strokeWidth={214} fill="none" strokeLinecap="round" opacity={0.001} />
          {/* Dad's hand, palm turned toward the viewer, thumb pointing left-down */}
          <g transform={`translate(1060 ${610 + swing}) rotate(-18)`}>
            <path d="M -10 -150 Q 120 -190 230 -130 L 250 150 Q 120 200 -10 150 Z" fill="#3A3040" stroke="#070A12" strokeWidth={10} />
            {/* curled fingers */}
            {[0, 1, 2, 3].map((i) => (
              <g key={i} transform={`translate(60 ${-96 + i * 62})`}>
                <rect x={-20} y={-28} width={190} height={54} rx={27} fill="#3A3040" stroke="#070A12" strokeWidth={9} />
                <path d="M 40 -6 H 120" stroke="#5A4C62" strokeWidth={7} opacity={0.6} strokeLinecap="round" />
              </g>
            ))}
            {/* the thumb */}
            <rect x={-250} y={-150} width={280} height={74} rx={37} fill="#3A3040" stroke="#070A12" strokeWidth={10} transform="rotate(22 -120 -110)" />
            <ellipse cx={-182} cy={-106} rx={30} ry={20} fill="#54445A" opacity={0.6} transform="rotate(22 -182 -106)" />
            {/* Leo's small hand clinging to the thumb: fingers curling over the top, small thumb underneath */}
            <g transform="translate(-176 -70)">
              {[0, 1, 2, 3].map((i) => (
                <rect key={i} x={-6 + i * 2} y={-22 + i * 22} width={112 - i * 6} height={24} rx={12} fill="#E0A488" stroke="#3A2018" strokeWidth={7} />
              ))}
              <rect x={50} y={62} width={98} height={30} rx={15} fill="#E0A488" stroke="#3A2018" strokeWidth={7} transform="rotate(-28 50 62)" />
            </g>
            {/* Leo's sleeve: small blue cuff coming from lower left */}
            <path d={`M -210 -30 Q -420 60 -560 300 L -760 420 L -600 620 Q -380 330 -140 110 Z`} fill="#3F6FA8" stroke="#070A12" strokeWidth={10} strokeLinejoin="round" transform="translate(-130 30)" />
          </g>
          <rect width={1920} height={960} fill="none" stroke="#FFE9C4" strokeWidth={130} opacity={0.26} filter="url(#cineSoft)" />
        </g>
      </CineStage>
    );
  }
  // dinner: Sunday dinner, Sarah laughing at the table
  const laugh = Math.abs(Math.sin(t * 0.16));
  const keysS: CineKey[] = [
    { f: 0, p: { x: 960, y: 760, scale: 2.25, yaw: 0.1, tilt: 2 + laugh * 2, armL: { a: 60, b: -100 }, armR: { a: 64, b: -98 }, headTilt: -4 + laugh * 8, expr: 'happy', look: -0.3 } },
    { f: Math.round(len * 0.3), p: { headTilt: -12, tilt: -4, armR: { a: 80, b: -110 } } },
    { f: Math.round(len * 0.6), p: { headTilt: 4, tilt: 4, armL: { a: 82, b: -112 } } },
    { f: len - 5, p: { headTilt: -8, tilt: -2, armR: { a: 72, b: -104 } } },
  ];
  const ps = { ...livePose(t, keysS), ...liveFace(t, [[0, 'happy'], [len - 5, 'happy']]) };
  return (
    <CineStage t={t} len={len} p={{ weather: 'day', flakes: 0, vig: 0.62, grainO: 0.4, lift: 0.02 }}>
      <g transform={liveCam(t, len, 960, 470, 1.0, 1.06, 5)}>
        <rect width={1920} height={960} fill="#3A2A30" />
        <rect x={-100} y={-100} width={2120} height={520} fill="#5A3A3A" />
        {Array.from({ length: 14 }, (_, i) => <rect key={i} x={-60 + i * 150} y={0} width={54} height={420} fill="#6B4636" opacity={0.35} />)}
        {/* warm hanging lamp */}
        <path d="M 960 0 V 130" stroke="#1A1014" strokeWidth={8} />
        <path d="M 850 200 L 900 130 L 1020 130 L 1070 200 Z" fill="#E8A748" stroke="#2A1C18" strokeWidth={8} strokeLinejoin="round" />
        <ellipse cx={960} cy={210} rx={70} ry={20} fill="#FFF3D0" opacity={0.9} />
        <ellipse cx={960} cy={560} rx={900} ry={560} fill="url(#cineLamp)" opacity={0.42} />
        {/* family photos on the wall behind */}
        {[300, 1460, 1660].map((x, i) => (
          <g key={i} transform={`translate(${x} 160)`}>
            <rect x={-60} y={-48} width={120} height={96} rx={5} fill="#2E1F1A" stroke="#1A120E" strokeWidth={6} />
            <rect x={-46} y={-34} width={92} height={68} fill={i === 1 ? '#8B4A55' : '#3F6FA8'} opacity={0.8} />
            <circle cx={0} cy={-6} r={15} fill="#F3E8D2" opacity={0.7} /><path d="M -30 30 Q 0 2 30 30 Z" fill="#F3E8D2" opacity={0.55} />
          </g>
        ))}
        {/* Dad and Leo tucked behind Sarah at the table */}
        <CineActor pose={{ ...livePose(t, [
          { f: 0, p: { x: 420, y: 800, scale: 1.8, yaw: 0.3, tilt: 8, armL: { a: 50, b: -80 }, armR: { a: 60, b: -90 }, headTilt: 6, expr: 'happy', look: 0.5 } },
          { f: Math.round(len * 0.4), p: { headTilt: -4, tilt: 4 } },
          { f: len - 5, p: { headTilt: 4, tilt: 8 } },
        ]), ...liveFace(t, [[0, 'happy'], [len - 5, 'happy']]) }} look={{ ...CAST.dad, hood: false, scarf: false, jacket: '#3D6656' }} />
        <CineActor pose={{ ...livePose(t, [
          { f: 0, p: { x: 1500, y: 820, scale: 1.6, yaw: -0.3, tilt: -4, armL: { a: 70, b: -100 }, armR: { a: 74, b: -98 }, headTilt: -10, expr: 'happy', look: -0.5 } },
          { f: Math.round(len * 0.45), p: { headTilt: 4, tilt: 4 } },
          { f: len - 5, p: { headTilt: -6, tilt: 0 } },
        ]), ...liveFace(t, [[0, 'happy'], [len - 5, 'happy']]) }} look={{ ...CAST.leo, hood: false, jacket: '#E8A748' }} />
        <CineActor pose={ps} look={{ ...CAST.sarah, jacket: '#8B4A55' }} />
        {/* the dinner table with dishes */}
        <path d="M -100 800 Q 500 760 960 778 Q 1500 760 2020 800 L 2020 1020 L -100 1020 Z" fill="#6B4636" />
        <path d="M -100 800 Q 500 760 960 778 Q 1500 760 2020 800" stroke="#9A6A4E" strokeWidth={10} fill="none" opacity={0.7} />
        {[420, 960, 1500].map((x, i) => (
          <g key={i} transform={`translate(${x} 840)`}>
            <ellipse rx={150} ry={46} fill="#F3E8D2" stroke="#2A1C18" strokeWidth={7} />
            <ellipse rx={96} ry={28} fill="#D9A05A" opacity={0.9} />
            <path d="M -60 -6 Q 0 -26 60 -6" stroke="#8A5A2A" strokeWidth={8} fill="none" />
          </g>
        ))}
        <rect x={90} y={92} width={1740} height={800} rx={60} fill="none" stroke="#FFE9C4" strokeWidth={130} opacity={0.22} filter="url(#cineSoft)" />
      </g>
    </CineStage>
  );
};
