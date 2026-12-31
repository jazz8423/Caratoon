import React from 'react';
import { staticFile } from 'remotion';
import { clamp, easeOut, lerp, rnd, mod } from './anim';

// Cinematic layer for the snow-buried restyle. Original artwork, built with the reference's *grammar*:
// a 2:1 frame, a grade that keeps every frame alive, a bold caption/graphic language, and a puppet that
// acts in poses (anticipation, hold, settle) instead of sliding between diagram positions.
// Nothing here copies the reference's characters or story: it is our cast, our snow story.

export const CINE = {
  ink: '#0A0D18',
  navy: '#0D1730',
  blue: '#173258',
  snow: '#EAF4FF',
  snowShade: '#9DBBD9',
  gold: '#F7C35A',
  goldLight: '#FFE6A4',
  red: '#FF6A4D',
  warm: '#FFB163',
  paper: '#F3E8D2',
};

/** Frame-space helpers. The picture lives at y=60..1020 (1920x960, 2:1), with 60px black bars. */
export const PICTURE = { y: 60, h: 960, w: 1920 };
export const cam = (cx: number, cy: number, s: number) => `translate(960 480) scale(${s}) translate(${-cx} ${-cy})`;
/** A slow living camera: a small drift plus a push, so no two frames are identical. */
export const liveCam = (t: number, len: number, cx: number, cy: number, s0: number, s1: number, amp = 9) => {
  const p = clamp(t / Math.max(1, len));
  const w = Math.sin(t * 0.037) * amp + Math.sin(t * 0.011 + 1.7) * amp * 0.55;
  return cam(cx + w, cy + Math.sin(t * 0.026 + 0.5) * amp * 0.45, lerp(s0, s1, easeOut(p)));
};

export const CineDefs: React.FC = () => (
  <defs>
    <clipPath id="cinePic"><rect x="0" y="0" width="1920" height="960" /></clipPath>
    <linearGradient id="cineNight" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#050913" />
      <stop offset="55%" stopColor="#102244" />
      <stop offset="100%" stopColor="#33527E" />
    </linearGradient>
    <linearGradient id="cineDawn" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#152750" />
      <stop offset="58%" stopColor="#8E7893" />
      <stop offset="100%" stopColor="#F0B283" />
    </linearGradient>
    <linearGradient id="cineDay" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#2D6FA9" />
      <stop offset="60%" stopColor="#8EC2E5" />
      <stop offset="100%" stopColor="#D9EEFB" />
    </linearGradient>
    <linearGradient id="cineSnow" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#F3FAFF" />
      <stop offset="55%" stopColor="#B6D4EE" />
      <stop offset="100%" stopColor="#5E85B2" />
    </linearGradient>
    <linearGradient id="cineDeepSnow" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#6F9BC5" />
      <stop offset="45%" stopColor="#294B78" />
      <stop offset="100%" stopColor="#0A172E" />
    </linearGradient>
    <linearGradient id="cineIce" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#BFE6F7" />
      <stop offset="100%" stopColor="#3A7BA4" />
    </linearGradient>
    <linearGradient id="cineWarm" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#4A3340" />
      <stop offset="55%" stopColor="#3A2836" />
      <stop offset="100%" stopColor="#241C2E" />
    </linearGradient>
    <linearGradient id="cineGold" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#FFEAB1" />
      <stop offset="48%" stopColor="#F7C35A" />
      <stop offset="100%" stopColor="#D88B2D" />
    </linearGradient>
    <radialGradient id="cineHeadlight"><stop offset="0%" stopColor="#FFF4D2" stopOpacity="0.98" /><stop offset="30%" stopColor="#FFD98D" stopOpacity="0.55" /><stop offset="100%" stopColor="#FFD98D" stopOpacity="0" /></radialGradient>
    <radialGradient id="cineLamp"><stop offset="0%" stopColor="#FFE3A6" stopOpacity="0.85" /><stop offset="45%" stopColor="#F9B05E" stopOpacity="0.28" /><stop offset="100%" stopColor="#F9B05E" stopOpacity="0" /></radialGradient>
    <radialGradient id="cineCool"><stop offset="0%" stopColor="#C4EBFF" stopOpacity="0.82" /><stop offset="50%" stopColor="#6FB6E8" stopOpacity="0.24" /><stop offset="100%" stopColor="#6FB6E8" stopOpacity="0" /></radialGradient>
    <radialGradient id="cineFog" cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor="#9FC3E6" stopOpacity="0.32" /><stop offset="100%" stopColor="#9FC3E6" stopOpacity="0" /></radialGradient>
    <radialGradient id="cineHoleGlow"><stop offset="0%" stopColor="#FFF8DE" stopOpacity="0.95" /><stop offset="42%" stopColor="#BEE6FF" stopOpacity="0.5" /><stop offset="100%" stopColor="#7DBDE8" stopOpacity="0" /></radialGradient>
    <radialGradient id="cineVig" cx="50%" cy="48%" r="72%"><stop offset="52%" stopColor="#000" stopOpacity="0" /><stop offset="100%" stopColor="#000" stopOpacity="0.55" /></radialGradient>
    <filter id="cineGlow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="12" /></filter>
    <filter id="cineSoft" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="5" /></filter>
    <pattern id="cineGrain" width="256" height="256" patternUnits="userSpaceOnUse" patternTransform={`translate(${(0) % 256} ${(0) % 256})`}>
      <image href={staticFile('snow-pilot/grain.png')} width="256" height="256" />
    </pattern>
  </defs>
);

