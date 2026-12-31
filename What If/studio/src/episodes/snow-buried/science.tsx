import React from 'react';
import { clamp, lerp, kf, easeOut, easeInOut, easeIn, rnd, FONT, type Pose, basePose, Hero } from '../../engine';
import { COL, DAD, Pine, mod } from './art';

type P = Record<string, any>;

// =================================================================================================================
// The science beats: blueprint-dark, cyan/amber, one clear idea per card (with the real numbers on screen).
// =================================================================================================================

const INK = '#E9F3FF';
const DIM = '#8FA9C8';
const CY = '#7FD4FF';
const AM = '#FFB15A';
const RD = '#FF6B5A';
const GR = '#7FE0A8';

const SciBg: React.FC<{ t: number; tint?: string }> = ({ t, tint = '#0B2138' }) => (
  <g>
    <defs>
      <radialGradient id="sciBgG" cx="50%" cy="42%" r="72%">
        <stop offset="0%" stopColor={tint} />
        <stop offset="58%" stopColor="#071426" />
        <stop offset="100%" stopColor="#030913" />
      </radialGradient>
      <pattern id="sciGrid" width="64" height="64" patternUnits="userSpaceOnUse">
        <path d="M 64 0 L 0 0 0 64" fill="none" stroke="#3F76A8" strokeWidth="1.4" opacity="0.22" />
      </pattern>
    </defs>
    <rect x={-300} y={-300} width={2520} height={1680} fill="url(#sciBgG)" />
    <rect x={-300} y={-300} width={2520} height={1680} fill="url(#sciGrid)" />
    {Array.from({ length: 26 }).map((_, i) => (
      <circle key={i} cx={rnd(901 + (i % 5), i) * 1920} cy={rnd(903, i) * 1080} r={1.4 + rnd(905, i) * 2} fill="#BFE3FF" opacity={0.12 + 0.22 * Math.abs(Math.sin(t * 0.03 + i))} />
    ))}
  </g>
);

const Tag: React.FC<{ text: string; x?: number; y?: number; color?: string; o?: number; size?: number; anchor?: 'start' | 'middle' | 'end'; w?: boolean }> = ({ text, x = 140, y = 150, color = AM, o = 1, size = 30, anchor = 'start', w = true }) => (
  <g opacity={o}>
    <text x={x} y={y} textAnchor={anchor} fontFamily={w ? FONT.ui : FONT.title} fontWeight={w ? 700 : 800} fontSize={size} fill={color} letterSpacing={w ? 2 : 0}>{text}</text>
  </g>
);

const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; color?: string; w?: number; o?: number; head?: number }> = ({ x1, y1, x2, y2, color = INK, w = 8, o = 1, head = 22 }) => {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const hx = x2 - Math.cos(a) * head, hy = y2 - Math.sin(a) * head;
  return (
    <g opacity={o}>
      <line x1={x1} y1={y1} x2={hx} y2={hy} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <path d={`M ${x2} ${y2} L ${hx - Math.sin(a) * head * 0.62} ${hy + Math.cos(a) * head * 0.62} L ${hx + Math.sin(a) * head * 0.62} ${hy - Math.cos(a) * head * 0.62} Z`} fill={color} />
    </g>
  );
};

type Cam = { z: number; cx: number; cy: number };
const camT = (cam?: Cam) =>
  cam && cam.z !== 1 ? `translate(${cam.cx} ${cam.cy}) scale(${cam.z}) translate(${-cam.cx} ${-cam.cy})` : undefined;
// Keeps the card chrome (eyebrow, headline, captions) fixed on screen while the diagram zooms underneath.
const Fixed: React.FC<{ cam?: Cam; children: React.ReactNode }> = ({ cam, children }) =>
  !cam || cam.z === 1 ? (
    <>{children}</>
  ) : (
    <g transform={`translate(${cam.cx} ${cam.cy}) scale(${1 / cam.z}) translate(${-cam.cx} ${-cam.cy})`}>{children}</g>
  );

// Dark band behind a card's caption while its diagram is zoomed, so scaled art never collides with the footer text.
const Scrim: React.FC<{ cam?: Cam; y: number }> = ({ cam, y }) =>
  !cam || cam.z === 1 ? null : (
    <g>
      <defs>
        <linearGradient id="sciScrim" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#061224" stopOpacity="0" />
          <stop offset="14%" stopColor="#061224" stopOpacity="1" />
          <stop offset="100%" stopColor="#061224" stopOpacity="1" />
        </linearGradient>
      </defs>
      <rect x={0} y={y} width={1920} height={1080 - y} fill="url(#sciScrim)" />
    </g>
  );

