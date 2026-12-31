import React from 'react';
import { clamp, lerp, kf, easeOut, easeInOut, easeIn, camT, rnd, FONT, Hero, basePose, poseAt, type Pose } from '../../engine';
import { COL, DAD, RESCUER, Dog, Pine, PineRow, Snowfall, mod } from './art';

type P = Record<string, any>;

// =================================================================================================================
// Up on the hill: search-and-rescue in the snow above the ditch, the dog, the radio, the mirror flash, the hole.
// =================================================================================================================

const Chip2: React.FC<{ x: number; y: number; text: string; color?: string; o?: number; size?: number; w?: number }> = ({ x, y, text, color = '#FFB15A', o = 1, size = 30 }) => {
  const w = text.length * size * 0.6 + 56;
  return (
    <g opacity={o}>
      <rect x={x - w / 2} y={y - 38} width={w} height={64} rx={16} fill="#07101F" opacity={0.82} stroke={color} strokeWidth={4} />
      <text x={x} y={y + 6} textAnchor="middle" fontFamily={FONT.ui} fontSize={size} fontWeight={700} fill={color}>{text}</text>
    </g>
  );
};

const RB = '#D86625';
const RB2 = '#AE4E1B';

// worker rig: orange parka, yellow reflective band, dark trousers, beanie
const Worker: React.FC<{ x: number; y: number; s?: number; pose?: Partial<Pose>; rim?: string; look?: any; cap?: string }> = ({ x, y, s = 1.2, pose = {}, rim = 'rimR', look, cap = '#E8C34A' }) => {
  const p: Pose = {
    ...basePose, x, y, scale: s, yaw: 0.35, facing: 1, tilt: 0, headTilt: 0, look: 0.4, expr: 'neutral',
    armL: { a: 20, b: 24 }, armR: { a: 24, b: 26 }, legL: { a: 12, b: -6 }, legR: { a: -10, b: -6 }, ...pose,
  } as Pose;
  return (
    <g>
      <Hero look={look ?? RESCUER} pose={p} rimId={rim} shadow={0} />
      {/* yellow reflective band + beanie cap over the hood */}
      <g transform={`translate(${p.x} ${p.y}) scale(${s}) rotate(${p.tilt ?? 0})`}>
        <path d="M -38 -150 Q 0 -160 38 -150" stroke={cap} strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.9} />
      </g>
    </g>
  );
};