/** Snow at three depths. Deterministic, always moving; near flakes move faster and drift further. */
export const Snow: React.FC<{ t: number; n?: number; seed?: number; wind?: number; w?: number; h?: number; o?: number; streaks?: boolean }> = ({
  t, n = 130, seed = 1, wind = 1, w = 1920, h = 960, o = 1, streaks = false,
}) => {
  const out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const depth = i % 3; // 0 far, 2 near
    const sp = 12 + depth * 26 + rnd(seed + 3, i) * 18;
    const r = (1.4 + depth * 1.5 + rnd(seed + 5, i) * 2.2) * (streaks ? 1.05 : 1);
    const y = mod(rnd(seed + 7, i) * h + t * sp, h + 24) - 12;
    const x = mod(rnd(seed + 11, i) * w + t * wind * (7 + depth * 18) - y * wind * (0.12 + depth * 0.05) + 400, w + 40) - 20;
    const op = (0.22 + depth * 0.14 + rnd(seed + 17, i) * 0.28) * o;
    out.push(streaks ? (
      <line key={i} x1={x} y1={y} x2={x - wind * (7 + depth * 9)} y2={y + 5 + depth * 5} stroke="#F5FAFF" strokeWidth={r * 0.9} strokeLinecap="round" opacity={op} />
    ) : (
      <circle key={i} cx={x} cy={y} r={r} fill="#F2F9FF" opacity={op} />
    ));
  }
  return <g>{out}</g>;
};

/** Fog banks that slide slowly across the frame: the cheapest way to make a vector plate feel deep. */
export const Fog: React.FC<{ t: number; seed?: number; o?: number }> = ({ t, seed = 1, o = 1 }) => (
  <g opacity={o}>
    {[0, 1, 2].map((i) => (
      <ellipse key={i} cx={mod(rnd(seed + 21, i) * 2400 + t * (2 + i * 1.6), 2800) - 440} cy={420 + rnd(seed + 29, i) * 420}
        rx={520 + rnd(seed + 31, i) * 320} ry={78 + i * 34} fill="url(#cineFog)" />
    ))}
  </g>
);

/** Breath vapor in the cold cab: a few soft puffs that rise and fade on a loop. */
export const Breath: React.FC<{ x: number; y: number; t: number; o?: number }> = ({ x, y, t, o = 1 }) => {
  const phase = mod(t, 54) / 54;
  const puff = (i: number) => {
    const q = mod(phase + i * 0.36, 1);
    return <ellipse key={i} cx={x + q * 62} cy={y - q * 44} rx={10 + q * 30} ry={7 + q * 16} fill="#D8EEFF" opacity={(1 - q) * 0.16 * o} />;
  };
  return <g filter="url(#cineSoft)">{[0, 1, 2].map(puff)}</g>;
};

export type Cap = { text: string; accent?: string };

/** Caption: all-caps condensed white over a translucent slate box, with a 5-frame entrance. */
export const CineCaption: React.FC<{ cap?: Cap | string; t: number; len: number }> = ({ cap, t, len }) => {
  if (!cap) return null;
  const text = typeof cap === 'string' ? cap : cap.text;
  const words = text.toUpperCase().split(' ');
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    if ((cur + ' ' + w).trim().length > 42 && cur) { lines.push(cur); cur = w; }
    else cur = (cur + ' ' + w).trim();
  }
  if (cur) lines.push(cur);
  const shown = clamp(t / 5) * clamp((len - t) / 4);
  const size = 34;
  const width = Math.max(...lines.map((l) => l.length)) * 18.4 + 56;
  const baseY = 886 + (1 - easeOut(clamp(t / 5))) * 10;
  return (
    <g opacity={shown}>
      <rect x={960 - width / 2} y={baseY - 37} width={width} height={lines.length * 42 + 20} rx={5} fill="#080B14" opacity={0.78} />
      <rect x={960 - width / 2} y={baseY - 37} width={4} height={lines.length * 42 + 20} fill={CINE.gold} opacity={0.85} />
      {lines.map((l, i) => (
        <text key={i} x={960} y={baseY + i * 42} textAnchor="middle" fontFamily="Impact, 'Arial Narrow', sans-serif" fontSize={size}
          letterSpacing="1.6" fill="#F8F6EF" stroke="#05070E" strokeWidth="2.4" paintOrder="stroke">{l}</text>
      ))}
    </g>
  );
};