// ---------------------------------------------------------------------------------------------------------------
// blackice: the tyre on a thin film of water over ice — zero grip
// ---------------------------------------------------------------------------------------------------------------
const BlackIce: React.FC<{ cam?: Cam; t: number; len: number }> = ({ t, len, cam }) => {
  const slide = easeInOut(clamp(t / Math.max(1, len)));
  const tx = 780 + slide * 200;
  return (
    <g transform={camT(cam)}>
      <SciBg t={t} tint="#0C2440" />
      <Fixed cam={cam}>
        <Tag text="BLACK ICE" x={140} y={150} color={CY} size={34} />
        <text x={140} y={214} fontFamily={FONT.title} fontWeight={800} fontSize={62} fill={INK}>THE ROAD LOOKS CLEAR. IT ISN&apos;T.</text>
      </Fixed>
      {/* cross-section block */}
      <clipPath id="biClip"><rect x={140} y={290} width={1640} height={600} rx={26} /></clipPath>
      <g clipPath="url(#biClip)">
        <rect x={140} y={290} width={1640} height={600} fill="#0A1626" />
        {/* sky + pines */}
        <rect x={140} y={290} width={1640} height={210} fill="#122C4E" />
        <Pine x={250} y={520} s={1.5} snow={0.85} seed={11} lit="#3E6E7C" />
        <Pine x={1680} y={530} s={1.8} snow={0.85} seed={13} lit="#3E6E7C" />
        {/* fresh snow layer */}
        <path d="M 140 512 Q 500 470 900 500 Q 1300 472 1780 508 L 1780 552 L 140 552 Z" fill="#EAF4FF" />
        {/* asphalt */}
        <rect x={140} y={556} width={1640} height={110} fill="#2E3542" />
        {Array.from({ length: 40 }).map((_, i) => <circle key={i} cx={160 + rnd(601, i) * 1600} cy={568 + rnd(603, i) * 86} r={2 + rnd(605, i) * 3} fill="#546075" opacity={0.7} />)}
        {/* ice lens + water film */}
        <rect x={140} y={548} width={1640} height={20} fill="#9AD4F4" opacity={0.9} />
        <rect x={140} y={540} width={1640} height={12} fill="#7FD4FF" opacity={0.95} />
        <rect x={140} y={540} width={1640} height={5} fill="#E6F8FF" opacity={0.9} />
        {/* ground below */}
        <rect x={140} y={666} width={1640} height={240} fill="#131C2C" />
        {Array.from({ length: 16 }).map((_, i) => <line key={i} x1={160 + i * 108} y1={700} x2={120 + i * 108} y2={900} stroke="#1E2C44" strokeWidth={10} opacity={0.6} />)}
        {/* the tyre sliding over the water film */}
        <g transform={`translate(${tx} 420)`}>
          <rect x={-78} y={-130} width={156} height={70} rx={10} fill="#1A2436" />
          <circle cx={0} cy={0} r={112} fill="#0C111C" stroke="#3A4860" strokeWidth={12} />
          <circle cx={0} cy={0} r={58} fill="#27364E" stroke="#5A6E8C" strokeWidth={8} />
          {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={0} y1={-112} x2={0} y2={-94} stroke="#6C84A4" strokeWidth={8} transform={`rotate(${i * 30})`} />)}
          {/* tread grooves */}
          <path d="M -112 0 A 112 112 0 0 0 -84 76" stroke="#7FD4FF" strokeWidth={10} fill="none" opacity={0.9} />
        </g>
        {/* slip arrows: car keeps sliding straight while wheel turns */}
        {[0, 1, 2].map((i) => <Arrow key={i} x1={tx + 150 + i * 46} y1={506} x2={tx + 220 + i * 46 + slide * 60} y2={506} color={RD} w={8} o={0.6 + 0.3 * Math.sin(t * 0.2 + i)} />)}
        <text x={tx + 150} y={478} fontFamily={FONT.ui} fontWeight={700} fontSize={24} fill={RD}>NO GRIP</text>
        {/* water film glow highlight */}
        <rect x={140} y={536} width={1640} height={26} fill={CY} opacity={0.16 + 0.08 * Math.sin(t * 0.16)} />
      </g>
      <rect x={140} y={290} width={1640} height={600} rx={26} fill="none" stroke="#3E6E9A" strokeWidth={5} />
      {/* magnified inset */}
      <g transform="translate(1500 250)">
        <circle r={148} fill="#061426" stroke={CY} strokeWidth={6} />
        <clipPath id="biLens"><circle r={138} /></clipPath>
        <g clipPath="url(#biLens)">
          <rect x={-150} y={-150} width={300} height={300} fill="#0A1A30" />
          <rect x={-150} y={-30} width={300} height={52} fill="#2E3542" />
          <rect x={-150} y={-52} width={300} height={22} fill="#7FD4FF" opacity={0.9} />
          <path d="M -150 -52 L 150 -52" stroke="#E6F8FF" strokeWidth={4} />
          {/* tyre rubber edge with tread notch */}
          <g transform={`translate(${Math.sin(t * 0.12) * 12} -92)`}>
            <path d="M -150 -60 L 150 -60 L 150 0 L 60 0 L 40 -22 L 20 0 L -150 0 Z" fill="#111823" stroke="#3A4860" strokeWidth={5} />
            {Array.from({ length: 6 }).map((_, i) => <line key={i} x1={-130 + i * 46} y1={-52} x2={-110 + i * 46} y2={-8} stroke="#2D3B50" strokeWidth={6} />)}
          </g>
          {/* water squiggle */}
          {[0, 1, 2].map((i) => <path key={i} d={`M -150 ${-40 + i * 5} q 30 ${-8 * Math.sin(t * 0.14 + i)} 60 0 t 60 0 t 60 0 t 60 0 t 60 0`} stroke="#B6E8FF" strokeWidth={3} fill="none" opacity={0.75} />)}
        </g>
        <text x={0} y={196} textAnchor="middle" fontFamily={FONT.ui} fontWeight={700} fontSize={25} fill={CY}>10,000× ZOOM</text>
      </g>
      <Fixed cam={cam}>
        <Scrim cam={cam} y={915} />
        <Tag text="WATER FILM = ALMOST ZERO FRICTION" x={140} y={972} color={INK} size={36} w={false} />
        <Tag text="ICE NEAR 0 °C MELTS UNDER TYRE PRESSURE INTO A THIN LIQUID LAYER" x={140} y={1022} color={DIM} size={24} />
      </Fixed>
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// crystals: loose powder -> packed by weight + body heat -> one solid crust
// ---------------------------------------------------------------------------------------------------------------
const Crystals: React.FC<{ cam?: Cam; t: number; len: number }> = ({ t, len, cam }) => {
  const st = clamp(t / Math.max(1, len));
  const press = easeInOut(clamp((st - 0.25) / 0.35));
  const bond = easeInOut(clamp((st - 0.55) / 0.35));
  const panels = ['LOOSE POWDER', 'WEIGHT + BODY HEAT', 'ONE HARD BLOCK'];
  return (
    <g transform={camT(cam)}>
      <SciBg t={t} tint="#102A44" />
      <Fixed cam={cam}>
        <Tag text="SNOW PHYSICS" x={140} y={150} color={CY} size={34} />
        <text x={140} y={214} fontFamily={FONT.title} fontWeight={800} fontSize={62} fill={INK}>PACKED SNOW SETS LIKE CEMENT</text>
      </Fixed>
      {panels.map((name, k) => {
        const x = 150 + k * 560, y = 300, w = 500, h = 520;
        const on = k === 0 ? 1 : k === 1 ? press : bond;
        return (
          <g key={k} opacity={0.35 + 0.65 * on}>
            <rect x={x} y={y} width={w} height={h} rx={24} fill="#08182C" stroke={k === 2 ? AM : '#3E6E9A'} strokeWidth={k === 2 ? 7 : 5} />
            <clipPath id={`crP${k}`}><rect x={x + 14} y={y + 14} width={w - 28} height={h - 92} rx={16} /></clipPath>
            <g clipPath={`url(#crP${k})`}>
              <rect x={x} y={y} width={w} height={h} fill="#0C2138" />
              {Array.from({ length: 30 }).map((_, i) => {
                const cx = x + 46 + rnd(31 + k, i) * (w - 92), cy = y + 60 + rnd(37 + k, i) * (h - 200);
                const gap = k === 0 ? 1 : k === 1 ? lerp(1, 0.5, press) : 0.24;
                const spread = 1 + gap * 0.7;
                const px = x + w / 2 + (cx - x - w / 2) * lerp(1, 0.86, k === 1 ? press : k === 2 ? 1 : 0) + (k === 1 ? Math.sin(t * 0.2 + i) * 4 * press : 0);
                const py = y + (h - 60) / 2 + 30 + (cy - y - (h - 60) / 2) * lerp(1, 0.82, k === 1 ? press : k === 2 ? 1 : 0);
                return (
                  <g key={i} transform={`translate(${px} ${py})`}>
                    <path d={`M ${-22 * spread} 0 L 0 ${-22 * spread} L ${22 * spread} 0 L 0 ${22 * spread} Z`} fill={k === 2 ? `rgba(255,190,110,${0.45 + 0.3 * on})` : '#BFE4FF'} opacity={0.34 + 0.3 * (1 - gap) + 0.3 * (k === 0 ? 0.4 : 1)} stroke={k === 2 ? AM : '#7FD4FF'} strokeWidth={k === 2 ? 5 : 3} />
                    {[0, 1, 2, 3, 4, 5].map((j) => <line key={j} x1={0} y1={0} x2={Math.cos((j * Math.PI) / 3) * 30 * spread} y2={Math.sin((j * Math.PI) / 3) * 30 * spread} stroke={k === 2 ? AM : '#B6E8FF'} strokeWidth={k === 2 ? 6 : 3} opacity={0.5} />)}
                  </g>
                );
              })}
              {/* weight pressing from above in panel 2/3 */}
              {k > 0 ? (
                <g transform={`translate(${x + w / 2} ${y + 44 - (k === 1 ? press * 18 : 18)})`}>
                  <rect x={-150} y={-16} width={300} height={30} rx={15} fill={k === 2 ? AM : '#6C84A4'} opacity={0.9} />
                  <text x={0} y={8} textAnchor="middle" fontFamily={FONT.ui} fontSize={19} fontWeight={700} fill="#06121F">WEIGHT + 37 °C</text>
                  <Arrow x1={0} y1={-30} x2={0} y2={-4} color={k === 2 ? AM : CY} w={7} head={16} />
                </g>
              ) : null}
              {k === 0 ? <text x={x + w / 2} y={y + h - 130} textAnchor="middle" fontFamily={FONT.ui} fontSize={24} fill={DIM}>90–95% AIR</text> : null}
              {k === 2 ? <g>{[0, 1, 2, 3, 4].map((i) => <line key={i} x1={x + 60 + i * 95} y1={y + 140} x2={x + 110 + i * 95} y2={y + 300} stroke="#FFD9A8" strokeWidth={4} opacity={0.5 * bond} />)}</g> : null}
            </g>
            <text x={x + w / 2} y={y + h - 32} textAnchor="middle" fontFamily={FONT.ui} fontWeight={700} fontSize={26} fill={k === 2 ? AM : INK}>{`${k + 1}. ${name}`}</text>
          </g>
        );
      })}
      {[0, 1].map((i) => <Arrow key={i} x1={680 + i * 560} y1={560} x2={700 + i * 560} y2={560} color={AM} w={8} o={0.5 + 0.5 * (i === 0 ? press : bond)} head={18} />)}
      <Fixed cam={cam}>
        <Scrim cam={cam} y={885} />
        <Tag text="SNOW CRYSTALS FREEZE TOGETHER INTO A HARD, CEMENT-LIKE CRUST AROUND YOUR BOOTS" x={140} y={930} color={INK} size={34} w={false} />
        <Tag text="PACKED SNOW UNDER BODY HEAT → ONE SOLID PIECE" x={140} y={986} color={DIM} size={24} />
      </Fixed>
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// snowpack + soundwaves: a cutaway of the snow, with air pockets eating the sound
// ---------------------------------------------------------------------------------------------------------------
const SnowSound: React.FC<{ cam?: Cam; t: number; len: number; sound?: boolean }> = ({ t, len, sound = true, cam }) => {
  const prog = clamp(t / Math.max(1, len));
  const wave = (k: number, cx: number, cy: number, spread: number, color: string, o: number, n = 4) =>
    Array.from({ length: n }).map((_, i) => {
      const ph = mod(t * 0.05 + i / n, 1);
      const r = 40 + ph * spread;
      return <circle key={`${k}-${i}`} cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth={9 - ph * 4} opacity={o * (1 - ph) * (1 - ph) * 1.6} />;
    });
  return (
    <g transform={camT(cam)}>
      <SciBg t={t} tint="#0B2238" />
      <Fixed cam={cam}>
        <Tag text="SNOW ACOUSTICS" x={140} y={150} color={CY} size={34} />
        <text x={140} y={214} fontFamily={FONT.title} fontWeight={800} fontSize={62} fill={INK}>SNOW IS ONE OF EARTH&apos;S BEST SOUND BLOCKERS</text>
      </Fixed>
      {/* cutaway: sky strip, road + plow, snowpack, pocket with Dad */}
      <clipPath id="ssClip"><rect x={140} y={290} width={1640} height={580} rx={26} /></clipPath>
      <g clipPath="url(#ssClip)">
        <rect x={140} y={290} width={1640} height={580} fill="#0A1626" />
        {/* sky */}
        <rect x={140} y={290} width={1640} height={156} fill="#122C4E" />
        <SnowSoundSky t={t} />
        {/* road + plow */}
        <rect x={140} y={438} width={1640} height={46} fill="#3A465C" />
        <line x1={140} y1={444} x2={1780} y2={444} stroke="#DDE9F7" strokeWidth={7} />
        <line x1={140} y1={462} x2={1780} y2={462} stroke="#E4B85C" strokeWidth={5} strokeDasharray="40 46" opacity={0.7} />
        {/* the plow truck up top, lights flashing, moving slowly */}
        <g transform={`translate(${lerp(1500, 980, prog)} 398)`}>
          <rect x={-150} y={-70} width={160} height={80} rx={10} fill="#E2A12E" stroke="#1A1A20" strokeWidth={6} />
          <rect x={-160} y={-48} width={40} height={70} rx={6} fill="#F2F6FB" stroke="#1A1A20" strokeWidth={6} />
          <rect x={10} y={-96} width={90} height={60} rx={10} fill="#E2A12E" stroke="#1A1A20" strokeWidth={6} />
          <rect x={26} y={-86} width={56} height={34} rx={6} fill="#163250" />
          <circle cx={-90} cy={14} r={30} fill="#0C111C" /><circle cx={-90} cy={14} r={12} fill="#506784" />
          <circle cx={56} cy={14} r={30} fill="#0C111C" /><circle cx={56} cy={14} r={12} fill="#506784" />
          <circle cx={34} cy={-104} r={12} fill={mod(t, 14) < 7 ? '#FFD24A' : '#8A6A18'} />
          <ellipse cx={34} cy={-104} rx={140} ry={70} fill="#FFC13B" opacity={mod(t, 14) < 7 ? 0.3 : 0.06} filter="url(#sbBlur14)" />
          <text x={-10} y={50} textAnchor="middle" fontFamily={FONT.ui} fontSize={20} fontWeight={700} fill="#FFD98C">25 MPH</text>
        </g>
        {/* snowpack cross-section */}
        <path d="M 140 484 L 1780 484 L 1780 880 L 140 880 Z" fill="#DCEBF9" />
        <path d="M 140 540 Q 500 520 900 542 Q 1300 520 1780 544 L 1780 880 L 140 880 Z" fill="#C4DAF0" opacity={0.75} />
        <path d="M 140 700 Q 500 680 900 704 Q 1300 684 1780 706 L 1780 880 L 140 880 Z" fill="#A9C6E4" opacity={0.7} />
        {/* ice layers */}
        {[540, 632, 700, 790].map((y, i) => <path key={i} d={`M 140 ${y} Q 520 ${y - 14} 940 ${y + 4} Q 1340 ${y - 12} 1780 ${y + 6}`} stroke="#7FA9D0" strokeWidth={5} fill="none" opacity={0.5} />)}
        {/* air pockets */}
        {Array.from({ length: 70 }).map((_, i) => {
          const x = 170 + rnd(701, i) * 1580, y = 500 + rnd(703, i) * 350;
          const fade = waveFade(x, y, t);
          return <circle key={i} cx={x} cy={y + Math.sin(t * 0.06 + i) * 2} r={3 + rnd(705, i) * 6} fill="#F4FAFF" stroke="#6FA7D2" strokeWidth={2} opacity={0.55 + 0.35 * fade} />;
        })}
        {/* the pocket near the bottom: Dad small, yelling up */}
        <g>
          <ellipse cx={960} cy={812} rx={230} ry={46} fill="#0A1A30" />
          <path d="M 730 800 Q 800 760 960 772 Q 1120 760 1190 800 L 1190 850 L 730 850 Z" fill="#16263E" />
          <g transform="translate(960 808)">
            <circle cx={0} cy={-46} r={22} fill={DAD.skin} stroke="#1A1210" strokeWidth={5} />
            <path d="M -28 -30 Q 0 -52 28 -30 L 34 12 L -34 12 Z" fill={DAD.jacket} stroke="#101820" strokeWidth={5} />
            <path d="M -6 -2 L 0 -20 L 6 -2" stroke={DAD.accent} strokeWidth={4} fill="none" />
            <path d="M -16 -52 Q 0 -62 16 -52" stroke="#2A2430" strokeWidth={10} fill="none" strokeLinecap="round" />
          </g>
          {Array.from({ length: 5 }).map((_, i) => {
            const ph = mod(t * 0.05 + i / 5, 1);
            const r = 36 + ph * 160;
            return <path key={i} d={`M ${960 - r} ${742 - r * 0.18} A ${r} ${r * 0.6} 0 0 1 ${960 + r} ${742 - r * 0.18}`} fill="none" stroke={AM} strokeWidth={8 - ph * 4} opacity={0.9 * (1 - ph) * (1 - ph) * 1.5} />;
          })}
          <text x={960} y={862} textAnchor="middle" fontFamily={FONT.ui} fontSize={22} fill="#8FA9C8">~20 FT DOWN</text>
        </g>
        {/* trapped sound: waves die inside the snow */}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <circle key={i} cx={960 + Math.sin(i * 1.9 + t * 0.05) * 160} cy={640 + Math.cos(i * 1.3 + t * 0.04) * 60} r={10} fill="none" stroke={AM} strokeWidth={4} opacity={clamp((i + 1) / 7) * 0.42 * (0.6 + 0.4 * Math.sin(t * 0.18 + i))} />
        ))}
        {/* top: tiny engine sound that escapes */}
        {sound ? <g>{[0, 1, 2].map((i) => { const ph = mod(t * 0.05 + i * 0.33, 1); return <circle key={i} cx={lerp(1500, 980, prog)} cy={398 - 104} r={20 + ph * 60} fill="none" stroke="#FFD98C" strokeWidth={4} opacity={0.5 * (1 - ph)} />; })}</g> : null}
        {/* air-pocket zoom bubbles */}
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${300 + i * 130} 560)`} opacity={0.9}>
            <circle r={44} fill="#0A1E36" stroke={CY} strokeWidth={4} />
            <circle r={22} fill="#EAF6FF" opacity={0.24} />
            <text x={-34} y={-54} fontFamily={FONT.ui} fontSize={19} fontWeight={700} fill={CY}>AIR</text>
          </g>
        ))}
      </g>
      <rect x={140} y={290} width={1640} height={580} rx={26} fill="none" stroke="#3E6E9A" strokeWidth={5} />
      <Fixed cam={cam}>
        <Scrim cam={cam} y={884} />
        <Tag text="TINY AIR POCKETS BETWEEN ICE CRYSTALS TRAP AND ABSORB SOUND WAVES" x={140} y={940} color={INK} size={34} w={false} />
        <Tag text="FRESH SNOW CAN ABSORB MOST OF THE SOUND ENERGY BEFORE IT REACHES THE ROAD" x={140} y={996} color={DIM} size={24} />
      </Fixed>
    </g>
  );
};

// helper for SnowSound: decode a pseudo fade from pocket to surface
function waveFade(x: number, y: number, t: number) {
  const d = Math.hypot(x - 960, (y - 800) * 0.6);
  return clamp(1 - d / 520) * (0.5 + 0.5 * Math.sin(t * 0.1 + x * 0.02));
}
const SnowSoundSky: React.FC<{ t: number }> = ({ t }) => (
  <g>
    {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={mod(160 + i * 520 + t * 0.4, 1900) - 100} cy={320 + (i % 2) * 24} rx={190} ry={34} fill="#34507E" opacity={0.35} />)}
    <Pine x={190} y={444} s={1.1} snow={0.85} seed={31} lit="#3E6E7C" />
    <Pine x={300} y={448} s={0.8} snow={0.85} seed={33} lit="#3E6E7C" />
    <Pine x={1700} y={446} s={1.2} snow={0.85} seed={35} lit="#3E6E7C" />
    <Pine x={1580} y={448} s={0.8} snow={0.85} seed={37} lit="#3E6E7C" />
  </g>
);

// ---------------------------------------------------------------------------------------------------------------
// water25: water pulls heat away ~25x faster than air at the same temperature
// ---------------------------------------------------------------------------------------------------------------
const Water25: React.FC<{ cam?: Cam; t: number; len: number }> = ({ t, len, cam }) => {
  const prog = clamp(t / Math.max(1, len));
  const air = Math.min(60, easeOut(clamp(prog * 1.6)) * 60);
  const water = Math.min(100, easeOut(clamp((prog - 0.08) * 0.7)) * 100);
  const flow = mod(t * 0.8, 120);
  return (
    <g transform={camT(cam)}>
      <SciBg t={t} tint="#0E1E3A" />
      <Fixed cam={cam}>
        <Tag text="WINTER SURVIVAL · THE FASTEST DANGER" x={140} y={150} color={CY} size={34} />
        <text x={140} y={214} fontFamily={FONT.title} fontWeight={800} fontSize={64} fill={INK}>WATER STEALS HEAT ~25× FASTER THAN AIR</text>
      </Fixed>
      {/* left: body losing heat to air */}
      <g transform="translate(230 300)">
        <rect x={0} y={0} width={640} height={470} rx={24} fill="#08182C" stroke="#3E6E9A" strokeWidth={5} />
        {/* body blob */}
        <g transform="translate(150 235)">
          <circle cx={0} cy={-92} r={50} fill="#E2A77C" stroke="#3A2418" strokeWidth={6} />
          <path d="M -62 -44 Q 0 -76 62 -44 L 74 96 L 44 104 L 40 186 L -40 186 L -44 104 L -74 96 Z" fill={DAD.jacket} stroke="#101820" strokeWidth={6} />
          <ellipse cx={0} cy={30} rx={30} ry={44} fill="#FFB15A" opacity={0.5 + 0.2 * Math.sin(t * 0.14)} />
        </g>
        <text x={150} y={448} textAnchor="middle" fontFamily={FONT.ui} fontSize={24} fontWeight={700} fill={INK}>STILL AIR</text>
        {[0, 1, 2].map((i) => { const ph = mod(t * 0.05 + i / 3, 1); return <Arrow key={i} x1={236 + i * 14} y1={250 - i * 18} x2={330 + ph * 140} y2={262 - i * 18 - ph * 20} color="#8FB7D9" w={7} o={0.7 * (1 - ph)} head={16} />; })}
        <text x={420} y={150} textAnchor="middle" fontFamily={FONT.ui} fontSize={22} fill={DIM}>HEAT OUT</text>
      </g>
      {/* right: body losing heat fast to water */}
      <g transform="translate(1050 300)">
        <rect x={0} y={0} width={640} height={470} rx={24} fill="#08182C" stroke={CY} strokeWidth={6} />
        <clipPath id="w25Clip"><rect x={14} y={14} width={612} height={442} rx={18} /></clipPath>
        <g clipPath="url(#w25Clip)">
          <rect x={0} y={150} width={640} height={320} fill="#1E5C92" opacity={0.7} />
          <path d={`M 0 150 Q 80 ${136 + Math.sin(t * 0.12) * 8} 160 150 T 320 150 T 480 150 T 640 150`} stroke="#9AD4F4" strokeWidth={9} fill="none" />
          {/* soaked hoodie */}
          <g transform="translate(170 230)">
            <circle cx={0} cy={-92} r={50} fill="#E2A77C" stroke="#3A2418" strokeWidth={6} />
            <path d="M -62 -44 Q 0 -76 62 -44 L 74 96 L 44 104 L 40 186 L -40 186 L -44 104 L -74 96 Z" fill="#2E4E44" stroke="#101820" strokeWidth={6} />
            <path d="M -50 -30 Q -30 20 -38 90 M 46 -26 Q 30 26 40 96 M -20 -40 L -14 40" stroke="#6FA7D2" strokeWidth={7} fill="none" opacity={0.8} />
            <ellipse cx={0} cy={30} rx={26} ry={38} fill="#FFB15A" opacity={0.36 + 0.1 * Math.sin(t * 0.2)} />
          </g>
        </g>
        <text x={320} y={448} textAnchor="middle" fontFamily={FONT.ui} fontSize={24} fontWeight={700} fill={CY}>WET CLOTHES</text>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const ph = mod((t * 1.1 + i * 48) / 120, 1);
          return <line key={i} x1={214 + i * 22} y1={262 + (i % 2) * 26 + ph * 150} x2={214 + i * 22} y2={292 + (i % 2) * 26 + ph * 150} stroke="#BDEBFF" strokeWidth={10} strokeLinecap="round" opacity={1 - ph * 0.7} />;
        })}
        <Arrow x1={236} y1={150} x2={236 + 120} y2={96} color={RD} w={10} o={0.9} head={22} />
        <Arrow x1={250} y1={190} x2={400} y2={126} color={RD} w={10} o={0.7} head={22} />
        <text x={500} y={118} textAnchor="middle" fontFamily={FONT.ui} fontSize={24} fontWeight={700} fill={RD}>HEAT OUT — FAST</text>
      </g>
      {/* the comparison bars */}
      <g transform="translate(230 830)">
        <text x={0} y={-22} fontFamily={FONT.ui} fontSize={26} fontWeight={700} fill={INK}>HEAT LOSS AT THE SAME TEMPERATURE</text>
        <rect x={0} y={0} width={1300} height={46} rx={14} fill="#0C1E36" stroke="#3E6E9A" strokeWidth={4} />
        <rect x={0} y={0} width={Math.max(24, air * 5.2)} height={46} rx={14} fill="#6C9BD0" />
        <text x={air * 5.2 + 20} y={34} fontFamily={FONT.ui} fontSize={26} fontWeight={700} fill="#B9D6F4">AIR · 1×</text>
        <rect x={0} y={74} width={1300} height={64} rx={16} fill="#0C1E36" stroke={CY} strokeWidth={4} />
        <rect x={0} y={74} width={Math.max(30, (water * 13) * 0.96)} height={64} rx={16} fill="url(#w25Bar)" />
        <defs><linearGradient id="w25Bar" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stopColor="#2A7FC4" /><stop offset="100%" stopColor="#8FE0FF" /></linearGradient></defs>
        <text x={Math.min(1240, water * 12.48) - 20} y={118} textAnchor="end" fontFamily={FONT.ui} fontSize={34} fontWeight={800} fill="#04202E">WATER · ~25×</text>
      </g>
      <Fixed cam={cam}>
        <Scrim cam={cam} y={990} />
        <Tag text="SAME TEMPERATURE, SAME SKIN: WATER CONDUCTS HEAT AWAY ROUGHLY 25 TIMES FASTER THAN AIR" x={140} y={1030} color={DIM} size={24} />
      </Fixed>
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// warmth: hypothermia thermometer + shivering stops below 90 F
// ---------------------------------------------------------------------------------------------------------------
const Thermometer: React.FC<{ x: number; y: number; temp: number; h?: number }> = ({ x, y, temp, h = 560 }) => {
  // 106..84 F mapped top..bottom
  const f = clamp((106 - temp) / 22);
  const bulbY = y + h + 46;
  const colH = (1 - f) * h;
  return (
    <g>
      <rect x={x - 28} y={y} width={56} height={h + 40} rx={28} fill="#0B1B30" stroke="#8FB7D9" strokeWidth={7} />
      <circle cx={x} cy={bulbY} r={52} fill="#0B1B30" stroke="#8FB7D9" strokeWidth={7} />
      <clipPath id="thClip"><rect x={x - 20} y={y + 8} width={40} height={h + 24} rx={20} /></clipPath>
      <g clipPath="url(#thClip)"><rect x={x - 20} y={y + 8 + colH} width={40} height={h + 24 - colH} fill="#FF6B5A" /><rect x={x - 20} y={y + 8 + colH} width={40} height={10} fill="#FFD0C8" /></g>
      <circle cx={x} cy={bulbY} r={40} fill="#FF6B5A" />
      <circle cx={x - 12} cy={bulbY - 12} r={12} fill="#FFD0C8" opacity={0.6} />
      {[[106, '106°'], [98.6, '98.6° normal'], [95, '95° shivering'], [90, '90° severe'], [84, '84°']].map(([v, lab], i) => {
        const yy = y + ((106 - (v as number)) / 22) * h;
        return (
          <g key={i}>
            <line x1={x + 32} y1={yy} x2={x + 54} y2={yy} stroke="#8FB7D9" strokeWidth={4} />
            <text x={x + 66} y={yy + 8} fontFamily={FONT.ui} fontSize={24} fontWeight={700} fill={(v as number) <= 90 ? RD : (v as number) <= 95 ? AM : DIM}>{lab}</text>
          </g>
        );
      })}
    </g>
  );
};

const Warmth: React.FC<{ cam?: Cam; t: number; len: number }> = ({ t, len, cam }) => {
  const prog = clamp(t / Math.max(1, len));
  const temp = lerp(98.6, 88.4, easeInOut(clamp((prog - 0.08) / 0.78)));
  const shiver = temp > 90 ? Math.min(1, (96 - temp) / 3) * 0.7 + 0.3 : Math.max(0, 1 - (90 - temp) * 2.2);
  return (
    <g transform={camT(cam)}>
      <SciBg t={t} tint="#1A1B3A" />
      <Fixed cam={cam}>
        <Tag text="HYPOTHERMIA" x={140} y={150} color={CY} size={34} />
        <text x={140} y={214} fontFamily={FONT.title} fontWeight={800} fontSize={54} fill={INK}>SHIVERING IS HEAT THE BODY MAKES BY BURNING FUEL</text>
      </Fixed>
      <Thermometer x={330} y={330} temp={temp} h={500} />
      {/* core temperature readout */}
      <g transform="translate(830 320)">
        <text x={0} y={0} fontFamily={FONT.ui} fontSize={28} fontWeight={700} fill={DIM}>CORE TEMPERATURE</text>
        <text x={0} y={112} fontFamily={FONT.title} fontWeight={800} fontSize={132} fill={temp < 90 ? RD : temp < 95 ? AM : CY}>{temp.toFixed(1)}°F</text>
        <text x={0} y={166} fontFamily={FONT.ui} fontSize={28} fill={DIM}>INSIDE THE BODY</text>
      </g>
      {/* shivering body */}
      <g transform={`translate(1700 520) scale(0.8)`}>
        <g transform={`translate(${Math.sin(t * 2.3) * 12 * shiver} ${Math.cos(t * 2.9) * 5 * shiver})`}>
          <circle cx={0} cy={-150} r={62} fill={DAD.skin} stroke="#1A1210" strokeWidth={8} />
          <path d="M -86 -84 Q 0 -130 86 -84 L 104 110 L 60 122 L 54 246 L -54 246 L -60 122 L -104 110 Z" fill={DAD.jacket} stroke="#101820" strokeWidth={8} />
          <path d="M -20 -112 L 0 -70 L 20 -112" stroke={DAD.accent} strokeWidth={8} fill="none" />
          <ellipse cx={0} cy={30} rx={40} ry={58} fill="#FF8A3D" opacity={0.4 + 0.3 * Math.sin(t * 0.3)} />
        </g>
        {/* shake marks */}
        {[0, 1, 2, 3].map((i) => (
          <g key={i} opacity={0.3 + 0.6 * shiver}>
            <path d={`M ${-150 - i * 22} ${-110 + i * 66} q -20 30 0 60`} stroke={AM} strokeWidth={8} fill="none" strokeLinecap="round" />
            <path d={`M ${150 + i * 22} ${-110 + i * 66} q 20 30 0 60`} stroke={AM} strokeWidth={8} fill="none" strokeLinecap="round" />
          </g>
        ))}
        <text x={0} y={330} textAnchor="middle" fontFamily={FONT.ui} fontSize={26} fontWeight={700} fill={shiver > 0.25 ? AM : DIM}>MUSCLES SHAKING: {shiver > 0.25 ? 'ON' : 'OFF'}</text>
      </g>
      {/* energy meter */}
      <g transform="translate(830 640)">
        <text x={0} y={0} fontFamily={FONT.ui} fontSize={26} fontWeight={700} fill={DIM}>STORED FUEL THE BODY BURNS TO STAY WARM</text>
        <rect x={0} y={24} width={640} height={54} rx={16} fill="#0B1B30" stroke="#8FB7D9" strokeWidth={5} />
        <rect x={8} y={32} width={Math.max(8, (624 * (1 - prog)) * (temp < 90 ? 0.12 : 1))} height={38} rx={10} fill={prog > 0.7 ? RD : AM} />
        <text x={652} y={62} fontFamily={FONT.ui} fontSize={26} fontWeight={700} fill={INK}>{(Math.max(0, (1 - prog)) * 100).toFixed(0)}%</text>
      </g>
      <Fixed cam={cam}>
        <Scrim cam={cam} y={935} />
        <Tag text="BELOW 95 °F: EARLY HYPOTHERMIA · BELOW 90 °F: THE BRAIN RUNS OUT OF ENERGY TO SHIVER" x={140} y={990} color={INK} size={33} w={false} />
      </Fixed>
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// vessels + falseHeat: blood vessels open, warm blood floods the skin, the brain thinks you're overheating
// ---------------------------------------------------------------------------------------------------------------
const Vessels: React.FC<{ cam?: Cam; t: number; len: number; falseHeat?: boolean }> = ({ t, len, falseHeat = false, cam }) => {
  const prog = clamp(t / Math.max(1, len));
  const open = easeInOut(clamp((prog - 0.12) / 0.5));
  const core = lerp(91, 88.8, prog);
  const skin = lerp(58, 82, open);
  const confused = falseHeat ? clamp((prog - 0.4) / 0.2) : 0;
  return (
    <g transform={camT(cam)}>
      <SciBg t={t} tint="#1B1A3C" />
      <Fixed cam={cam}>
        <Tag text={falseHeat ? 'PARADOXICAL RESPONSE' : 'BLOOD VESSELS UNDER THE SKIN'} x={140} y={150} color={falseHeat ? AM : CY} size={34} />
        <text x={140} y={214} fontFamily={FONT.title} fontWeight={800} fontSize={62} fill={INK}>{falseHeat ? 'THE BRAIN THINKS YOU ARE OVERHEATING' : 'CORE BLOOD RUSHES OUT TO SKIN, HANDS AND FEET'}</text>
      </Fixed>
      {/* torso cutaway with vessels */}
      <g transform="translate(430 320)">
        <rect x={0} y={0} width={640} height={660} rx={28} fill="#08182C" stroke="#3E6E9A" strokeWidth={5} />
        <clipPath id="veClip"><rect x={14} y={14} width={612} height={632} rx={20} /></clipPath>
        <g clipPath="url(#veClip)">
          <rect x={0} y={0} width={640} height={660} fill="#0A1A30" />
          {/* body silhouette */}
          <circle cx={320} cy={118} r={72} fill="#2A2233" stroke="#8E6E8A" strokeWidth={6} />
          <path d="M 180 230 Q 320 180 460 230 L 500 420 L 458 430 L 448 640 L 192 640 L 182 430 L 140 420 Z" fill="#2A2233" stroke="#8E6E8A" strokeWidth={6} />
          {/* hands + feet */}
          <ellipse cx={130} cy={640} rx={54} ry={40} fill={`rgb(${lerp(120, 255, open)}, ${lerp(96, 140, open)}, ${lerp(110, 110, open)})`} stroke="#3A2418" strokeWidth={6} />
          <ellipse cx={510} cy={640} rx={54} ry={40} fill={`rgb(${lerp(120, 255, open)}, ${lerp(96, 140, open)}, ${lerp(110, 110, open)})`} stroke="#3A2418" strokeWidth={6} />
          {/* core */}
          <ellipse cx={320} cy={340} rx={86} ry={100} fill="#D94B3B" opacity={0.75 - 0.3 * (1 - open)} />
          <text x={320} y={350} textAnchor="middle" fontFamily={FONT.ui} fontSize={26} fontWeight={700} fill="#FFE6DF">CORE</text>
          {/* arteries: from core out to arms, legs, hands, feet */}
          {[
            'M 320 300 Q 250 300 210 400 Q 170 500 136 620',
            'M 320 300 Q 390 300 430 400 Q 470 500 504 620',
            'M 300 420 Q 260 520 240 636',
            'M 340 420 Q 380 520 400 636',
          ].map((d, i) => (
            <g key={i}>
              <path d={d} stroke="#5B2230" strokeWidth={20} fill="none" strokeLinecap="round" />
              <path d={d} stroke="#E85B4A" strokeWidth={lerp(6, 14, open)} fill="none" strokeLinecap="round" />
              <path d={d} stroke="#FFB9A6" strokeWidth={lerp(2, 5, open)} fill="none" strokeLinecap="round" strokeDasharray="18 70" strokeDashoffset={-mod(t * (2 + open * 5), 88)} />
            </g>
          ))}
          {/* skin glow as warm blood arrives */}
          <ellipse cx={320} cy={470} rx={190} ry={170} fill="#FF8A6A" opacity={0.24 * open} filter="url(#sbBlur24)" />
          <ellipse cx={130} cy={640} rx={70} ry={56} fill="#FF7A5A" opacity={0.3 * open} filter="url(#sbBlur14)" />
          <ellipse cx={510} cy={640} rx={70} ry={56} fill="#FF7A5A" opacity={0.3 * open} filter="url(#sbBlur14)" />
        </g>
        <text x={24} y={46} textAnchor="start" fontFamily={FONT.ui} fontSize={22} fontWeight={700} fill={DIM}>VESSELS: {open > 0.5 ? 'WIDE OPEN' : 'TIGHT'}</text>
      </g>
      {/* readouts */}
      <g transform="translate(1160 330)">
        <rect x={0} y={0} width={620} height={176} rx={22} fill="#08182C" stroke={RD} strokeWidth={5} />
        <text x={36} y={52} fontFamily={FONT.ui} fontSize={26} fontWeight={700} fill={DIM}>CORE TEMPERATURE</text>
        <text x={36} y={132} fontFamily={FONT.title} fontWeight={800} fontSize={82} fill={RD}>{core.toFixed(1)}°F ↓</text>
        <rect x={0} y={206} width={620} height={176} rx={22} fill="#08182C" stroke={AM} strokeWidth={5} />
        <text x={36} y={258} fontFamily={FONT.ui} fontSize={26} fontWeight={700} fill={DIM}>SKIN AT HANDS &amp; FEET</text>
        <text x={36} y={338} fontFamily={FONT.title} fontWeight={800} fontSize={82} fill={AM}>{skin.toFixed(0)}°F ↑</text>
        <rect x={0} y={412} width={620} height={150} rx={22} fill="#140E24" stroke={AM} strokeWidth={6} opacity={0.5 + 0.5 * (falseHeat ? confused : 1)} />
        <text x={36} y={464} fontFamily={FONT.ui} fontSize={26} fontWeight={700} fill={AM}>BRAIN&apos;S CONCLUSION</text>
        <text x={36} y={528} fontFamily={FONT.title} fontWeight={800} fontSize={50} fill="#FFE0A8">{falseHeat ? '"I\'M OVERHEATING."' : 'SIGNAL MISREAD'}</text>
      </g>
      <Fixed cam={cam}>
        <Scrim cam={cam} y={992} />
        <Tag text={falseHeat ? 'LOW OXYGEN MAKES NERVES MISFIRE · SKIN VESSELS OPEN · YOU FEEL BURNING HOT WHILE YOUR CORE DROPS' : 'WARM BLOOD LEAVES THE CORE TO WARM THE SKIN — WHICH IS EXACTLY THE WRONG MOVE'} x={140} y={1030} color={INK} size={30} w={false} />
      </Fixed>
      {falseHeat ? <FalseHeatOverlay t={t} o={confused} /> : null}
    </g>
  );
};

const FalseHeatOverlay: React.FC<{ t: number; o: number }> = ({ t, o }) => (
  <g opacity={o}>
    {/* heat shimmer over the body + the urge to strip layers */}
    {[0, 1, 2].map((i) => (
      <path key={i} d={`M ${640 + i * 100} 900 q 20 ${-40 - Math.sin(t * 0.2 + i) * 20} 0 -70 q -20 -30 0 -60`} stroke="#FFB15A" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.5} />
    ))}
    <g transform="translate(280 850)">
      <rect x={-135} y={-72} width={270} height={144} rx={24} fill="#2A1A12" stroke={AM} strokeWidth={6} />
      <text x={0} y={-12} textAnchor="middle" fontFamily={FONT.ui} fontSize={24} fontWeight={800} fill={AM}>URGE TO UNZIP</text>
      <text x={0} y={30} textAnchor="middle" fontFamily={FONT.ui} fontSize={21} fontWeight={800} fill={AM}>&amp; STRIP CLOTHES OFF</text>
    </g>
  </g>
);

// ---------------------------------------------------------------------------------------------------------------
// adrenaline: the emergency surge — one wave of strength from brain to muscles
// ---------------------------------------------------------------------------------------------------------------
const Adrenaline: React.FC<{ cam?: Cam; t: number; len: number }> = ({ t, len, cam }) => {
  const prog = clamp(t / Math.max(1, len));
  const surge = easeOut(clamp(prog * 1.5));
  const pulse = mod(t * 0.22, 1);
  const bolt = 1 - Math.abs(mod(prog * 2.4, 1) - 0.5) * 2;
  return (
    <g transform={camT(cam)}>
      <SciBg t={t} tint="#2A1C2E" />
      <Fixed cam={cam}>
        <Tag text="EMERGENCY RESPONSE" x={140} y={150} color={AM} size={34} />
        <text x={140} y={214} fontFamily={FONT.title} fontWeight={800} fontSize={64} fill={INK}>ONE MASSIVE RUSH OF ADRENALINE</text>
      </Fixed>
      {/* brain at left as alarm */}
      <g transform="translate(330 580)">
        <circle r={250} fill="#20122A" opacity={0.6} />
        <path d="M -150 20 Q -190 -80 -100 -120 Q -80 -200 10 -180 Q 110 -200 140 -110 Q 200 -60 160 20 Q 150 90 80 96 Q 60 140 0 130 Q -60 140 -80 96 Q -140 92 -150 20 Z" fill="#E7A9A0" stroke="#4A1E26" strokeWidth={10} />
        {[[-70, -60], [-10, -110], [70, -70], [-40, 0], [50, 6], [-10, 60], [100, 40]].map(([x, y], i) => <path key={i} d={`M ${x} ${y} q 16 -22 34 0 q -18 22 -34 0`} stroke="#8A3A44" strokeWidth={7} fill="none" />)}
        <ellipse cx={0} cy={10} rx={150 + surge * 40} ry={120 + surge * 40} fill="#FFD24A" opacity={0.12 + 0.2 * surge * bolt} filter="url(#sbBlur24)" />
        <text x={0} y={318} textAnchor="middle" fontFamily={FONT.ui} fontSize={28} fontWeight={700} fill={AM}>ALARM: &quot;GET BACK TO YOUR KID&quot;</text>
      </g>
      {/* signal down the spinal cord to adrenal glands & muscles */}
      <path d="M 560 560 Q 760 500 900 560" stroke="#FFD98C" strokeWidth={12} fill="none" strokeDasharray="26 26" strokeDashoffset={-t * 9} opacity={0.5 + 0.5 * surge} />
      <path d="M 900 560 Q 1040 620 1180 560" stroke="#FFD98C" strokeWidth={12} fill="none" strokeDasharray="26 26" strokeDashoffset={-t * 9} opacity={0.4 + 0.6 * surge} />
      {/* adrenal glands on kidneys */}
      <g transform="translate(900 640)">
        <path d="M -80 0 Q -100 -70 -30 -70 Q 30 -70 40 0 Q 30 70 -30 70 Q -100 70 -80 0 Z" fill="#8A4A52" stroke="#3A1820" strokeWidth={8} />
        <path d="M 30 -80 Q 86 -88 92 -44 Q 96 -4 56 4 Q 26 -8 30 -80 Z" fill="#FFB15A" stroke="#5A2E12" strokeWidth={8} />
        <text x={0} y={124} textAnchor="middle" fontFamily={FONT.ui} fontSize={24} fontWeight={700} fill={AM}>ADRENAL GLANDS</text>
        {/* hormone particles */}
        {Array.from({ length: 12 }).map((_, i) => {
          const ph = mod(prog * 1.6 + i / 12, 1);
          const x = 100 + ph * 520, y = -70 + Math.sin(i * 2.1) * 90 - ph * 40;
          return <circle key={i} cx={x} cy={y} r={10 + 8 * (1 - ph)} fill="#FFD24A" opacity={(1 - ph) * surge} />;
        })}
      </g>
      {/* body's response panel at right */}
      <g transform="translate(1420 350)">
        <rect x={0} y={0} width={420} height={560} rx={26} fill="#08182C" stroke={AM} strokeWidth={6} />
        <text x={40} y={56} fontFamily={FONT.ui} fontSize={26} fontWeight={700} fill={DIM}>MUSCLE POWER</text>
        <rect x={40} y={76} width={340} height={40} rx={12} fill="#1A1228" />
        <rect x={40} y={76} width={Math.max(10, 340 * easeOut(clamp(prog * 1.8)))} height={40} rx={12} fill={AM} />
        <text x={40} y={170} fontFamily={FONT.ui} fontSize={26} fontWeight={700} fill={DIM}>HEART RATE</text>
        <path d={`M 40 220 L 90 220 L 110 ${220 - pulse * 54} L 134 250 L 160 220 L 380 220`} stroke={RD} strokeWidth={8} fill="none" strokeLinejoin="round" strokeDasharray="520" strokeDashoffset={520 * (1 - surge)} />
        <text x={40} y={306} fontFamily={FONT.ui} fontSize={26} fontWeight={700} fill={DIM}>AIRWAYS</text>
        <rect x={40} y={326} width={Math.max(10, 340 * surge)} height={26} rx={12} fill={CY} />
        <text x={40} y={416} fontFamily={FONT.ui} fontSize={26} fontWeight={700} fill={DIM}>BLOOD TO MUSCLES</text>
        <rect x={40} y={436} width={Math.max(10, 340 * surge)} height={26} rx={12} fill={GR} />
        <text x={40} y={528} fontFamily={FONT.title} fontWeight={800} fontSize={42} fill={AM}>OVERRIDE: ON</text>
      </g>
      {/* bolt across the bottom */}
      <g opacity={0.5 + 0.5 * surge}>
        <path d={`M 600 ${860} l 80 -70 l -30 90 l 110 -50 l -60 110 l 130 -40`} stroke="#FFE27A" strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.4 + 0.6 * bolt} />
        <Fixed cam={cam}>
          <Scrim cam={cam} y={990} />
          <Tag text="ADRENALINE: HEART POUNDS · AIRWAYS OPEN · BLOOD SHIFTS TO MUSCLES · PAIN AND EXHAUSTION FADE" x={140} y={1020} color={INK} size={30} w={false} />
        </Fixed>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// bodyOffline: the systems status board just before the rescue — then the override
// ---------------------------------------------------------------------------------------------------------------
const BodyOffline: React.FC<{ cam?: Cam; t: number; len: number }> = ({ t, len, cam }) => {
  const prog = clamp(t / Math.max(1, len));
  const rows: [string, string, number, string][] = [
    ['CORE TEMPERATURE', '88.9°F', 0.16, RD],
    ['SHIVERING', 'STOPPED', 0.0, RD],
    ['MUSCLES', 'LOCKED', 0.08, AM],
    ['PHYSICAL ENERGY', '0%', 0.0, RD],
    ['OXYGEN IN BRAIN', 'LOW', 0.2, AM],
    ['TIME LEFT', '< 30 SEC', clamp(1 - prog * 1.1), RD],
  ];
  return (
    <g transform={camT(cam)}>
      <SciBg t={t} tint="#241626" />
      <Fixed cam={cam}>
        <Tag text="BODY STATUS" x={140} y={150} color={RD} size={34} />
        <text x={140} y={214} fontFamily={FONT.title} fontWeight={800} fontSize={64} fill={INK}>ON PAPER, THE BODY IS DONE</text>
      </Fixed>
      <g transform="translate(220 262)">
        {rows.map(([k, v, val, c], i) => {
          const on = clamp((prog * rows.length * 1.2) - i);
          return (
            <g key={k} transform={`translate(0 ${i * 96})`} opacity={0.35 + 0.65 * on}>
              <rect x={0} y={0} width={1480} height={86} rx={18} fill="#08182C" stroke="#3E4E7A" strokeWidth={4} />
              <text x={34} y={54} fontFamily={FONT.ui} fontSize={30} fontWeight={700} fill={INK}>{k}</text>
              <text x={1010} y={56} textAnchor="end" fontFamily={FONT.ui} fontSize={34} fontWeight={800} fill={c}>{v}</text>
              <rect x={1050} y={24} width={390} height={38} rx={12} fill="#101A30" stroke="#3E4E7A" strokeWidth={3} />
              <rect x={1056} y={30} width={Math.max(8, 378 * val)} height={26} rx={8} fill={c} />
            </g>
          );
        })}
      </g>
      {/* alarm line */}
      <Fixed cam={cam}>
        <Scrim cam={cam} y={862} />
        <g transform={`translate(960 ${930 + Math.sin(t * 0.3) * 4})`} opacity={0.65 + 0.35 * Math.sin(t * 0.3)}>
          <rect x={-540} y={-38} width={1080} height={76} rx={38} fill="#3A1218" stroke={RD} strokeWidth={5} />
          <text x={0} y={10} textAnchor="middle" fontFamily={FONT.ui} fontSize={30} fontWeight={800} fill="#FFC9C0">RESCUE TEAM ABOVE · ABOUT TO WALK AWAY WEST</text>
        </g>
      </Fixed>
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// export
// ---------------------------------------------------------------------------------------------------------------
export const ScienceScene: React.FC<{ t: number; len: number; p: P }> = ({ t, len, p }) => {
  const mode: string = p.mode ?? 'blackice';
  const cam: Cam = { z: p.z ?? 1, cx: p.cx ?? 960, cy: p.cy ?? 540 };
  return (
    <g>
      {mode === 'blackice' ? <BlackIce t={t} len={len} cam={cam} /> : null}
      {mode === 'crystals' ? <Crystals t={t} len={len} cam={cam} /> : null}
      {mode === 'snowpack' || mode === 'soundwaves' ? <SnowSound t={t} len={len} sound={mode === 'soundwaves'} cam={cam} /> : null}
      {mode === 'water25' ? <Water25 t={t} len={len} cam={cam} /> : null}
      {mode === 'warmth' ? <Warmth t={t} len={len} cam={cam} /> : null}
      {mode === 'vessels' ? <Vessels t={t} len={len} cam={cam} /> : null}
      {mode === 'falseHeat' ? <Vessels t={t} len={len} falseHeat cam={cam} /> : null}
      {mode === 'adrenaline' ? <Adrenaline t={t} len={len} cam={cam} /> : null}
      {mode === 'bodyOffline' ? <BodyOffline t={t} len={len} cam={cam} /> : null}
    </g>
  );
};