const Hill: React.FC<{ t: number; kind?: 'morning' | 'afternoon' | 'grey'; flash?: number; z?: number; cx?: number; cy?: number; lowSun?: boolean }> = ({ t, kind = 'morning', flash = 0, z = 1, cx = 960, cy = 540, lowSun = false }) => {
  const sky1 = kind === 'afternoon' ? '#4F86C6' : kind === 'grey' ? '#93A4BA' : '#6FA3D8';
  const sky2 = kind === 'afternoon' ? '#BFDDF7' : kind === 'grey' ? '#D4DEEA' : '#D8ECFB';
  return (
    <g transform={camT(cx, cy, z)}>
      <defs>
        <linearGradient id="rsSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={sky1} /><stop offset="100%" stopColor={sky2} /></linearGradient>
      </defs>
      <rect x={-400} y={-400} width={2720} height={1400} fill="url(#rsSky)" />
      {/* sun */}
      <circle cx={1520} cy={lowSun ? 300 : 200} r={300} fill="#FFF0C4" opacity={kind === 'afternoon' ? 0.5 : 0.32} filter="url(#sbBlur24)" />
      <circle cx={1520} cy={lowSun ? 300 : 200} r={kind === 'afternoon' ? 70 : 58} fill="#FFF8E0" />
      {kind === 'afternoon' ? <g>{[0, 1, 2].map((i) => <path key={i} d={`M 1400 ${120 + i * 60} L 700 ${900 + i * 120} L ${820} ${940 + i * 120} Z`} fill="#FFE1A6" opacity={0.12 - i * 0.02} />)}</g> : null}
      {/* clouds */}
      {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={mod(240 + i * 480 + t * 0.25, 2400) - 240} cy={110 + (i % 2) * 54} rx={190} ry={44} fill="#FFFFFF" opacity={0.55} />)}
      {/* far mountains */}
      <path d="M -300 500 L 120 300 L 360 420 L 640 250 L 900 430 L 1180 300 L 1460 460 L 1760 330 L 2200 500 L 2200 760 L -300 760 Z" fill="#7D9DC2" opacity={0.7} />
      <path d="M 500 380 L 640 250 L 760 350 L 700 380 L 650 330 L 590 400 Z" fill="#EAF4FF" opacity={0.8} />
      <path d="M -300 560 Q 300 470 900 540 Q 1500 460 2200 540 L 2200 800 L -300 800 Z" fill="#5F84A8" />
      <PineRow y={560} from={-100} to={2100} n={16} s={1.15} seed={41} snow={0.8} dark lit="#3E6E7C" />
      {/* road across the ridge */}
      <path d="M -300 640 Q 500 575 1100 610 Q 1600 580 2200 640 L 2200 716 Q 1600 656 1100 690 Q 500 660 -300 724 Z" fill="#3A4860" />
      <path d="M -300 640 Q 500 575 1100 610 Q 1600 580 2200 640" stroke="#EFF7FF" strokeWidth={16} fill="none" />
      <path d="M -300 726 Q 500 660 1100 692 Q 1600 656 2200 718" stroke="#DCEBF8" strokeWidth={22} fill="none" />
      <path d="M -300 686 Q 500 621 1100 654 Q 1600 622 2200 684" stroke="#E4B85C" strokeWidth={8} fill="none" strokeDasharray="48 56" opacity={kind === 'grey' ? 0.3 : 0.75} />
      {/* snowfield below the road with the ditch line */}
      <path d="M -300 724 Q 400 680 1000 716 Q 1500 690 2200 736 L 2200 1500 L -300 1500 Z" fill="#E9F3FD" />
      <path d="M -300 800 Q 420 740 860 790 Q 1320 730 2200 812 L 2200 1500 L -300 1500 Z" fill="#D5E6F6" />
      <path d="M 620 900 Q 980 850 1380 890" stroke="#B8D0E8" strokeWidth={10} fill="none" opacity={0.6} />
      <path d="M 1080 740 Q 1240 780 1420 760 Q 1600 790 1760 860" stroke="#B8D0E8" strokeWidth={12} fill="none" strokeDasharray="18 26" opacity={0.55} />
      {/* broken guardrail: gap where the SUV went through */}
      <g>
        {/* posts */}
        {[540, 700, 860].map((x) => <g key={x}><rect x={x} y={624} width={22} height={92} rx={4} fill="#7E97B0" stroke="#1B2434" strokeWidth={5} /><rect x={x - 8} y={618} width={38} height={16} rx={6} fill="#9DB4CC" /></g>)}
        {[1140, 1300, 1460].map((x) => <g key={x}><rect x={x} y={590 - (x > 1100 ? (x - 1100) * 0.04 : 0)} width={22} height={86} rx={4} fill="#7E97B0" stroke="#1B2434" strokeWidth={5} /></g>)}
        {/* rail runs */}
        <path d="M 540 668 L 890 660 Q 960 720 1010 760" stroke="#AEc4DA" strokeWidth={26} fill="none" strokeLinecap="round" />
        <path d="M 540 668 L 890 660 Q 960 720 1010 760" stroke="#E3EEF9" strokeWidth={8} fill="none" strokeLinecap="round" />
        <path d="M 1010 760 Q 1030 690 1120 640 L 1480 618" stroke="#A9BFD6" strokeWidth={26} fill="none" strokeLinecap="round" />
        <path d="M 1010 760 Q 1030 690 1120 640 L 1480 618" stroke="#E3EEF9" strokeWidth={8} fill="none" strokeLinecap="round" />
        <path d="M 940 636 L 1004 742" stroke="#8AA2BB" strokeWidth={24} strokeLinecap="round" />
        <ellipse cx={1000} cy={770} rx={170} ry={50} fill="#31435F" opacity={0.4} />
      </g>
      {/* pines framing */}
      <Pine x={120} y={880} s={2.5} snow={0.9} seed={43} lit="#3E6E7C" />
      <Pine x={1840} y={920} s={2.9} snow={0.92} seed={45} lit="#3E6E7C" />
      <Pine x={1640} y={860} s={1.9} snow={0.9} seed={47} lit="#3E6E7C" />
      {/* snow sparkle */}
      {Array.from({ length: 30 }).map((_, i) => <circle key={i} cx={rnd(811, i) * 1920} cy={740 + rnd(813, i) * 300} r={2 + rnd(815, i) * 2} fill="#FFFFFF" opacity={0.25 + 0.5 * Math.abs(Math.sin(t * 0.06 + i))} />)}
      <Snowfall t={t} n={kind === 'grey' ? 60 : 22} wind={0.5} seed={53} o={kind === 'grey' ? 0.8 : 0.55} />
      {/* mirror flash bleeding over the trees */}
      {flash > 0 ? <g opacity={flash}><circle cx={1260} cy={720} r={220} fill="#FFF6D0" opacity={0.75} filter="url(#sbBlur24)" /><circle cx={1260} cy={720} r={90} fill="#FFFFFF" /></g> : null}
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// hole POV: looking up from the snow pocket as the shovel team breaks through
// ---------------------------------------------------------------------------------------------------------------
const HolePOV: React.FC<{ t: number; len: number; p: P }> = ({ t, len, p }) => {
  const prog = clamp(t / Math.max(1, len));
  const open = p.open !== undefined ? clamp(p.open) : kf(prog, [[0, 0.06], [0.45, 0.5], [0.8, 1], [1, 1]]);
  const hands = p.hands !== undefined ? clamp(p.hands) : clamp((prog - 0.5) / 0.4);
  const grab = p.grab !== undefined ? clamp(p.grab) : clamp((prog - 0.78) / 0.22);
  const shake = p.shake ? Math.sin(t * 2.7) * p.shake : 0;
  const rx = 130 + open * 560, ry = 80 + open * 330;
  const cx = 960, cy = 300 + open * 40;
  const sky = p.sky ?? 'noon';
  const wob = Math.sin(t * 0.14) * 10;
  const arm = hands * (1 - grab * 0.25);
  const dig = Math.sin(t * 0.75) * 22 * (1 - open * 0.8);
  const rimPts = (r: number, n = 20, seed = 5) => Array.from({ length: n }).map((_, i) => {
    const a = (i / n) * Math.PI * 2;
    const j = 0.9 + rnd(seed, i) * 0.2;
    return `${(cx + Math.cos(a) * rx * r * j).toFixed(1)},${(cy + Math.sin(a) * ry * r * j + (Math.sin(a) > 0.7 ? 14 : 0)).toFixed(1)}`;
  }).join(' ');
  const rim = rimPts(1.06, 22, 7), rim2 = rimPts(1.22, 24, 11), rim3 = rimPts(1.42, 26, 15);
  const glove = (side: -1 | 1) => {
    // arm reaches from the top rim down toward the centre-bottom
    const topX = cx + side * (rx * 0.52 + 60), topY = cy - ry * 0.72 - 40;
    const reach = hands * 470 * (0.35 + 0.65 * arm) + grab * 40;
    const hx = cx + side * lerp(150, 44, clamp(hands * 1.1)) - side * grab * 20;
    const hy = Math.min(980, cy + 120 + reach * 0.86) + Math.sin(t * 0.22 + side) * 8 * hands;
    const elbowX = topX + side * 70, elbowY = topY + reach * 0.42;
    return (
      <g>
        <path d={`M ${topX} ${topY} Q ${elbowX} ${elbowY} ${hx} ${hy - 60}`} stroke={RB} strokeWidth={118} fill="none" strokeLinecap="round" />
        <path d={`M ${topX} ${topY} Q ${elbowX} ${elbowY} ${hx} ${hy - 60}`} stroke={RB2} strokeWidth={34} fill="none" strokeLinecap="round" opacity={0.5} />
        {/* reflective cuff */}
        <circle cx={hx + side * 6} cy={hy - 58} r={58} fill="#C9C2A8" opacity={0.28} />
        {/* glove */}
        <g transform={`translate(${hx} ${hy}) rotate(${side * 18 + grab * 28})`}>
          <rect x={-58} y={-78} width={116} height={70} rx={24} fill="#F3CE3E" stroke="#2A2212" strokeWidth={8} />
          <rect x={-50} y={-86} width={100} height={24} rx={10} fill="#2A3142" />
          {/* palm */}
          <path d="M -62 -22 Q -72 52 0 70 Q 72 52 62 -22 Z" fill="#2B3140" stroke="#0D111A" strokeWidth={8} />
          {/* fingers spread, reaching */}
          {[-2, -1, 0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${i * 25} ${40 + (i === 0 || i === 2 ? -4 : 6)}) rotate(${i * 8 + (grab > 0.5 ? -side * 20 : 0)})`}>
              <rect x={-12} y={0} width={24} height={58 + (i === 0 || i === -1 ? 10 : 0)} rx={12} fill="#343C4E" stroke="#0D111A" strokeWidth={7} />
              <rect x={-7} y={8} width={14} height={30} rx={6} fill="#4A5468" opacity={0.7} />
            </g>
          ))}
          {/* thumb */}
          <g transform={`translate(${-side * 54} 6) rotate(${side * -42})`}>
            <rect x={-14} y={0} width={28} height={62} rx={14} fill="#343C4E" stroke="#0D111A" strokeWidth={7} />
          </g>
          {/* glove grip lines */}
          <path d="M -40 8 Q 0 -6 40 8" stroke="#161C28" strokeWidth={6} fill="none" opacity={0.6} />
        </g>
      </g>
    );
  };
  return (
    <g transform={`translate(${shake} ${-shake * 0.6})`}>
      <defs>
        <linearGradient id="hpSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={sky === 'grey' ? '#A9B8CD' : '#3D8BD8'} /><stop offset="70%" stopColor={sky === 'grey' ? '#D8E2EE' : '#9FD2F8'} /><stop offset="100%" stopColor="#E6F4FF" /></linearGradient>
        <radialGradient id="hpDark" cx="50%" cy="50%" r="70%"><stop offset="0%" stopColor="#0E1B30" /><stop offset="100%" stopColor="#03070F" /></radialGradient>
      </defs>
      {/* pocket walls */}
      <rect x={-100} y={-100} width={2120} height={1280} fill="url(#hpDark)" />
      {Array.from({ length: 34 }).map((_, i) => <circle key={i} cx={rnd(951, i) * 1920} cy={rnd(953, i) * 1080} r={2 + rnd(955, i) * 4} fill="#8FA9C8" opacity={0.1 + 0.15 * rnd(957, i)} />)}
      {/* ragged snow wall layers around the opening */}
      <polygon points={rim3} fill="#22395A" opacity={0.85} />
      <polygon points={rim2} fill="#33517A" opacity={0.95} />
      <polygon points={rim} fill="#5E86B4" />
      {/* bright sky hole */}
      <clipPath id="hpClip"><polygon points={rimPts(0.94, 22, 7)} /></clipPath>
      <g clipPath="url(#hpClip)">
        <rect x={cx - rx - 40} y={cy - ry - 40} width={rx * 2 + 80} height={ry * 2 + 140} fill="url(#hpSky)" />
        {open > 0.3 ? (
          <g>
            <circle cx={cx + rx * 0.34} cy={cy - ry * 0.34} r={Math.min(140, rx * 0.28)} fill="#FFF4CC" opacity={0.65} filter="url(#sbBlur14)" />
            <circle cx={cx + rx * 0.34} cy={cy - ry * 0.34} r={Math.min(46, rx * 0.1)} fill="#FFFBEA" />
            {/* pine tips at the rim */}
            {[-0.62, -0.38, 0.6].map((k, i) => (
              <g key={i} transform={`translate(${cx + k * rx} ${cy + ry * 0.62}) scale(${0.5 + open * 0.4})`}>
                <Pine x={0} y={0} s={0.7} snow={0.15} seed={31 + i} lit="#1C4A44" dark />
              </g>
            ))}
          </g>
        ) : null}
        {/* shovels breaking through */}
        {open < 0.92 && open > 0.1 ? (
          <g opacity={clamp(1 - (open - 0.55) / 0.37)}>
            <g transform={`translate(${cx - rx * 0.4 + dig} ${cy - ry * 0.36 - 40}) rotate(${-32 + dig * 0.6})`}>
              <rect x={-16} y={-260} width={32} height={270} rx={12} fill="#7A5A3E" stroke="#2A1B10" strokeWidth={7} />
              <path d="M -86 0 Q -96 90 -10 150 Q 8 160 22 146 Q 74 96 84 0 Z" fill="#B7C9DC" stroke="#2A3444" strokeWidth={8} />
              <path d="M -58 16 Q -54 76 -6 110" stroke="#EAF4FF" strokeWidth={8} fill="none" opacity={0.7} />
            </g>
            <g transform={`translate(${cx + rx * 0.42 - dig} ${cy - ry * 0.3 - 30}) rotate(${30 - dig * 0.5})`}>
              <rect x={-16} y={-260} width={32} height={270} rx={12} fill="#7A5A3E" stroke="#2A1B10" strokeWidth={7} />
              <path d="M -80 0 Q -90 86 -8 144 Q 8 154 20 140 Q 70 90 78 0 Z" fill="#A9BCD0" stroke="#2A3444" strokeWidth={8} />
            </g>
          </g>
        ) : null}
      </g>
      {/* snow lip rim highlight */}
      <polygon points={rim} fill="none" stroke="#EAF4FF" strokeWidth={10} opacity={0.55} />
      {/* snow chunks tumbling in */}
      {open > 0.05 && hands < 0.9 ? Array.from({ length: 14 }).map((_, i) => {
        const ph = mod(t * (0.03 + rnd(961, i) * 0.025) + rnd(963, i), 1);
        const x = cx + (rnd(965, i) - 0.5) * rx * 1.4;
        const y = cy - ry * 0.2 + ph * 620;
        return <circle key={i} cx={x} cy={y} r={6 + rnd(967, i) * 10} fill="#E9F4FF" opacity={(1 - ph) * 0.85} />;
      }) : null}
      {/* workers peeking over the rim */}
      {open > 0.55 ? (
        <g opacity={clamp((open - 0.55) / 0.25)}>
          {[-1, 1].map((side) => {
            const wx = cx + side * (rx * 0.56), wy = cy - ry * 0.62 + (side > 0 ? 16 : 0);
            return (
              <g key={side} transform={`translate(${wx} ${wy}) rotate(${side * -10})`}>
                <path d={`M -150 150 Q 0 40 150 150 L 160 300 L -160 300 Z`} fill={RB} stroke="#3A1D0C" strokeWidth={9} />
                <path d="M -132 190 Q 0 118 132 190" stroke="#FFE27A" strokeWidth={16} fill="none" opacity={0.9} />
                <circle cx={0} cy={30} r={82} fill="#C99169" stroke="#2A1A12" strokeWidth={9} />
                {/* beanie */}
                <path d="M -88 12 Q -80 -90 0 -92 Q 80 -90 88 12 Q 0 -18 -88 12 Z" fill={side < 0 ? '#E8C34A' : '#3B5C8A'} stroke="#2A1A12" strokeWidth={9} />
                {/* eyes + brows */}
                <ellipse cx={-30} cy={30} rx={10} ry={13} fill="#1B1210" /><ellipse cx={30} cy={30} rx={10} ry={13} fill="#1B1210" />
                <path d={`M -48 8 Q -30 -6 -12 8 M 12 8 Q 30 -6 48 8`} stroke="#2A1A12" strokeWidth={8} fill="none" strokeLinecap="round" />
                {/* open mouth shouting */}
                <ellipse cx={0} cy={70} rx={24} ry={17 + Math.sin(t * 0.3) * 3} fill="#5A1F1F" stroke="#2A1A12" strokeWidth={6} />
                {/* cold breath */}
                <ellipse cx={side * 46} cy={84} rx={40} ry={20} fill="#E6F2FF" opacity={0.35} filter="url(#sbBlur8)" />
              </g>
            );
          })}
        </g>
      ) : null}
      {/* two gloved hands reaching down */}
      {hands > 0.02 ? <g>{glove(-1)}{glove(1)}</g> : null}
      {/* Dad's own hands rising to meet them at the grab */}
      {grab > 0.05 ? (
        <g opacity={clamp(grab * 1.6)}>
          {[-1, 1].map((side) => (
            <g key={side} transform={`translate(${cx + side * 86} ${lerp(1010, 770, easeOut(grab))}) rotate(${side * -14})`}>
              <path d={`M 0 320 L 0 40`} stroke="#365C4E" strokeWidth={96} strokeLinecap="round" />
              <path d={`M 0 320 L 0 40`} stroke="#27463C" strokeWidth={28} strokeLinecap="round" opacity={0.5} transform={`translate(${side * 22} 0)`} />
              <ellipse cx={0} cy={0} rx={54} ry={64} fill="#DBA073" stroke="#2A1A12" strokeWidth={8} />
              {[-28, -8, 12, 30].map((dx, i) => <rect key={i} x={dx - 10} y={-96} width={22} height={56} rx={11} fill="#E2A77C" stroke="#2A1A12" strokeWidth={6} />)}
            </g>
          ))}
        </g>
      ) : null}
      {/* cold light wash */}
      <ellipse cx={cx} cy={cy} rx={rx * 1.25} ry={ry * 1.2} fill="#BFE2FF" opacity={0.12 * open} filter="url(#sbBlur24)" />
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// RescueScene
// ---------------------------------------------------------------------------------------------------------------
export const RescueScene: React.FC<{ t: number; len: number; p: P }> = ({ t, len, p }) => {
  const mode: string = p.mode ?? 'search';
  const kind: 'morning' | 'afternoon' | 'grey' = p.kind ?? 'morning';
  const prog = clamp(t / Math.max(1, len));
  const z = p.z ?? 1, cx = p.cx ?? 960, cy = p.cy ?? 540;
  const say: string | undefined = p.say;

  if (mode === 'hole') return <HolePOV t={t} len={len} p={p} />;

  // ------------------------------------------------------------------ search wide
  if (mode === 'search') {
    const walk = p.walk ?? easeInOut(clamp(prog * 1.15));
    const baseX = lerp(280, 560, walk);
    const sniffing = p.dogMood === 'sniff';
    const dogX = baseX + 520 + Math.sin(t * 0.22) * 14, dogY = 846;
    const step = Math.sin(t * 0.5);
    const w1: Partial<Pose> = { x: baseX, y: 850, scale: 1.22, yaw: 0.2, look: 0.5, expr: 'neutral', tilt: 3, armL: { a: 30 + step * 18, b: 20 }, armR: { a: 46 - step * 12, b: 30 }, legL: { a: 20 + step * 16, b: -12 }, legR: { a: -16 - step * 16, b: -8 } };
    const w2: Partial<Pose> = { x: baseX + 250, y: 880, scale: 1.1, yaw: 0.25, look: 0.55, expr: 'neutral', tilt: 2, armL: { a: 24 - step * 16, b: 22 }, armR: { a: 52 + step * 10, b: 26 }, legL: { a: -14 - step * 14, b: -8 }, legR: { a: 20 + step * 14, b: -12 } };
    return (
      <g>
        <Hill t={t} kind={kind} z={z} cx={cx} cy={cy} flash={p.flash ?? 0} lowSun={kind === 'afternoon'} />
        <g>
          <Worker x={w1.x!} y={w1.y!} s={w1.scale} pose={w1} rim="rimR" />
          <Worker x={w2.x!} y={w2.y!} s={w2.scale} pose={w2} rim="rimR" look={p.look2} cap="#3B5C8A" />
          {/* dog on a lead */}
          <path d={`M ${baseX + 108} ${840} Q ${dogX - 120} ${870 - Math.abs(Math.sin(t * 0.3)) * 16} ${dogX - 86} ${dogY - 70}`} stroke="#C4553B" strokeWidth={8} fill="none" opacity={0.9} />
          <Dog x={dogX} y={dogY} s={1.55} flip={false} t={t} mood={sniffing ? 'sniff' : p.dogMood ?? 'walk'} alert={0.8} />
          {sniffing ? <g>{[0, 1, 2].map((i) => <circle key={i} cx={dogX + 90 + i * 12} cy={dogY - 62 - i * 8} r={9 + i * 4} fill="none" stroke="#BFE4FF" strokeWidth={4} opacity={0.5 - i * 0.1} />)}</g> : null}
          {/* footprints trailing */}
          {Array.from({ length: 9 }).map((_, i) => <ellipse key={i} cx={lerp(160, baseX - 60, i / 8)} cy={888 + (i % 2) * 14 + rnd(71, i) * 16} rx={18} ry={8} fill="#A9C6E4" opacity={0.6} />)}
        </g>
        {/* cold mist bottom */}
        <ellipse cx={960} cy={1080} rx={1100} ry={180} fill="#DCEBF9" opacity={0.35} filter="url(#sbBlur24)" />
        {say ? <Chip2 x={960} y={150} text={say} color="#FFE27A" size={34} /> : null}
      </g>
    );
  }

  // ------------------------------------------------------------------ beat: handler stops, flash in trees
  if (mode === 'flash') {
    const fl = p.flash !== undefined ? p.flash : (Math.sin(t * 0.55) > 0.35 ? 1 : 0.08);
    const turn = easeOut(clamp(prog * 1.6));
    const w1: Partial<Pose> = { x: 520, y: 890, scale: 1.75, yaw: lerp(0.7, -0.2, turn), look: lerp(0.1, 0.9, turn), expr: 'shock', tilt: lerp(4, -3, turn), headTilt: lerp(0, -6, turn), armL: { a: 28, b: 40 }, armR: { a: lerp(40, 96, turn), b: 26 }, legL: { a: 12, b: -6 }, legR: { a: -10, b: -6 } };
    return (
      <g>
        <Hill t={t} kind="afternoon" z={z} cx={cx} cy={cy} flash={p.flash ?? 0} lowSun />
        {/* dark trunks that the reflection hits */}
        <g>
          {[1180, 1330, 1500, 1660].map((x, i) => (
            <g key={i}>
              <rect x={x} y={300} width={62 - i * 6} height={640} fill="#1E2A3A" />
              <path d={`M ${x + 30} 480 l ${-70} -50 M ${x + 30} 560 l ${80} -44`} stroke="#1E2A3A" strokeWidth={22} strokeLinecap="round" />
            </g>
          ))}
          {/* the mirror flash: sharp star bursts flashing across the trunks */}
          {fl > 0.2 ? (
            <g opacity={clamp(fl)}>
              {[1250, 1400, 1570].map((x, i) => (
                <g key={i} transform={`translate(${x} ${640 + (i % 2) * 60})`}>
                  <path d="M 0 -150 L 16 -22 L 130 0 L 16 22 L 0 150 L -16 22 L -130 0 L -16 -22 Z" fill="#FFF7D6" opacity={0.95} transform={`scale(${0.7 + 0.3 * Math.sin(t * 1.3 + i)})`} />
                  <circle r={44} fill="#FFFFFF" opacity={0.75} filter="url(#sbBlur8)" />
                </g>
              ))}
              <ellipse cx={1400} cy={640} rx={480} ry={260} fill="#FFF3C8" opacity={0.28} filter="url(#sbBlur24)" />
            </g>
          ) : null}
        </g>
        <Worker x={w1.x!} y={w1.y!} s={w1.scale} pose={w1} rim="rimR" />
        {/* the dog beside him, looking down toward the rail */}
        <Dog x={820} y={924} s={1.5} t={t} mood={p.dogMood ?? 'bark'} alert={1} />
        {say ? <Chip2 x={960} y={160} text={say} color="#FFE27A" size={36} /> : null}
      </g>
    );
  }

  // ------------------------------------------------------------------ radio close-up
  if (mode === 'radio') {
    const talk = p.talk ?? 1;
    const mouth = 0.5 + 0.5 * Math.sin(t * 0.9);
    const turn = p.turn ?? 0;
    const w: Partial<Pose> = { x: 660, y: 1130, scale: 2.55, yaw: 0.42 + turn * 0.2, look: 0.35, expr: p.expr ?? 'worried', tilt: -2, headTilt: -4 + Math.sin(t * 0.12) * 2, armL: { a: 20, b: 40 }, armR: { a: 146, b: 108 + Math.sin(t * 0.2) * 4 }, legL: { a: 10, b: -4 }, legR: { a: -8, b: -4 } };
    return (
      <g>
        {/* blurred snowy forest behind */}
        <rect x={-100} y={-100} width={2120} height={1280} fill="#5F84A8" />
        <rect x={-100} y={-100} width={2120} height={620} fill="#9CC3E8" />
        <ellipse cx={1500} cy={220} rx={340} ry={240} fill="#FFF0C4" opacity={0.5} filter="url(#sbBlur24)" />
        <PineRow y={760} from={-100} to={2100} n={11} s={2.4} seed={61} snow={0.9} dark lit="#3E6E7C" />
        <path d="M -100 760 Q 700 700 2100 760 L 2100 1200 L -100 1200 Z" fill="#DDEBF8" />
        <Snowfall t={t} n={46} wind={0.6} seed={63} o={0.7} />
        <Worker x={w.x!} y={w.y!} s={w.scale} pose={w} rim="rimL" />
        {/* handheld radio in the glove */}
        <g transform={`translate(${lerp(650, 840, talk)} ${lerp(640, 540, talk)} + ${Math.sin(t * 0.2) * 4}) rotate(${-12 + talk * 8})`} opacity={clamp(talk * 2 + 0.3)}>
          <rect x={-46} y={-60} width={92} height={190} rx={16} fill="#1A2232" stroke="#05080F" strokeWidth={8} />
          <rect x={-30} y={-34} width={60} height={44} rx={6} fill="#2F4A5E" />
          {Array.from({ length: 5 }).map((_, i) => <line key={i} x1={-24} y1={-24 + i * 8} x2={24} y2={-24 + i * 8} stroke="#7D9DB4" strokeWidth={3} />)}
          <rect x={-10} y={-86} width={20} height={34} rx={6} fill="#0B1019" />
          <circle cx={0} cy={70} r={14} fill="#3E5B78" />
          <circle cx={32} cy={-46} r={6} fill={mod(t, 18) < 9 ? '#FF6B5A' : '#5A1A1A'} />
        </g>
        {/* radio waves / static */}
        {[0, 1, 2, 3].map((i) => { const ph = mod(t * 0.06 + i / 4, 1); return <path key={i} d={`M ${884 + ph * 70} ${548 - ph * 30} q 50 -40 0 -90`} stroke="#FFE27A" strokeWidth={8} fill="none" strokeLinecap="round" opacity={(1 - ph) * 0.8} />; })}
        {say ? (
          <g>
            <rect x={1040} y={330} width={760} height={330} rx={34} fill="#07101F" opacity={0.86} stroke="#FFB15A" strokeWidth={6} />
            <path d="M 1040 440 L 960 470 L 1040 510 Z" fill="#07101F" opacity={0.86} />
            {say.split('\n').map((ln, i) => <text key={i} x={1420} y={440 + i * 72} textAnchor="middle" fontFamily={FONT.ui} fontWeight={700} fontSize={44} fill="#FFE27A">{ln}</text>)}
            <text x={1080} y={380} fontFamily={FONT.ui} fontSize={24} fill="#8FA9C8">HANDLER · RADIO</text>
          </g>
        ) : null}
        <rect x={-100} y={-100} width={2120} height={1280} fill="#0B1E3A" opacity={0.1} />
      </g>
    );
  }

  // ------------------------------------------------------------------ the dog at the broken guardrail
  if (mode === 'dog') {
    const mood = p.dogMood ?? 'sniff';
    const pull = mood === 'pull' ? easeOut(clamp(prog * 1.5)) : 0;
    const dx = 760 + pull * 260;
    const bob = mood === 'sniff' ? Math.sin(t * 0.5) * 8 : 0;
    return (
      <g>
        <Hill t={t} kind={kind} z={z} cx={cx} cy={cy} />
        {/* scent wisps rising out of the snow near the broken rail */}
        <g>
          {[0, 1, 2, 3, 4].map((i) => {
            const ph = mod(t * 0.035 + i * 0.2, 1);
            return <path key={i} d={`M ${620 + i * 50} ${880 - ph * 180} q ${-30 + i * 12} -46 ${14} -90 q 34 -40 ${-8} -84`} stroke="#A9E0FF" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.55 * (1 - ph) * ph * 3} />;
          })}
        </g>
        <Dog x={dx} y={880 + bob} s={2.9} flip={false} t={t} mood={mood} alert={1} />
        {mood === 'bark' || mood === 'pull' ? (
          <g>
            {[0, 1, 2].map((i) => { const ph = mod(t * 0.1 + i * 0.33, 1); return (
              <g key={i} opacity={1 - ph}>
                <path d={`M ${dx + 250 + ph * 70} ${700 - ph * 40} l 50 -22 M ${dx + 266 + ph * 70} ${720 - ph * 40} l 60 4 M ${dx + 250 + ph * 70} ${742 - ph * 40} l 50 26`} stroke="#FFE27A" strokeWidth={12} strokeLinecap="round" />
                <text x={dx + 340 + ph * 80} y={700 - ph * 40} fontFamily={FONT.title} fontWeight={900} fontSize={56} fill="#FFE27A" transform={`rotate(${-8 + i * 8} ${dx + 340} 700)`}>WOOF!</text>
              </g>
            ); })}
          </g>
        ) : null}
        {/* handler's boots + lead behind the dog */}
        <g>
          <rect x={300} y={780} width={70} height={190} rx={22} fill="#26324A" stroke="#0B1019" strokeWidth={8} />
          <rect x={430} y={800} width={70} height={170} rx={22} fill="#26324A" stroke="#0B1019" strokeWidth={8} />
          <path d={`M ${470} ${716} Q ${dx - 160} ${800 - pull * 20} ${dx - 120} ${760}`} stroke="#C4553B" strokeWidth={10} fill="none" />
        </g>
        {say ? <Chip2 x={960} y={150} text={say} color="#FFE27A" size={36} /> : null}
        {/* broken guardrail top foreground */}
        <path d="M -100 980 Q 500 900 900 950" stroke="#9DB4CC" strokeWidth={30} fill="none" />
        <path d="M -100 980 Q 500 900 900 950" stroke="#E3EEF9" strokeWidth={8} fill="none" />
      </g>
    );
  }

  // ------------------------------------------------------------------ boots walking away west
  if (mode === 'boots') {
    const step = Math.sin(t * 0.42);
    const drift = p.drift ?? prog;
    return (
      <g>
        <Hill t={t} kind={kind} z={z} cx={cx} cy={cy} />
        {/* footprints leading away to the left */}
        {Array.from({ length: 12 }).map((_, i) => <ellipse key={i} cx={lerp(1300, 260, i / 11 + drift * 0.08)} cy={860 - i * 6 + (i % 2) * 26} rx={36 - i * 1.4} ry={14 - i * 0.4} fill="#A9C6E4" opacity={clamp(0.8 - i * 0.05)} transform={`rotate(${-16 + i * 2} ${lerp(1300, 260, i / 11)} 860)`} />)}
        {/* boots + legs: step in profile, moving left (away west) */}
        {[
          { x: 690, lift: Math.max(0, step), o: 1 },
          { x: 1000, lift: Math.max(0, -step), o: 0.95 },
        ].map((b, i) => (
          <g key={i} transform={`translate(${b.x - drift * 160} ${880 - b.lift * 44}) rotate(${-10 + b.lift * 14})`}>
            <ellipse cx={0} cy={92} rx={120} ry={22} fill="#7FA2C6" opacity={0.45} />
            <path d="M -62 -230 L 50 -230 L 64 10 L -74 10 Z" fill="#26324A" stroke="#0B1019" strokeWidth={9} />
            <path d="M -78 0 L 68 0 L 110 46 Q 118 80 66 82 L -82 82 Q -106 60 -78 0 Z" fill="#1E2838" stroke="#080C14" strokeWidth={9} />
            <path d="M -72 56 Q -70 22 -44 20" stroke="#506784" strokeWidth={9} fill="none" strokeLinecap="round" />
            {/* snow kicked forward (left) */}
            {b.lift > 0.2 ? [0, 1, 2, 3, 4].map((k) => <ellipse key={k} cx={-110 - k * 34 - rnd(81 + i, k) * 22} cy={50 + rnd(83, k) * 24 - b.lift * 20} rx={12 + rnd(85, k) * 10} ry={9} fill="#EAF4FF" opacity={0.8} />) : null}
          </g>
        ))}
        {/* dog paws + lead in the foreground edge */}
        <g opacity={0.9}>
          <ellipse cx={260 - drift * 40} cy={966} rx={46} ry={26} fill="#2A2F3A" stroke="#0B1019" strokeWidth={7} />
          <ellipse cx={390 - drift * 40} cy={990} rx={46} ry={26} fill="#2A2F3A" stroke="#0B1019" strokeWidth={7} />
        </g>
        <ellipse cx={960} cy={1080} rx={1100} ry={160} fill="#DCEBF9" opacity={0.4} filter="url(#sbBlur24)" />
        {say ? <Chip2 x={960} y={150} text={say} color="#FFE27A" size={36} /> : null}
      </g>
    );
  }

  // ------------------------------------------------------------------ surface dig (exterior of the hole)
  if (mode === 'dig') {
    const dig = Math.sin(t * 0.6) * 40;
    return (
      <g>
        <Hill t={t} kind={kind} z={z} cx={cx} cy={cy} />
        {/* dark hole in the snow, widening with progress */}
        <ellipse cx={980} cy={850} rx={150 + prog * 120} ry={50 + prog * 30} fill="#0A1626" />
        <ellipse cx={980} cy={840} rx={130 + prog * 110} ry={38 + prog * 24} fill="#1E3554" />
        <ellipse cx={980} cy={842} rx={100 + prog * 100} ry={26 + prog * 18} fill="#8FC7F4" opacity={0.7} />
        {/* flying snow */}
        {Array.from({ length: 26 }).map((_, i) => {
          const ph = mod(t * (0.06 + rnd(881, i) * 0.05) + rnd(883, i), 1);
          const a = -2.2 + rnd(885, i) * 1.5;
          const x = 980 + Math.cos(a) * ph * 520, y = 850 + Math.sin(a) * ph * 380 + ph * ph * 80;
          return <circle key={i} cx={x} cy={y} r={5 + rnd(887, i) * 10} fill="#F2F9FF" opacity={(1 - ph) * 0.95} />;
        })}
        {/* kneeling workers with shovels */}
        <Worker x={790} y={880} s={1.5} pose={{ x: 790, y: 890, scale: 1.5, tilt: 24, yaw: 0.5, look: 0.7, expr: 'worried', armL: { a: 64 + dig * 0.4, b: 20 }, armR: { a: 80 + dig * 0.4, b: 16 }, legL: { a: 60, b: -100 }, legR: { a: 30, b: -96 } }} rim="rimR" />
        <Worker x={1210} y={880} s={1.5} pose={{ x: 1210, y: 890, scale: 1.5, facing: -1, tilt: 22, yaw: 0.45, look: 0.7, expr: 'worried', armL: { a: 72 - dig * 0.4, b: 18 }, armR: { a: 58 - dig * 0.4, b: 20 }, legL: { a: 56, b: -96 }, legR: { a: 28, b: -92 } }} rim="rimL" look={p.look2} cap="#3B5C8A" />
        {/* shovels */}
        <g transform={`translate(${900 + dig * 0.8} 760) rotate(${-34 + dig * 0.3})`}><rect x={-12} y={-90} width={24} height={220} rx={10} fill="#8A6848" stroke="#2A1B10" strokeWidth={6} /><path d="M -60 130 Q -66 190 0 214 Q 66 190 60 130 Z" fill="#B7C9DC" stroke="#2A3444" strokeWidth={7} /></g>
        <g transform={`translate(${1060 - dig * 0.8} 766) rotate(${32 - dig * 0.3})`}><rect x={-12} y={-90} width={24} height={220} rx={10} fill="#8A6848" stroke="#2A1B10" strokeWidth={6} /><path d="M -60 130 Q -66 190 0 214 Q 66 190 60 130 Z" fill="#A9BCD0" stroke="#2A3444" strokeWidth={7} /></g>
        {say ? <Chip2 x={960} y={150} text={say} color="#FFE27A" size={38} /> : null}
      </g>
    );
  }

  // fallback: search
  return <RescueScene t={t} len={len} p={{ ...p, mode: 'search' }} />;
};