/** The small top-left tracker. Values update per shot; the gold numeral gets a tiny tick when it changes. */
export const Hud: React.FC<{ hud?: { rows?: [string, string][]; title?: string; danger?: boolean }; t: number }> = ({ hud, t }) => {
  if (!hud) return null;
  const rows = hud.rows ?? [];
  const x = 76, y = 128;
  return (
    <g fontFamily="Bahnschrift, 'Segoe UI', sans-serif" opacity={0.96}>
      <rect x={x - 16} y={y - 50} width={386} height={rows.length * 42 + 66} rx={4} fill="#060A14" opacity={0.52} />
      {hud.title ? <text x={x} y={y - 18} fontSize={21} letterSpacing="3" fill={CINE.gold} fontFamily="Bricolage Grotesque, sans-serif" fontWeight={800}>{hud.title}</text> : null}
      {rows.map(([label, value], i) => (
        <g key={i}>
          <text x={x} y={y + 32 + i * 42} fontSize={17} letterSpacing="2" fill="#A9C4DF">{label}</text>
          <text x={x + 290} y={y + 33 + i * 42} fontSize={hud.danger && i === 1 ? 25 : 23} letterSpacing="1" textAnchor="end"
            fill={hud.danger && i === 1 ? CINE.red : CINE.goldLight} fontFamily="Bricolage Grotesque, sans-serif" fontWeight={800}
            opacity={0.88 + Math.sin(t * 0.2 + i) * 0.06}>{value}</text>
        </g>
      ))}
    </g>
  );
};

/** Gold display cards: a flash-frame entrance, an overshoot stamp, a hold, then a fast fade. */
export const GoldCard: React.FC<{ t: number; at: number; hold: number; title: string; sub?: string; size?: number; y?: number; x?: number }> = ({ t, at, hold, title, sub, size = 132, y = 430, x = 960 }) => {
  const q = t - at;
  if (q < 0 || q > hold + 12) return null;
  const rise = q < 11 ? 0.78 + 0.30 * easeOut(q / 11) : q < 15 ? 1.08 - 0.08 * ((q - 11) / 4) : 1;
  const op = clamp(q / 3) * clamp((hold + 9 - q) / 9);
  const w = title.length * size * 0.63;
  return (
    <g opacity={op} transform={`translate(${x} ${y}) scale(${rise}) translate(${-x} ${-y})`}>
      <rect x={x - w / 2 - 60} y={y - size * 0.84} width={w + 120} height={size * 1.48} fill="#07101E" opacity={0.5} rx={6} />
      <text x={x} y={y + size * 0.29} textAnchor="middle" fontFamily="Bricolage Grotesque, sans-serif" fontWeight={800} fontSize={size}
        letterSpacing="2" fill={CINE.gold} opacity={0.42} filter="url(#cineGlow)">{title}</text>
      <text x={x} y={y + size * 0.29} textAnchor="middle" fontFamily="Bricolage Grotesque, sans-serif" fontWeight={800} fontSize={size}
        letterSpacing="2" fill="url(#cineGold)" stroke="#2A1607" strokeWidth="3" paintOrder="stroke">{title}</text>
      <path d={`M ${x - w / 2} ${y + size * 0.52} H ${x + w / 2}`} stroke={CINE.gold} strokeWidth="3" opacity={0.8} />
      {sub ? <text x={x} y={y + size * 0.92} textAnchor="middle" fontFamily="Bahnschrift, sans-serif" fontSize={27} letterSpacing="6" fill="#EAF3FF">{sub}</text> : null}
    </g>
  );
};

/** Diagonal light blade from a gap in the snow: bright core + soft bloom, animated flicker. */
export const Beam: React.FC<{ x1: number; y1: number; x2: number; y2: number; t: number; o?: number; w?: number; color?: string }> = (
  { x1, y1, x2, y2, t, o = 1, w = 90, color = '#FFE7B0' },
) => {
  const flick = 0.9 + Math.sin(t * 0.19) * 0.05 + Math.sin(t * 0.53 + 2) * 0.03;
  return (
    <g opacity={o * flick} style={{ mixBlendMode: 'screen' }}>
      <path d={`M ${x1 - w / 2} ${y1} L ${x1 + w / 2} ${y1} L ${x2 + w * 0.85} ${y2} L ${x2 - w * 0.85} ${y2} Z`} fill={color} opacity={0.12} filter="url(#cineSoft)" />
      <path d={`M ${x1 - w * 0.16} ${y1} L ${x1 + w * 0.16} ${y1} L ${x2 + w * 0.22} ${y2} L ${x2 - w * 0.22} ${y2} Z`} fill={color} opacity={0.36} />
    </g>
  );
};

/** The frame wrapper every pilot shot goes through: bars, weather, grade, tracker, caption. */
export const CineStage: React.FC<{
  t: number; len: number; p: any; children: React.ReactNode; grainOffset?: number;
}> = ({ t, len, p, children }) => {
  const weather = p.weather ?? 'night';
  const flakes = p.flakes ?? (weather === 'night' ? 115 : weather === 'day' ? 70 : 0);
  // shots may open with a quiet pre-roll before their voice line: `t` is the scene clock (starts negative in the
  // pre-roll, 0 when the line begins), `rt` is the real clock since the cut and drives weather, grain and captions.
  const rt: number = p.__rt ?? t;
  const capLen = len - t + rt;
  const flicker = 0.965 + Math.sin(rt * 0.37) * 0.012 + Math.sin(rt * 0.91 + 1.4) * 0.008;
  // grade: lift the mid-tones ~0.25 stop and screen a navy wash over the darks so night scenes keep reading as
  // deep blue instead of near-black (closer to the reference's ~96/255 picture luma). Day shots get almost none.
  const gain = p.gain ?? (weather === 'day' ? 1.03 : 1.17);
  const lift = p.lift ?? (weather === 'day' ? 0.03 : 0.20);
  const vig = p.vig ?? 0.68;
  const shakeX = p.shake ? Math.sin(rt * 2.7) * p.shake * Math.exp(-rt / 16) : 0;
  const shakeY = p.shake ? Math.cos(rt * 3.1) * p.shake * 0.7 * Math.exp(-rt / 16) : 0;
  return (
    <g>
      <CineDefs />
      {/* the picture */}
      <g transform={`translate(0 60) translate(${shakeX} ${shakeY})`} clipPath="url(#cinePic)">
        <g style={{ filter: `brightness(${(flicker * gain).toFixed(4)})` }}>
          {children}
          {lift > 0 ? <rect width="1920" height="960" fill="#1E3A63" opacity={lift} style={{ mixBlendMode: 'screen' }} /> : null}
          {flakes > 0 ? <Snow t={rt} n={flakes} seed={p.seed ?? 4} wind={p.wind ?? 1} streaks={weather === 'night'} o={p.flakeO ?? 1} /> : null}
          {p.fog ? <Fog t={rt} seed={p.seed ?? 4} o={p.fog} /> : null}
          <rect width="1920" height="960" fill="url(#cineVig)" opacity={vig} />
          {p.grain !== false ? (
            <g opacity={p.grainO ?? 0.5}>
              {Array.from({ length: 32 }, (_, i) => {
                const gx = (i % 8) * 256 - 128 + ((rt * 7 + (i % 3) * 31) % 128);
                const gy = Math.floor(i / 8) * 256 - 128 + ((rt * 11 + (i % 5) * 19) % 128);
                return <image key={i} href={staticFile('snow-pilot/grain.png')} x={gx} y={gy} width={256} height={256} />;
              })}
            </g>
          ) : null}
        </g>
        <Hud hud={p.hud} t={rt} />
        {p.caps ? (() => {
          // word-timed captions for the full episode: [startFrame, endFrame, "TEXT"] in shot-local real frames
          const c = (p.caps as [number, number, string][]).find(([a, b]) => rt >= a && rt < b);
          return c ? <CineCaption cap={{ text: c[2] }} t={rt - c[0]} len={c[1] - c[0]} /> : null;
        })() : <CineCaption cap={p.cap} t={rt} len={capLen} />}
        {p.card ? <GoldCard t={t} at={p.card.at ?? 0} hold={p.card.hold ?? 34} title={p.card.title} sub={p.card.sub} size={p.card.size ?? 132} y={p.card.y ?? 430} x={p.card.x} /> : null}
      </g>
      {/* hard black letterbox bars */}
      <rect x="0" y="0" width="1920" height="60" fill="#000" />
      <rect x="0" y="1020" width="1920" height="60" fill="#000" />
    </g>
  );
};
