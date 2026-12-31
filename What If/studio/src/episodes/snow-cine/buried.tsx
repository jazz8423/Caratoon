import React from 'react';
import { clamp, easeInOut, easeOut, lerp, mod, rnd } from '../../engine/anim';
import { CineStage, liveCam, Beam, Breath, CINE, Snow, Fog } from '../../engine/cine';
import { CineActor, CineKey, CineHand, CAST, liveFace, livePose } from '../../engine/puppet';
import { Expr, joints } from '../../engine/rig';
import { Pine, Suv, PocketPlate, Tool, Gift } from '../snow-pilot/scenes';

// Interior / buried scenes: the cracked window, the phone, the close-ups, the pocket acting scene (cave)
// and the under-car gap where he cuts himself free.

const K = (len: number, rows: [number, Partial<any>][]): CineKey[] => rows.map(([q, p]) => ({ f: Math.round(q * len), p }));
const F = (len: number, rows: [number, Expr][]): [number, Expr][] => rows.map(([q, e]) => [Math.round(q * len), e]);

/** A sustained shiver added on top of any pose. */
const shiverPose = (pose: any, amt: number, t: number) => ({ ...pose, x: pose.x + Math.sin(t * 2.35) * 3.4 * amt, headTilt: pose.headTilt + Math.sin(t * 2.1 + 1) * 2.4 * amt, armL: { ...pose.armL, b: pose.armL.b + Math.sin(t * 2.6) * 4 * amt } });

// ================================================================================================
// CRACK — the driver's window is a web of cracked glass holding back a wall of snow
export const ShotCrack: React.FC<any> = ({ t, len, p }) => {
  const pulse = 0.5 + 0.5 * Math.sin(t * 0.11);
  const keys: CineKey[] = K(len, [
    [0, { x: 520, y: 900, scale: 2.15, yaw: 0.42, tilt: 8, armL: { a: 28, b: -30 }, armR: { a: 116, b: -128 }, headTilt: 6, expr: 'worried', look: 0.7 }],
    [0.2, { armR: { a: 120, b: -136 }, tilt: 10, headTilt: 2, expr: 'oops' }],
    [0.5, { armR: { a: 110, b: -120 }, tilt: 6, headTilt: 8, expr: 'worried' }],
    [0.8, { armR: { a: 122, b: -134 }, headTilt: 4 }],
    [1, { armR: { a: 112, b: -124 }, headTilt: 6 }],
  ]);
  const pose = { ...livePose(t, keys), ...liveFace(t, F(len, [[0, 'worried'], [0.2, 'oops'], [0.5, 'worried']])) };
  const wx = 1280, wy = 430;
  return (
    <CineStage t={t} len={len} p={p}>
      <g transform={liveCam(t, len, 960, 480, 1.0, 1.045, 4)}>
        <rect width={1920} height={960} fill="#0B1222" />
        {/* rear-view mirror and headliner shadow */}
        <rect x={0} y={0} width={1920} height={90} fill="#070B14" />
        <rect x={540} y={56} width={280} height={70} rx={14} fill="#0F1626" stroke="#2E3C57" strokeWidth={6} />
        <ellipse cx={520} cy={500} rx={640} ry={520} fill="url(#cineLamp)" opacity={0.32} />
        {/* the driver's window: a wall of snow pressing on the glass */}
        <g>
          <path d="M 880 180 L 1720 140 Q 1790 150 1794 230 L 1800 720 Q 1796 790 1720 800 L 980 820 Q 900 810 892 740 Z" fill="#0E1C36" stroke="#070A12" strokeWidth={16} />
          <g clipPath="url(#crackWin)">
            <defs>
              <clipPath id="crackWin"><path d="M 900 196 L 1708 158 Q 1774 166 1778 236 L 1784 712 Q 1780 774 1708 784 L 990 802 Q 918 794 910 728 Z" /></clipPath>
            </defs>
            <rect x={880} y={140} width={940} height={700} fill="url(#cineSnow)" />
            {/* the packed snow wall behind the glass */}
            {Array.from({ length: 44 }, (_, i) => (
              <circle key={i} cx={920 + rnd(501, i) * 860} cy={180 + rnd(503, i) * 610} r={18 + rnd(505, i) * 44} fill={i % 3 === 0 ? '#FFFFFF' : i % 3 === 1 ? '#C4DDF0' : '#7FAAD2'} opacity={0.55 + rnd(507, i) * 0.3} />
            ))}
            <ellipse cx={wx} cy={wy} rx={220} ry={170} fill="#0A1830" opacity={0.45 + pulse * 0.1} />
            {/* the impact web: radial lines from the centre and concentric spider rings */}
            {Array.from({ length: 18 }, (_, i) => {
              const a = (i / 18) * Math.PI * 2 + rnd(511, i) * 0.3;
              const r0 = 26, r1 = 190 + rnd(513, i) * 230;
              return <path key={i} d={`M ${wx + Math.cos(a) * r0} ${wy + Math.sin(a) * r0} L ${wx + Math.cos(a + 0.06) * (r1 * 0.5)} ${wy + Math.sin(a + 0.06) * (r1 * 0.5)} L ${wx + Math.cos(a - 0.03) * r1} ${wy + Math.sin(a - 0.03) * r1}`} stroke="#EAF6FF" strokeWidth={4} fill="none" opacity={0.8} />;
            })}
            {[70, 130, 205, 290, 380].map((r, ri) => (
              <path key={ri} d={Array.from({ length: 19 }, (_, i) => {
                const a = (i / 18) * Math.PI * 2;
                const rr = r * (0.86 + rnd(515 + ri, i) * 0.28);
                return `${i === 0 ? 'M' : 'L'} ${wx + Math.cos(a) * rr} ${wy + Math.sin(a) * rr * 0.82}`;
              }).join(' ')} stroke="#D9EEFF" strokeWidth={3.5 - ri * 0.4} fill="none" opacity={0.7 - ri * 0.08} />
            ))}
            {/* glass shards glinting */}
            {Array.from({ length: 22 }, (_, i) => {
              const a = rnd(521, i) * Math.PI * 2, r = 40 + rnd(523, i) * 260;
              const cx = wx + Math.cos(a) * r, cy = wy + Math.sin(a) * r * 0.8, s = 12 + rnd(525, i) * 20;
              return <path key={i} d={`M ${cx} ${cy - s} l ${s} ${s * 0.75} l ${-s * 0.5} ${s} l ${-s} ${-s * 0.4} Z`} fill="#F3FAFF" opacity={0.18 + pulse * 0.2} />;
            })}
            <ellipse cx={wx} cy={wy} rx={24} ry={18} fill="#060D1A" opacity={0.85} />
            <Snow t={t} n={30} seed={15} wind={0.5} w={900} h={700} o={0.5} />
          </g>
          {/* window frame trim */}
          <path d="M 900 196 L 1708 158 Q 1774 166 1778 236 L 1784 712 Q 1780 774 1708 784 L 990 802 Q 918 794 910 728 Z" fill="none" stroke="#33415C" strokeWidth={8} />
        </g>
        {/* seatbelt across his chest */}
        <g>
          <path d="M 486 560 L 690 960" stroke="#151A26" strokeWidth={64} strokeLinecap="round" opacity={0.95} />
          <path d="M 486 560 L 690 960" stroke="#3D475C" strokeWidth={38} strokeLinecap="round" opacity={0.6} />
          <path d="M 520 600 L 610 780" stroke="#E8A748" strokeWidth={8} opacity={0.6} />
        </g>
        <CineActor pose={pose} look={CAST.dad} />
        {/* his hand pressing the bruised shoulder */}
        <CineHand x={760} y={640} a={64} s={1.5} glove="#3A3040" open={0.2} />
        {/* a thin cold draft of powder leaking through the top of the web */}
        {Array.from({ length: 10 }, (_, i) => {
          const q = mod(t * 0.05 + i * 0.13, 1);
          return <circle key={i} cx={wx - 20 + (rnd(531, i) - 0.5) * 120 + Math.sin(q * 5 + i) * 20} cy={wy + 10 + q * 260} r={3 + (1 - q) * 5} fill="#EAF6FF" opacity={0.8 * (1 - q)} />;
        })}
        <Breath x={650} y={600} t={t} o={0.8} />
      </g>
    </CineStage>
  );
};

// ================================================================================================
// PHONE — lock screen with Sarah and Leo's photo, one bar and 12%, then the call to 911, then it dies
const Battery: React.FC<{ pct: number; x: number; y: number; s?: number }> = ({ pct, x, y, s = 1 }) => {
  const low = pct <= 20;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-46} y={-20} width={84} height={40} rx={9} fill="none" stroke={low ? '#FF6A4D' : '#EAF4FF'} strokeWidth={5} />
      <rect x={-40 + 70 * clamp(pct / 100)} y={-20} width={0} height={0} />
      <rect x={-40} y={-14} width={70 * clamp(pct / 100)} height={28} rx={4} fill={low ? '#FF6A4D' : '#7FD4FF'} />
      <rect x={40} y={-8} width={7} height={16} rx={2} fill={low ? '#FF6A4D' : '#EAF4FF'} />
      <text x={-58} y={9} textAnchor="end" fontFamily="Bahnschrift, sans-serif" fontSize={26} fontWeight={700} fill={low ? '#FF8B6A' : '#EAF4FF'}>{Math.round(pct)}%</text>
    </g>
  );
};

const Signal: React.FC<{ bars: number; x: number; y: number; col?: string }> = ({ bars, x, y, col = '#EAF4FF' }) => (
  <g transform={`translate(${x} ${y})`}>
    {[0, 1, 2, 3].map((i) => (
      <rect key={i} x={i * 11} y={-6 - i * 6} width={7} height={8 + i * 6} rx={2} fill={i < bars ? col : '#3A4A62'} />
    ))}
  </g>
);

export const ShotPhone: React.FC<any> = ({ t, len, p }) => {
  const mode = p.mode ?? 'lock';
  const drain = mode === 'drain' ? easeInOut(clamp((t - 10) / (len - 44))) : 0;
  const pct = mode === 'drain' ? lerp(12, 0, drain) : 12;
  const dead = mode === 'drain' && pct < 0.6;
  const frost = mode === 'drain' ? clamp(t / (len - 30)) : 0;
  const glitch = dead ? (Math.sin(t * 3.3) > 0.6 ? 0.5 : 0) : 0;
  const press = mode === 'dial' ? clamp((t - (len - 48)) / 12) : 0;
  const hover = mode === 'dial' ? Math.sin(t * 0.09) * 8 : 0;
  const screenO = dead ? clamp(1 - (t - (len - 40)) / 14) * 0.06 + glitch * 0.2 : 1;
  const px = 960, py = 478, ps = 1.0;
  // the photo on the lock screen (relative to the screen origin): Sarah and Leo on a summer afternoon
  const Photo: React.FC = () => (
    <g>
      <defs><clipPath id="phonePhotoClip"><rect x={-152} y={-190} width={304} height={318} rx={22} /></clipPath></defs>
      <g clipPath="url(#phonePhotoClip)">
        <rect x={-152} y={-190} width={304} height={318} fill="#F2B27C" />
        <circle cx={104} cy={-160} r={70} fill="#FFE2A6" opacity={0.85} />
        <rect x={-152} y={-26} width={304} height={160} fill="#E0895A" opacity={0.75} />
        <path d="M -152 60 Q -60 20 40 54 Q 110 30 152 58 L 152 128 L -152 128 Z" fill="#C96F4E" opacity={0.8} />
        {/* Sarah on the left, hair down, maroon sweater */}
        <circle cx={-66} cy={-142} r={46} fill="#2A1A22" />
        <path d="M -112 -138 Q -112 -92 -96 -52 L -36 -52 Q -20 -92 -20 -138 Z" fill="#2A1A22" opacity={0.9} />
        <circle cx={-68} cy={-122} r={35} fill="#C98B72" />
        <path d="M -102 -136 Q -68 -166 -34 -136 Q -48 -150 -68 -146 Q -88 -150 -102 -136 Z" fill="#2A1A22" />
        <path d="M -114 -84 Q -68 -56 -22 -84 L -10 128 L -126 128 Z" fill="#8B4A55" />
        <path d="M -86 -76 Q -68 -62 -50 -76" stroke="#F3D9B8" strokeWidth={6} fill="none" strokeLinecap="round" />
        {/* Leo tucked in on the right, blue tee */}
        <circle cx={48} cy={-42} r={38} fill="#E0A488" />
        <circle cx={48} cy={-68} r={33} fill="#3F2A20" />
        <path d="M 20 -40 Q 48 -70 78 -42 Q 64 -54 48 -52 Q 32 -54 20 -40 Z" fill="#3F2A20" />
        <circle cx={48} cy={-34} r={27} fill="#D79A7E" />
        <path d="M 12 -10 Q 48 12 84 -10 L 98 128 L -2 128 Z" fill="#3F6FA8" />
        <path d="M 34 -6 Q 48 4 62 -6" stroke="#DCEBF7" strokeWidth={5} fill="none" strokeLinecap="round" />
        {/* little smiles and eyes */}
        <path d="M -84 -116 q 8 9 16 0 M -52 -116 q 8 9 16 0 M -78 -102 q 10 10 20 0" stroke="#3A2020" strokeWidth={4} fill="none" strokeLinecap="round" />
        <path d="M 36 -40 q 6 7 12 0 M 56 -40 q 6 7 12 0 M 40 -26 q 8 8 16 0" stroke="#3A2020" strokeWidth={4} fill="none" strokeLinecap="round" />
      </g>
      <rect x={-152} y={-190} width={304} height={318} rx={22} fill="none" stroke="#07101E" strokeWidth={6} opacity={0.5} />
    </g>
  );
  return (
    <CineStage t={t} len={len} p={{ ...p, weather: 'night', flakes: 0, lift: 0.14 }}>
      <g transform={liveCam(t, len, 960, 480, 1.0, 1.045, 4)}>
        <rect width={1920} height={960} fill="#0B1222" />
        {/* dark cab behind: seat, cracked window glow at far left */}
        <path d="M -100 760 Q 500 700 1920 740 L 1920 1020 L -100 1020 Z" fill="#10182A" />
        <ellipse cx={960} cy={470} rx={640} ry={520} fill="url(#cineLamp)" opacity={0.34} />
        <ellipse cx={960} cy={470} rx={320} ry={460} fill="url(#cineCool)" opacity={0.2 + (mode === 'lock' ? 0.15 : 0)} />
        {/* the phone */}
        <g transform={`translate(${px + hover * 0.6} ${py + Math.sin(t * 0.05) * 3}) rotate(-3)`}>
          <rect x={-196} y={-386} width={392} height={772} rx={54} fill="#0A0D16" stroke="#2A3548" strokeWidth={8} />
          <rect x={-180} y={-366} width={360} height={732} rx={42} fill="#0E1E38" />
          <g opacity={screenO}>
            {mode === 'lock' || mode === 'drain' ? (
              <g>
                <Photo />
                <text x={0} y={-238} textAnchor="middle" fontFamily="Bricolage Grotesque, sans-serif" fontWeight={800} fontSize={76} fill="#FFFFFF">2:14</text>
                <text x={0} y={172} textAnchor="middle" fontFamily="Bricolage Grotesque, sans-serif" fontWeight={800} fontSize={28} fill="#FFE6A4">BIRTHDAY MORNING</text>
                <text x={0} y={204} textAnchor="middle" fontFamily="Bahnschrift, sans-serif" fontSize={20} letterSpacing={3} fill="#B8D5EC">LEO · 7 TODAY</text>
                {mode === 'drain' ? (
                  <g opacity={clamp((t - 30) / 20)}>
                    <rect x={-150} y={246} width={300} height={64} rx={12} fill="#3A1218" stroke="#FF6A4D" strokeWidth={4} />
                    <text x={0} y={286} textAnchor="middle" fontFamily="Bricolage Grotesque, sans-serif" fontWeight={800} fontSize={24} fill="#FF8B6A">TEMPERATURE</text>
                  </g>
                ) : (
                  <g>
                    <rect x={-140} y={248} width={280} height={10} rx={5} fill="#EAF4FF" opacity={0.5} />
                    <text x={0} y={298} textAnchor="middle" fontFamily="Bahnschrift, sans-serif" fontSize={20} letterSpacing={3} fill="#B8D5EC">SWIPE UP TO CALL 911</text>
                  </g>
                )}
              </g>
            ) : (
              <g>
                <text x={0} y={-268} textAnchor="middle" fontFamily="Bahnschrift, sans-serif" fontSize={22} letterSpacing={4} fill="#9FC3E2">EMERGENCY CALL</text>
                <text x={0} y={-196} textAnchor="middle" fontFamily="Bricolage Grotesque, sans-serif" fontWeight={800} fontSize={84} fill="#FFFFFF">911</text>
                {['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map((d, i) => {
                  const cx = -104 + (i % 3) * 104, cy = -108 + Math.floor(i / 3) * 82;
                  return (
                    <g key={d} transform={`translate(${cx} ${cy})`}>
                      <circle r={36} fill="#1B3554" stroke="#33547A" strokeWidth={3} />
                      <text x={0} y={13} textAnchor="middle" fontFamily="Bahnschrift, sans-serif" fontSize={36} fontWeight={700} fill="#EAF4FF">{d}</text>
                    </g>
                  );
                })}
                <g transform={`translate(0 232) scale(${1 + press * 0.06})`}>
                  <circle r={58} fill={press > 0.3 ? '#3BA36B' : '#2C8B58'} stroke="#7FE0A6" strokeWidth={5} />
                  <text x={0} y={40} textAnchor="middle" fontFamily="Bahnschrift, sans-serif" fontSize={26} fontWeight={700} letterSpacing={3} fill="#FFFFFF">CALL</text>
                  {press > 0 ? [0, 1].map((i) => { const q = mod(t * 0.12 + i * 0.5, 1); return <circle key={i} r={58 + q * 60} fill="none" stroke="#7FE0A6" strokeWidth={5} opacity={(1 - q) * press} />; }) : null}
                </g>
              </g>
            )}
            {/* top status bar */}
            <Signal bars={1} x={-140} y={-318} col={mode === 'drain' ? '#FF8B6A' : '#EAF4FF'} />
            {mode !== 'dial' ? <text x={-86} y={-310} fontFamily="Bahnschrift, sans-serif" fontSize={22} fill="#EAF4FF">1 BAR</text> : null}
            <Battery pct={pct} x={118} y={-322} s={0.9} />
            {!dead ? <rect x={-70} y={-356} width={140} height={22} rx={11} fill="#05070D" /> : null}
            {/* frost creeping across the glass */}
            {frost > 0 ? (
              <g opacity={frost * 0.9}>
                {Array.from({ length: 30 }, (_, i) => {
                  const a = rnd(541, i) * Math.PI * 2, r = 60 + rnd(543, i) * 320;
                  const cx = Math.cos(a) * r * 0.7, cy = Math.sin(a) * r;
                  return <path key={i} d={`M ${cx} ${cy} l 16 -22 M ${cx} ${cy} l -18 -20 M ${cx} ${cy} l 4 -30`} stroke="#CDEBFF" strokeWidth={3} opacity={0.6} strokeLinecap="round" />;
                })}
                <rect x={-180} y={-366} width={360} height={732} rx={42} fill="#BFE3FF" opacity={0.14} />
              </g>
            ) : null}
          </g>
          {dead ? <rect x={-180} y={-366} width={360} height={732} rx={42} fill="#060B16" opacity={0.92} /> : null}
          {dead ? <path d="M -140 -300 L -40 -250 L -100 -160" stroke="#1B2E4E" strokeWidth={5} fill="none" opacity={0.6} /> : null}
        </g>
        {/* thumb on the dial pad */}
        {mode === 'dial' ? (
          <g transform={`translate(${px + 178 + hover * 0.8} ${py + 300 - press * 26})`}>
            <ellipse cx={0} cy={30} rx={44} ry={78} fill="#3A3040" stroke="#070A12" strokeWidth={8} />
            <path d="M -26 24 Q 0 6 26 24" stroke="#070A12" strokeWidth={5} fill="none" opacity={0.5} />
          </g>
        ) : null}
        {/* frost breath hanging in front of the dead phone */}
        {dead ? <Breath x={960} y={740} t={t} o={0.6} /> : null}
      </g>
    </CineStage>
  );
};

// ================================================================================================
// CLOSE — nine close-ups of Dad in the pocket. One stage, mode-driven poses, eyelids and tears.
const CLOSE_DEF: Record<string, { keys: [number, Partial<any>][]; face: [number, Expr][]; lid?: number; lid2?: number; tears?: number; at?: [number, number][]; wet?: number }> = {
  panic: {
    keys: [[0, { headTilt: -4, tilt: -2, look: 0.3, armL: { a: 70, b: -126 }, armR: { a: 74, b: -124 }, expr: 'shock' }], [0.22, { headTilt: 8, tilt: 4, x: 1000, armL: { a: 84, b: -134 }, armR: { a: 70, b: -116 } }], [0.5, { headTilt: -6, tilt: -3, x: 880, armL: { a: 66, b: -118 }, armR: { a: 88, b: -130 } }], [1, { headTilt: 4, tilt: 1, x: 940 }]],
    face: [[0, 'shock'], [1, 'shock']], wet: 0.3,
  },
  determined: {
    keys: [[0, { headTilt: 14, tilt: 2, look: -0.1, armL: { a: 30, b: -40 }, armR: { a: 32, b: -40 }, expr: 'tired' }], [0.3, { headTilt: 8, look: 0.1, expr: 'worried' }], [0.55, { headTilt: -2, expr: 'worried', tilt: -2 }], [0.8, { headTilt: -6, expr: 'neutral', look: 0.2 }], [1, { headTilt: -8, expr: 'neutral', look: 0.2 }]],
    face: [[0, 'tired'], [0.3, 'worried'], [0.72, 'neutral']],
  },
  giveup: {
    keys: [[0, { headTilt: 4, tilt: 0, look: 0, armL: { a: 26, b: -30 }, armR: { a: 28, b: -30 }, expr: 'tired' }], [0.36, { headTilt: 12, tilt: 2, expr: 'tired', look: -0.1 }], [0.7, { headTilt: 18, tilt: 3, expr: 'tired', look: -0.2 }], [1, { headTilt: 22, tilt: 4, expr: 'tired' }]],
    face: [[0, 'worried'], [0.14, 'tired'], [1, 'tired']], lid: 0, lid2: 0.35, tears: 0.55, at: [[0.24, 0.62], [0.4, 0.9]],
  },
  calm: {
    keys: [[0, { headTilt: 12, tilt: 1, look: 0, armL: { a: 26, b: -30 }, armR: { a: 28, b: -30 }, expr: 'tired' }], [0.4, { headTilt: 8, tilt: 0, expr: 'tired' }], [1, { headTilt: 4, tilt: -1, expr: 'neutral' }]],
    face: [[0, 'tired'], [0.5, 'neutral']], lid: 0.55, lid2: 0.8, tears: 0.3, at: [[0.1, 0.36]],
  },
  tears: {
    keys: [[0, { headTilt: 8, tilt: 1, look: 0.1, armL: { a: 26, b: -30 }, armR: { a: 28, b: -30 }, expr: 'worried' }], [0.4, { headTilt: 2, look: -0.1, expr: 'tired' }], [0.75, { headTilt: -4, look: 0.2, expr: 'tired' }], [1, { headTilt: -2, expr: 'tired' }]],
    face: [[0, 'worried'], [0.36, 'tired'], [1, 'tired']], tears: 1, at: [[0.1, 0.9], [0.3, 0.7], [0.55, 0.96]],
  },
  sorry: {
    keys: [[0, { headTilt: 10, tilt: 1, look: 0, armL: { a: 26, b: -30 }, armR: { a: 28, b: -30 }, expr: 'tired' }], [0.4, { headTilt: 6, look: -0.1, expr: 'tired' }], [0.8, { headTilt: 12, tilt: 2, expr: 'tired' }], [1, { headTilt: 16, tilt: 3, expr: 'tired' }]],
    face: [[0, 'tired'], [1, 'tired']], lid: 0.55, lid2: 0.95, tears: 0.8, at: [[0.18, 0.5], [0.5, 0.82]],
  },
  wheeze: {
    keys: [[0, { headTilt: 8, tilt: 1, look: 0.1, armL: { a: 28, b: -34 }, armR: { a: 30, b: -34 }, expr: 'tired' }], [0.22, { headTilt: -4, tilt: -2, expr: 'shock', look: 0.2 }], [0.42, { headTilt: 6, tilt: 1, expr: 'shock' }], [0.62, { headTilt: -2, tilt: -1, expr: 'oops' }], [0.85, { headTilt: 8, tilt: 1, expr: 'tired' }], [1, { headTilt: 10, expr: 'tired' }]],
    face: [[0, 'tired'], [0.2, 'shock'], [0.58, 'oops'], [0.86, 'tired']], lid: 0.3, tears: 0.3, wet: 0.4,
  },
  snap: {
    keys: [[0, { headTilt: 16, tilt: 2, look: 0, armL: { a: 26, b: -30 }, armR: { a: 28, b: -30 }, expr: 'tired' }], [0.2, { headTilt: 16, tilt: 2, expr: 'tired' }], [0.3, { headTilt: -4, tilt: -3, y: 868, armL: { a: 40, b: -50 }, armR: { a: 42, b: -50 }, expr: 'shock', look: 0.1 }], [0.6, { headTilt: -6, tilt: -2, expr: 'neutral' }], [1, { headTilt: -8, tilt: -3, look: 0.15, expr: 'neutral' }]],
    face: [[0, 'tired'], [0.27, 'shock'], [0.56, 'neutral']],
  },
  resolve: {
    keys: [[0, { headTilt: -2, tilt: -1, look: 0.1, armL: { a: 28, b: -34 }, armR: { a: 30, b: -34 }, expr: 'neutral' }], [0.35, { headTilt: 2, look: 0.2, expr: 'neutral' }], [0.7, { headTilt: -4, look: 0.25, expr: 'neutral' }], [1, { headTilt: -6, look: 0.25 }]],
    face: [[0, 'neutral'], [1, 'neutral']],
  },
};

export const ShotClose: React.FC<any> = ({ t, len, p }) => {
  const mode = p.mode ?? 'determined';
  const d = CLOSE_DEF[mode] ?? CLOSE_DEF.determined;
  const scale = 3.05;
  const baseX = (d.keys[0][1].x as number) ?? 960;
  const baseY = ((d.keys[0][1].y as number) ?? 1010) + (mode === 'snap' ? 44 : 0);
  const keys: CineKey[] = K(len, d.keys.map(([q, k]) => [q, { x: baseX, y: baseY, scale, yaw: 0.06, tilt: 0, armL: { a: 26, b: -30 }, armR: { a: 28, b: -30 }, ...k }]));
  const live = livePose(t, keys);
  const pose: any = { ...live, ...liveFace(t, F(len, d.face)) };
  // eyes drift down and the lids close
  const q = t / Math.max(1, len);
  const lid = d.lid ?? 0;
  const lid2 = d.lid2 ?? lid;
  const lidOpen = mode === 'sorry' || mode === 'giveup' || mode === 'calm' || mode === 'wheeze' ? 1 - 0.75 * lid : 1 - lid;
  const eyeWorld = (side: -1 | 1) => ({ x: pose.x + (side * 21 + pose.yaw * 22) * scale, y: pose.y + (-180) * scale * (1 - 0) });
  const t0 = d.tears ? d.tears : 0;
  return (
    <CineStage t={t} len={len} p={{ flakes: 0, ...p }}>
      <g transform={liveCam(t, len, 960, 470, 1.0, 1.05, 4)}>
        <PocketPlate t={t} beam={1 + (d.wet ?? 0)} dark={0.75} />
        <Beam x1={1500} y1={60} x2={1040} y2={520} t={t} o={0.55} w={120} />
        {/* shoulders and parka filling the bottom of the frame */}
        <CineActor pose={pose} look={CAST.dad} shadow={0} />
        {/* wet sheen on the shoulders when he is soaked */}
        {d.wet ? (
          <g opacity={d.wet}>
            <ellipse cx={pose.x - 210} cy={pose.y - 140} rx={120} ry={40} fill="#9FE2FF" opacity={0.2} />
            <ellipse cx={pose.x + 220} cy={pose.y - 130} rx={130} ry={44} fill="#9FE2FF" opacity={0.18} />
          </g>
        ) : null}
        {/* eyelids: a skin-tone shutter + a closed-lid line */}
        {[(-1 as const), (1 as const)].map((side) => {
          const e = eyeWorld(side);
          const closed = side < 0 ? lidOpen < 0.35 : lidOpen < 0.35 || lid > 0.2;
          if (!closed) return null;
          return (
            <g key={side}>
              <ellipse cx={e.x} cy={e.y} rx={15 * scale} ry={18 * scale} fill={CAST.dad.skin} />
              <path d={`M ${e.x - 13 * scale} ${e.y + 2} Q ${e.x} ${e.y + 9 * scale * (0.5 + (side < 0 ? lid : lid2) * 0.4)} ${e.x + 13 * scale} ${e.y + 2}`} stroke="#F4F1E8" strokeWidth={5 * scale * 0.42} fill="none" strokeLinecap="round" />
            </g>
          );
        })}
        {/* tears: starting at the eye rim, running down the cheek, catching the cold light */}
        {t0 > 0 || d.at ? (
          <g>
            {[(-1 as const), (1 as const)].map((side) => {
              const e = eyeWorld(side);
              const drops: [number, number][] = d.at ?? [[0.1, 0.6]];
              return drops.map(([at, reach], k) => {
                const qq = (q - at) * 1.5;
                if (qq <= 0) return null;
                const run = clamp(qq) * reach * 220;
                const x = e.x + (side * 16 + Math.sin(qq * 6 + k) * 4) * 1;
                const y0 = e.y + 56;
                return (
                  <g key={`${side}${k}`}>
                    <ellipse cx={x} cy={y0 + 12} rx={9} ry={12} fill="#BFE9FF" opacity={0.85 * clamp(1 - qq * 0.4)} />
                    <path d={`M ${x} ${y0} L ${x + Math.sin(qq * 7 + k) * 5} ${y0 + run}`} stroke="#BFE9FF" strokeWidth={9} strokeLinecap="round" opacity={t0 * 0.8} />
                    <ellipse cx={x + Math.sin(qq * 7 + k) * 5} cy={y0 + run + 10} rx={10} ry={13} fill="#DFF5FF" opacity={t0 * clamp(1 - qq * 0.3)} />
                    <ellipse cx={x + Math.sin(qq * 7 + k) * 5 - 3} cy={y0 + run + 6} rx={3} ry={4} fill="#FFFFFF" opacity={t0 * 0.9} />
                  </g>
                );
              });
            })}
          </g>
        ) : null}
        {/* wheeze: a weak breath curling out, no sound */}
        {mode === 'wheeze' ? (
          <g opacity={clamp((t - len * 0.2) / 6) * clamp((len - t) / 8)}>
            {[0, 1, 2].map((i) => {
              const qq = mod(t * 0.045 + i * 0.33, 1);
              return <ellipse key={i} cx={pose.x - 110 - qq * 120} cy={pose.y - 110 - qq * 80} rx={40 + qq * 70} ry={20 + qq * 30} fill="#DCEEFF" opacity={(1 - qq) * 0.35} />;
            })}
            <text x={330} y={300} fontFamily="Bricolage Grotesque, sans-serif" fontWeight={800} fontSize={40} fill="#9FC3E2" opacity={0.7}>...</text>
          </g>
        ) : null}
        <Breath x={pose.x - 110} y={pose.y - 170} t={t} o={0.6} />
      </g>
    </CineStage>
  );
};

// ================================================================================================
// CAVE — the pocket acting scene. One lit pocket, one actor, mode-driven staging + one physical beat each.
type CaveCfg = {
  keys: [number, Partial<any>][];
  face: [number, Expr][];
  x?: number; y?: number; s?: number; yaw?: number;
  beam?: number; dark?: number; slow?: boolean; shiver?: number;
  slab?: number;       // ceiling slab drop in px (sag / pinch)
  arcs?: boolean;      // vibration arcs + dust trickle (rumble / creak)
  drops?: number;      // meltwater drips (drip / wet / drain)
  crackLight?: number; // bright crack of daylight (beam / focus / crawl)
  wet?: number;
  glove?: boolean;     // close on the hands pulling a glove (glove)
  door?: boolean;      // door frame he pushes on (push)
  dim?: number;        // final darkening (still)
  red?: number;
};

const CAVE: Record<string, CaveCfg> = {
  push: { door: true, beam: 0.85, dark: 0.6, keys: [[0, { x: 1052, y: 892, scale: 2.1, yaw: 0.45, tilt: 14, armL: { a: 28, b: -30 }, armR: { a: 98, b: -26 }, headTilt: 6, expr: 'worried', look: 0.6 }], [0.2, { y: 900, tilt: 24, x: 1078, armR: { a: 104, b: -18 }, headTilt: 10 }], [0.45, { tilt: 14, x: 1052, armR: { a: 92, b: -34 } }], [0.62, { y: 902, tilt: 26, x: 1082, armR: { a: 104, b: -16 }, headTilt: 12, expr: 'shock' }], [1, { tilt: 16, x: 1056, armR: { a: 96, b: -28 }, expr: 'tired', headTilt: 8 }]], face: [[0, 'worried'], [0.6, 'shock'], [0.85, 'tired']] },
  shiver: { beam: 0.7, dark: 0.9, shiver: 1, keys: [[0, { armL: { a: 52, b: -128 }, armR: { a: 54, b: -130 }, headTilt: 12, tilt: 4, expr: 'worried', look: 0 }], [0.5, { headTilt: 16, tilt: 6 }], [1, { headTilt: 10, tilt: 3, expr: 'tired' }]], face: [[0, 'worried'], [0.7, 'tired']] },
  creak: { beam: 0.8, dark: 0.85, arcs: true, keys: [[0, { armL: { a: 36, b: -60 }, armR: { a: 38, b: -60 }, headTilt: 4, look: 0, expr: 'worried' }], [0.3, { headTilt: -16, look: 0.1, expr: 'shock' }], [0.72, { headTilt: -20, look: 0.2, expr: 'worried' }], [1, { headTilt: -12, look: 0.15 }]], face: [[0, 'worried'], [0.28, 'shock'], [0.72, 'worried']] },
  pocket: { beam: 0.85, dark: 0.8, keys: [[0, { armL: { a: 34, b: -70 }, armR: { a: 34, b: -70 }, headTilt: 12, look: -0.1, expr: 'tired' }], [0.3, { armR: { a: 62, b: -110 }, headTilt: 14, expr: 'worried' }], [0.55, { armR: { a: 50, b: -140 }, headTilt: 10, expr: 'oops' }], [0.8, { armR: { a: 78, b: -120 }, headTilt: 4, look: 0.2, expr: 'worried' }], [1, { armR: { a: 86, b: -112 }, headTilt: 2 }]], face: [[0, 'tired'], [0.3, 'worried'], [0.55, 'oops'], [0.78, 'worried']] },
  trying: { beam: 0.75, dark: 0.9, shiver: 0.5, keys: [[0, { headTilt: 20, tilt: 5, armL: { a: 34, b: -80 }, armR: { a: 36, b: -80 }, expr: 'tired', look: -0.1 }], [0.35, { headTilt: 24, tilt: 7 }], [0.65, { headTilt: 12, tilt: 3, expr: 'worried' }], [1, { headTilt: 18, tilt: 5, expr: 'tired' }]], face: [[0, 'tired'], [0.6, 'worried'], [0.85, 'tired']] },
  rumble: { beam: 0.8, dark: 0.85, arcs: true, keys: [[0, { armL: { a: 34, b: -60 }, armR: { a: 36, b: -60 }, headTilt: 6, look: 0.1, expr: 'worried' }], [0.3, { headTilt: -14, look: 0.2, expr: 'shock' }], [0.7, { headTilt: -18, look: 0.3 }], [1, { headTilt: -10, yaw: 0.25, look: 0.35 }]], face: [[0, 'worried'], [0.28, 'shock'], [0.7, 'worried']] },
  beam: { beam: 1.25, dark: 0.5, crackLight: 1, keys: [[0, { armL: { a: 30, b: -40 }, armR: { a: 32, b: -40 }, headTilt: 16, look: 0.2, expr: 'tired' }], [0.3, { headTilt: 4, look: 0.5, expr: 'worried' }], [0.55, { headTilt: -8, look: 0.6, expr: 'oops', armL: { a: 70, b: -110 }, armR: { a: 40, b: -50 } }], [0.8, { headTilt: -10, look: 0.6, expr: 'worried' }], [1, { headTilt: -6, look: 0.55 }]], face: [[0, 'tired'], [0.3, 'worried'], [0.55, 'oops'], [0.8, 'worried']] },
  drip: { beam: 0.9, dark: 0.7, drops: 1, keys: [[0, { armL: { a: 34, b: -70 }, armR: { a: 36, b: -70 }, headTilt: 6, look: 0.1, expr: 'tired' }], [0.25, { headTilt: -6, tilt: -3, expr: 'shock', armR: { a: 90, b: -150 } }], [0.45, { headTilt: 8, tilt: 3, expr: 'worried', armR: { a: 70, b: -120 } }], [0.65, { headTilt: -4, tilt: -2, expr: 'oops', armL: { a: 80, b: -140 } }], [0.85, { headTilt: 10, tilt: 3, expr: 'worried' }], [1, { headTilt: 6, shiver: 1 }]], face: [[0, 'tired'], [0.25, 'shock'], [0.45, 'worried'], [0.65, 'oops'], [0.85, 'worried']] },
  wet: { beam: 0.8, dark: 0.75, drops: 0.6, wet: 1, keys: [[0, { armL: { a: 40, b: -80 }, armR: { a: 42, b: -80 }, headTilt: 12, look: -0.1, expr: 'tired' }], [0.35, { headTilt: 22, look: -0.2, armL: { a: 60, b: -96 }, armR: { a: 58, b: -98 } }], [0.7, { headTilt: 18, tilt: 4, armL: { a: 70, b: -110 } }], [1, { headTilt: 12, tilt: 2 }]], face: [[0, 'tired'], [0.4, 'worried'], [0.9, 'tired']] },
  drain: { beam: 0.6, dark: 0.95, drops: 0.4, wet: 1, shiver: 0.7, keys: [[0, { armL: { a: 40, b: -80 }, armR: { a: 42, b: -80 }, headTilt: 14, expr: 'tired' }], [0.4, { headTilt: 20, tilt: 5, armL: { a: 30, b: -50 }, armR: { a: 30, b: -50 } }], [1, { headTilt: 26, tilt: 8, y: 905, expr: 'tired' }]], face: [[0, 'worried'], [0.3, 'tired'], [1, 'tired']] },
  climb: { beam: 1.15, dark: 0.55, crackLight: 0.8, keys: [[0, { x: 900, y: 880, armL: { a: 130, b: -20 }, armR: { a: 132, b: -18 }, headTilt: -12, tilt: -4, look: 0.5, expr: 'worried' }], [0.3, { y: 840, x: 930, armL: { a: 150, b: -8 }, armR: { a: 110, b: -60 }, tilt: -8, expr: 'tired' }], [0.55, { y: 820, x: 960, armR: { a: 150, b: -8 }, armL: { a: 104, b: -70 }, tilt: -10, headTilt: -14, expr: 'worried' }], [0.8, { y: 800, x: 980, armL: { a: 152, b: -6 }, armR: { a: 140, b: -20 }, expr: 'tired' }], [1, { y: 806, x: 984, headTilt: -8, expr: 'worried' }]], face: [[0, 'worried'], [0.35, 'tired'], [0.6, 'worried'], [0.85, 'tired']] },
  sag: { beam: 1.0, dark: 0.6, crackLight: 0.6, slab: 46, arcs: true, keys: [[0, { x: 960, y: 880, armL: { a: 120, b: -30 }, armR: { a: 124, b: -28 }, headTilt: -16, look: 0.4, expr: 'shock', tilt: -3 }], [0.4, { armL: { a: 150, b: -14 }, armR: { a: 152, b: -12 }, headTilt: -18, tilt: -6, expr: 'worried' }], [0.75, { y: 892, headTilt: -10, armL: { a: 138, b: -22 }, armR: { a: 140, b: -20 } }], [1, { y: 896, headTilt: -6, expr: 'worried' }]], face: [[0, 'worried'], [0.15, 'shock'], [0.5, 'worried']] },
  pinch: { beam: 0.85, dark: 0.7, crackLight: 0.4, slab: 86, arcs: true, red: 0.3, keys: [[0, { x: 960, y: 896, armL: { a: 150, b: -10 }, armR: { a: 152, b: -10 }, headTilt: 6, tilt: 3, look: 0, expr: 'shock' }], [0.35, { y: 912, armL: { a: 158, b: -6 }, armR: { a: 160, b: -6 }, tilt: 8, headTilt: 10, expr: 'worried' }], [0.7, { tilt: 4, headTilt: 2, expr: 'shock' }], [1, { tilt: 8, headTilt: 8, expr: 'worried' }]], face: [[0, 'shock'], [0.3, 'worried'], [0.7, 'shock'], [0.85, 'worried']] },
  drop: { beam: 0.7, dark: 0.9, slab: 80, keys: [[0, { x: 960, y: 892, armL: { a: 140, b: -24 }, armR: { a: 142, b: -22 }, headTilt: -6, look: 0.4, expr: 'tired' }], [0.3, { y: 900, armL: { a: 60, b: -60 }, armR: { a: 62, b: -60 }, headTilt: 8, tilt: 4, expr: 'worried' }], [0.65, { y: 910, tilt: 8, headTilt: 16, armL: { a: 34, b: -40 }, armR: { a: 36, b: -40 }, expr: 'tired' }], [1, { y: 912, tilt: 10, headTilt: 20 }]], face: [[0, 'tired'], [0.3, 'worried'], [0.7, 'tired']] },
  slump: { beam: 0.55, dark: 1, slab: 70, keys: [[0, { x: 960, y: 900, tilt: 10, headTilt: 18, armL: { a: 30, b: -40 }, armR: { a: 32, b: -40 }, expr: 'tired', look: 0 }], [0.4, { tilt: 16, x: 990, headTilt: 26, armL: { a: 22, b: -20 }, armR: { a: 24, b: -24 } }], [1, { tilt: 20, x: 1004, headTilt: 30, armL: { a: 18, b: -14 }, armR: { a: 20, b: -16 } }]], face: [[0, 'worried'], [0.3, 'tired']] },
  still: { beam: 0.3, dark: 1, dim: 1, slab: 70, keys: [[0, { x: 1004, y: 900, tilt: 20, headTilt: 30, armL: { a: 18, b: -14 }, armR: { a: 20, b: -16 }, expr: 'tired', look: 0 }], [1, { x: 1004, y: 901, tilt: 20, headTilt: 31 }]], face: [[0, 'tired'], [1, 'tired']] },
  slow: { beam: 0.45, dark: 1, slab: 70, slow: true, shiver: 1, keys: [[0, { x: 1004, y: 900, tilt: 20, headTilt: 30, armL: { a: 18, b: -14 }, armR: { a: 20, b: -16 }, expr: 'tired' }], [1, { x: 1004, y: 902, tilt: 21, headTilt: 32 }]], face: [[0, 'tired'], [1, 'tired']] },
  glove: { beam: 0.6, dark: 1, glove: true, slab: 70, keys: [[0, { x: 960, y: 900, scale: 2.1, armL: { a: 44, b: -60 }, armR: { a: 46, b: -60 }, headTilt: 22, expr: 'tired' }], [1, { headTilt: 24 }]], face: [[0, 'tired'], [1, 'tired']] },
  pushup: { beam: 0.75, dark: 0.95, slab: 60, keys: [[0, { x: 1000, y: 902, tilt: 20, headTilt: 28, armL: { a: 24, b: -24 }, armR: { a: 26, b: -26 }, expr: 'tired' }], [0.25, { tilt: 14, headTilt: 14, armL: { a: 54, b: -70 }, armR: { a: 56, b: -70 }, expr: 'worried' }], [0.6, { tilt: 4, headTilt: 0, y: 878, armL: { a: 40, b: -40 }, armR: { a: 42, b: -40 }, expr: 'neutral' }], [1, { tilt: -2, headTilt: -4, y: 866, x: 960, armL: { a: 34, b: -40 }, armR: { a: 36, b: -40 }, expr: 'neutral' }]], face: [[0, 'tired'], [0.3, 'worried'], [0.65, 'neutral']] },
  focus: { beam: 1.0, dark: 0.75, crackLight: 0.9, slab: 40, keys: [[0, { x: 960, y: 876, tilt: 4, headTilt: 10, look: 0.2, armL: { a: 32, b: -40 }, armR: { a: 34, b: -40 }, expr: 'neutral', yaw: 0.1 }], [0.4, { headTilt: -4, look: 0.55, tilt: 0, expr: 'neutral', yaw: 0.32 }], [0.7, { headTilt: -8, look: 0.62, yaw: 0.4, armL: { a: 64, b: -40 }, armR: { a: 40, b: -44 } }], [1, { headTilt: -8, look: 0.62, yaw: 0.4, armL: { a: 104, b: -20 }, armR: { a: 58, b: -40 }, tilt: 8, x: 980 }]], face: [[0, 'neutral'], [1, 'neutral']] },
  crawl: { beam: 1.0, dark: 0.7, crackLight: 0.9, slab: 30, keys: [[0, { x: 780, y: 900, tilt: 34, yaw: 0.3, headTilt: -10, look: 0.5, armL: { a: 118, b: -20 }, armR: { a: 70, b: -70 }, expr: 'worried' }], [0.3, { x: 860, tilt: 38, armR: { a: 122, b: -18 }, armL: { a: 64, b: -74 }, y: 906 }], [0.6, { x: 950, tilt: 34, armL: { a: 124, b: -16 }, armR: { a: 62, b: -76 }, y: 900 }], [0.85, { x: 1020, tilt: 38, armR: { a: 126, b: -14 }, armL: { a: 70, b: -70 }, y: 906, expr: 'tired' }], [1, { x: 1050, tilt: 36, expr: 'tired' }]], face: [[0, 'worried'], [0.7, 'tired']] },
};

export const ShotCave: React.FC<any> = ({ t, len, p }) => {
  const mode = p.mode ?? 'shiver';
  const c = CAVE[mode] ?? CAVE.shiver;
  const q = clamp(t / Math.max(1, len));
  const scale = c.s ?? 2.05;
  const baseX = c.x ?? 900, baseY = c.y ?? 880;
  const keys: CineKey[] = K(len, c.keys.map(([qq, k]) => [qq, { x: baseX, y: baseY, scale, yaw: 0.05, tilt: 0, armL: { a: 34, b: -60 }, armR: { a: 36, b: -60 }, headTilt: 0, look: 0, ...k }]));
  let pose: any = { ...livePose(t, keys), ...liveFace(t, F(len, c.face)) };
  const sh = c.shiver ? (c.slow ? 1 - clamp(t / (len * 0.8)) : 1) : 0;
  if (sh > 0) pose = shiverPose(pose, sh, t);
  const slab = c.slab ? c.slab * (mode === 'sag' ? easeInOut(clamp(t / (len * 0.7))) : mode === 'pinch' ? 0.76 + 0.24 * easeInOut(clamp(t / (len * 0.6))) : 1) : 0;
  const dark = c.dark ?? 0.7;
  const beamO = c.beam ?? 0.85;
  const extra: any = (c as any).shiver && !c.shiver ? { x: (pose.x as number) + Math.sin(t * 2.3) * 2 * (c as any).shiver, headTilt: pose.headTilt + Math.sin(t * 2) * 1.6 * (c as any).shiver } : {};
  if (c.drops) {
    const dripHit = Math.max(0, Math.sin(t * 0.26));
    if (mode === 'drip') pose.x = pose.x + Math.sin(t * 2.3) * dripHit * 2;
  }
  return (
    <CineStage t={t} len={len} p={{ ...p, weather: 'night', flakes: 0 }}>
      <g transform={liveCam(t, len, 960, 480, 1.0, 1.05, 5)}>
        <PocketPlate t={t} beam={beamO} dark={dark} />
        {c.crackLight ? (
          <g style={{ mixBlendMode: 'screen' }} opacity={c.crackLight}>
            <path d="M 1500 40 L 1660 40 L 1330 300 L 1200 300 Z" fill="#FFF1CE" opacity={0.3} filter="url(#cineSoft)" />
            <path d="M 1548 40 L 1604 40 L 1290 286 L 1240 286 Z" fill="#FFF6DC" opacity={0.72} />
            <ellipse cx={1240} cy={320} rx={200} ry={90} fill="url(#cineLamp)" opacity={0.5} />
            {Array.from({ length: 14 }, (_, i) => {
              const qq = mod(t * 0.02 + i * 0.17, 1);
              return <circle key={i} cx={1270 + Math.sin(qq * 5 + i) * 50 + qq * 60} cy={250 + qq * 360} r={2.5 + rnd(551, i) * 3} fill="#FFF6DC" opacity={0.8 * (1 - qq * 0.5)} />;
            })}
          </g>
        ) : null}
        {/* the bent door frame he throws his shoulder against */}
        {c.door ? (
          <g transform="rotate(7 1380 560)">
            <path d="M 1280 -40 L 1400 -40 L 1460 1000 L 1320 1000 Z" fill="#5F7690" stroke="#070A12" strokeWidth={9} />
            <path d="M 1310 -40 L 1338 -40 L 1392 1000 L 1356 1000 Z" fill="#9DB4CC" opacity={0.45} />
            <path d="M 1340 300 L 1440 360 M 1356 610 L 1450 670" stroke="#070A12" strokeWidth={6} opacity={0.6} />
          </g>
        ) : null}
        {/* the sagging ceiling slab of wet snow over him */}
        {c.slab ? (
          <g transform={`translate(0 ${slab})`}>
            <path d="M 520 -200 L 1420 -200 Q 1406 74 1290 128 Q 1150 178 972 178 Q 800 176 676 118 Q 576 66 520 -200 Z" fill="url(#cineSnow)" opacity={0.94} />
            <path d="M 520 -200 L 1420 -200 Q 1406 74 1290 128 Q 1150 178 972 178 Q 800 176 676 118 Q 576 66 520 -200 Z" fill="#24527E" opacity={0.3} />
            <path d="M 560 -60 Q 700 66 840 124 Q 990 164 1130 142 Q 1260 110 1370 10" stroke="#E6F4FF" strokeWidth={7} fill="none" opacity={0.55} />
            {Array.from({ length: 20 }, (_, i) => {
              const gx = 590 + rnd(561, i) * 760, gy = -40 + rnd(563, i) * (150 - Math.abs(gx - 970) * 0.12), s = 7 + rnd(565, i) * 11;
              return <path key={i} d={`M ${gx} ${gy - s} l ${s} ${s * 0.7} l ${-s * 0.4} ${s} l ${-s} ${-s * 0.3} Z`} fill={i % 2 ? '#F2FAFF' : '#9FC6E8'} opacity={0.36} />;
            })}
            {c.arcs ? Array.from({ length: 10 }, (_, i) => {
              const qq = mod(t * 0.05 + i * 0.1, 1);
              return <circle key={i} cx={640 + rnd(571, i) * 680} cy={110 + qq * 260} r={2.5 + rnd(573, i) * 4} fill="#DCEEFF" opacity={0.8 * (1 - qq)} />;
            }) : null}
          </g>
        ) : null}
        {/* rumble / creak arcs in the ceiling and shaking dust */}
        {c.arcs ? (
          <g fill="none" stroke="#9FD0F5" strokeWidth={6} strokeLinecap="round">
            {[0, 1, 2].map((i) => {
              const qq = mod(t * 0.07 + i * 0.33, 1);
              return <path key={i} d={`M ${620 - qq * 60} ${252 - qq * 40} q 120 ${-54 - qq * 24} 240 0 q 120 ${54 + qq * 24} 240 0`} opacity={(1 - qq) * 0.7} />;
            })}
            {Array.from({ length: 14 }, (_, i) => {
              const qq = mod(t * 0.04 + i * 0.11, 1);
              return <circle key={`d${i}`} cx={560 + rnd(581, i) * 820} cy={240 + qq * qq * 420} r={2 + rnd(583, i) * 3} fill="#DCEEFF" opacity={0.7 * (1 - qq)} stroke="none" />;
            })}
          </g>
        ) : null}
        {/* the pocket he reaches into: a folded paper corner appears in his hand */}
        {mode === 'pocket' ? (
          <g opacity={clamp((t - len * 0.52) / 8)} transform={`translate(${pose.x + 120} ${pose.y - 250}) rotate(14)`}>
            <rect x={-40} y={-28} width={80} height={56} rx={4} fill="#F3E8D2" stroke="#4A372D" strokeWidth={5} />
            <path d="M -24 -8 H 26 M -24 8 H 14" stroke="#7A6A55" strokeWidth={4} opacity={0.7} />
          </g>
        ) : null}
        {/* meltwater drops falling onto his neck and shoulder */}
        {c.drops ? (
          <g>
            {Array.from({ length: 5 }, (_, i) => {
              const qq = mod(t * (0.045 + i * 0.006) + i * 0.21, 1);
              const dx = pose.x - 140 + i * 74 + Math.sin(i * 2.1) * 18;
              const dy = 150 + qq * qq * (pose.y - 330);
              return (
                <g key={i} opacity={c.drops}>
                  <path d={`M ${dx} ${dy - 26} Q ${dx + 12} ${dy} ${dx} ${dy + 8} Q ${dx - 12} ${dy} ${dx} ${dy - 26} Z`} fill="#BFE9FF" />
                  <ellipse cx={dx} cy={dy + 10} rx={18 + (1 - qq) * 10} ry={5} fill="none" stroke="#BFE9FF" strokeWidth={3} opacity={clamp((qq - 0.9) * 10)} />
                </g>
              );
            })}
          </g>
        ) : null}
        {/* the actor (the glove beat is a hands-only insert, so he sits out) */}
        {!c.glove ? <CineActor pose={{ ...pose, ...extra }} look={CAST.dad} /> : null}
        {c.wet ? (
          <g opacity={c.wet * 0.9}>
            <ellipse cx={pose.x - 120} cy={pose.y - 210} rx={90} ry={130} fill="#9FE2FF" opacity={0.16} />
            <ellipse cx={pose.x + 130} cy={pose.y - 210} rx={90} ry={130} fill="#9FE2FF" opacity={0.14} />
          </g>
        ) : null}
        {/* glove beat: insert on his stiff hands hauling the left glove off, one finger at a time */}
        {c.glove ? (
          <g>
            <rect width={1920} height={960} fill="#050C18" opacity={0.62} />
            <ellipse cx={960} cy={520} rx={640} ry={460} fill="url(#cineLamp)" opacity={0.3} />
            {/* parka sleeves coming in from the lower corners */}
            <path d="M 250 1040 Q 470 800 760 690" stroke="#3D6656" strokeWidth={170} fill="none" strokeLinecap="round" />
            <path d="M 1670 1040 Q 1450 800 1160 690" stroke="#3D6656" strokeWidth={170} fill="none" strokeLinecap="round" />
            <path d="M 250 1040 Q 470 800 760 690" stroke="#5C8A77" strokeWidth={26} fill="none" strokeLinecap="round" opacity={0.45} />
            <path d="M 1670 1040 Q 1450 800 1160 690" stroke="#5C8A77" strokeWidth={26} fill="none" strokeLinecap="round" opacity={0.45} />
            {/* the bare hand being freed, pale and shaking in the cold */}
            <g transform={`translate(${1010 + Math.sin(t * 0.2) * 8} ${540 - 8 * Math.sin(t * 0.13)})`}>
              <CineHand x={0} y={0} a={-58} s={2.7} glove="#D79A7E" open={0.55 + 0.2 * Math.sin(t * 0.2)} />
            </g>
            {/* the dark left glove, still on, gripping and peeling the cuff back */}
            <g transform={`translate(${830 + Math.sin(t * 0.16) * 10} ${560 + Math.sin(t * 0.13) * 6})`}>
              <CineHand x={0} y={0} a={60} s={2.9} glove="#3A3040" open={0.25 + 0.2 * Math.sin(t * 0.16)} />
            </g>
            {/* the stripped glove cuff stuck at the wrist */}
            <path d={`M 1010 760 Q 1040 ${730 + Math.sin(t * 0.2) * 8} 1090 742`} stroke="#3A3040" strokeWidth={44} fill="none" strokeLinecap="round" />
            <path d={`M 1010 760 Q 1040 ${730 + Math.sin(t * 0.2) * 8} 1090 742`} stroke="#0A0C14" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.6} />
            <text x={960} y={250} textAnchor="middle" fontFamily="Bahnschrift, sans-serif" fontSize={24} letterSpacing={6} fill="#FFE6A4">LEFT GLOVE</text>
            <text x={960} y={296} textAnchor="middle" fontFamily="Bricolage Grotesque, sans-serif" fontWeight={800} fontSize={38} fill="#EAF3FF">STUCK TO THE SKIN</text>
          </g>
        ) : null}
        {/* cold red vignette warning for the pinch */}
        {c.red ? <rect width={1920} height={960} fill="#FF5A3C" opacity={c.red * (0.35 + 0.25 * Math.sin(t * 0.3))} style={{ mixBlendMode: 'multiply' }} /> : null}
        {/* the pocket dims and holds still */}
        {c.dim ? <rect width={1920} height={960} fill="#040912" opacity={c.dim * clamp(t / (len * 0.6)) * 0.6} /> : null}
        <Breath x={pose.x - 80} y={pose.y - 160} t={t} o={0.7} />
      </g>
    </CineStage>
  );
};

// ================================================================================================
// GAP — the tight space between the car's side and the rock wall. Seven modes tell the whole escape.
const GapBackdrop: React.FC<{ t: number; snowLevel: number; light?: number }> = ({ t, snowLevel, light = 1 }) => (
  <g>
    <rect width={1920} height={960} fill="#07111F" />
    {/* the rock wall on the left */}
    <path d="M -60 -40 L 470 -40 Q 560 160 500 380 Q 580 560 520 760 L 560 1000 L -60 1000 Z" fill="#232B3A" />
    <path d="M 60 -40 L 330 -40 Q 420 200 360 420 Q 440 620 380 800 L 420 1000 L 60 1000 Z" fill="#33303A" opacity={0.85} />
    <path d="M 150 120 Q 300 180 260 330 M 110 520 Q 280 580 240 720 M 330 620 Q 420 700 380 860" stroke="#121722" strokeWidth={10} fill="none" opacity={0.7} />
    <path d="M 120 90 Q 220 120 300 96" stroke="#6E7E96" strokeWidth={8} fill="none" opacity={0.35} />
    {/* snow crust on the rock ledge */}
    <path d="M -60 -40 L 470 -40 Q 520 60 496 150 Q 380 110 300 150 Q 180 100 -60 170 Z" fill="#A9CBE6" opacity={0.5} />
    {/* the car's side on the right: red door, window frame, side step, wheel arch */}
    <g>
      <path d="M 1240 -40 L 1980 -40 L 1980 1000 L 1160 1000 L 1200 760 L 1230 420 Z" fill="#8E3A40" />
      <path d="M 1260 60 L 1760 40 L 1740 300 L 1250 330 Z" fill="#0D1E36" stroke="#070A12" strokeWidth={14} />
      <path d="M 1280 80 L 1740 62 L 1724 280 L 1272 306 Z" fill="#2B5A86" opacity={0.6} />
      <Snow t={t} n={40} seed={7} wind={1.3} w={440} h={280} streaks o={0.5} />
      <path d="M 1230 420 L 1980 400" stroke="#070A12" strokeWidth={10} opacity={0.7} />
      <path d="M 1240 440 L 1980 420" stroke="#E08A72" strokeWidth={8} opacity={0.55} />
      <rect x={1500} y={520} width={110} height={26} rx={8} fill="#24304A" opacity={0.85} />
      {/* side step running along the bottom */}
      <path d="M 1120 800 L 1980 786 L 1980 846 L 1100 860 Z" fill="#2A3346" stroke="#070A12" strokeWidth={9} />
      <path d="M 1130 812 L 1980 798" stroke="#9DB4CC" strokeWidth={5} opacity={0.55} />
      {/* wheel arch */}
      <path d="M 1500 1000 Q 1510 700 1700 690 Q 1900 700 1980 760 L 1980 1000 Z" fill="#0A0D16" />
      <circle cx={1730} cy={880} r={170} fill="#0D111B" stroke="#05070D" strokeWidth={12} />
      <circle cx={1730} cy={880} r={70} fill="#4E6078" opacity={0.7} />
    </g>
    {/* the dark gap shadow between wall and car */}
    <rect x={470} y={-40} width={120} height={1040} fill="#040A14" opacity={0.5} />
    {/* the snow floor of the gap, rising */}
    <path d={`M -60 1000 L -60 ${760 - snowLevel * 0.5} Q 300 ${720 - snowLevel} 620 ${700 - snowLevel * 0.8} Q 980 ${660 - snowLevel} 1320 ${700 - snowLevel * 0.7} L 1320 1000 Z`} fill="#3E6B98" />
    <path d={`M -60 ${760 - snowLevel * 0.5} Q 300 ${720 - snowLevel} 620 ${700 - snowLevel * 0.8} Q 980 ${660 - snowLevel} 1320 ${700 - snowLevel * 0.7}`} stroke="#DCEBF7" strokeWidth={8} fill="none" opacity={0.6} />
    <ellipse cx={860} cy={640} rx={520} ry={380} fill="url(#cineCool)" opacity={0.14 * light} />
  </g>
);

/** The folding seatbelt cutter: a small orange-handled hook knife with a recessed blade. */
const Cutter: React.FC<{ x: number; y: number; a: number; s?: number }> = ({ x, y, a, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
    <rect x={-16} y={-20} width={34} height={130} rx={12} fill="#E0762B" stroke="#070A12" strokeWidth={7} />
    <path d="M -16 26 L 18 26 M -16 46 L 18 46" stroke="#070A12" strokeWidth={4} opacity={0.5} />
    <path d="M -16 -20 Q -46 -44 -36 -84 Q -20 -108 6 -100 Q 26 -92 24 -62 L 6 -58 Q 4 -78 -12 -76 Q -24 -70 -18 -52 L -4 -38 Z" fill="#D7E2EC" stroke="#070A12" strokeWidth={7} strokeLinejoin="round" />
    <path d="M -14 -66 Q -8 -88 6 -82" stroke="#7C90A6" strokeWidth={5} fill="none" />
  </g>
);

export const ShotGap: React.FC<any> = ({ t, len, p }) => {
  const mode = p.mode ?? 'crawl';
  const q = clamp(t / Math.max(1, len));
  if (mode === 'break') {
    // close-up from inside the cab: the cracked side window, the flashlight smashing through, snow bursting in
    const hitT = 26;
    const hit = t >= hitT ? clamp((t - hitT) / 5) : 0;
    const wind = clamp((t - hitT - 6) / 26);
    return (
      <CineStage t={t} len={len} p={{ ...p, weather: 'night', flakes: 0 }}>
        <g transform={liveCam(t, len, 960, 480, 1.0, 1.06, 8)}>
          <rect width={1920} height={960} fill="#0A1120" />
          <rect x={0} y={0} width={1920} height={110} fill="#070B14" />
          {/* window opening */}
          <path d="M 240 190 L 1680 150 Q 1760 160 1764 250 L 1770 730 Q 1766 800 1680 810 L 320 830 Q 240 820 232 740 Z" fill="#0D1B33" stroke="#070A12" strokeWidth={20} />
          <g clipPath="url(#gapWin)">
            <defs><clipPath id="gapWin"><path d="M 262 212 L 1660 172 Q 1738 180 1742 258 L 1748 722 Q 1744 784 1670 792 L 336 808 Q 262 800 254 730 Z" /></clipPath></defs>
            <rect x={240} y={150} width={1540} height={700} fill="url(#cineSnow)" />
            {Array.from({ length: 50 }, (_, i) => <circle key={i} cx={260 + rnd(601, i) * 1500} cy={180 + rnd(603, i) * 650} r={20 + rnd(605, i) * 50} fill={i % 3 === 0 ? '#FFFFFF' : i % 3 === 1 ? '#C4DDF0' : '#7FAAD2'} opacity={0.5 + rnd(607, i) * 0.3} />)}
            {/* crack web left from the crash, centred where he strikes */}
            {Array.from({ length: 20 }, (_, i) => {
              const a = (i / 18) * Math.PI * 2 + rnd(611, i) * 0.3, r1 = 220 + rnd(613, i) * 260;
              return <path key={i} d={`M 980 470 L ${980 + Math.cos(a + 0.08) * r1 * 0.5} ${470 + Math.sin(a + 0.08) * r1 * 0.5} L ${980 + Math.cos(a - 0.04) * r1} ${470 + Math.sin(a - 0.04) * r1 * 0.84}`} stroke="#EAF6FF" strokeWidth={5} fill="none" opacity={1 - hit * 0.8} />;
            })}
            {/* the hole smashing outward and the snow wall bursting in */}
            {hit > 0 ? (
              <g>
                <path d={`M 980 470 l ${-120 - wind * 240} ${-90 - wind * 120} l ${90 - wind * 60} ${160 + wind * 80} l ${160 + wind * 160} ${-40 - wind * 20} l ${-70 + wind * 120} ${110 + wind * 120} l ${-90 - wind * 100} ${-90} Z`} fill="#050B16" opacity={hit} />
                {Array.from({ length: 26 }, (_, i) => {
                  const a = rnd(621, i) * Math.PI * 2, age = Math.max(0, t - hitT);
                  const x = 980 + Math.cos(a) * (120 + age * (5 + rnd(623, i) * 11));
                  const y = 470 + Math.sin(a) * (100 + age * (4 + rnd(625, i) * 9)) + 0.1 * age * age;
                  const s = 10 + rnd(627, i) * 26;
                  return <path key={i} d={`M ${x} ${y - s} l ${s} ${s * 0.8} l ${-s * 0.5} ${s} l ${-s} ${-s * 0.4} Z`} fill="#EAF6FF" opacity={clamp(1 - (t - hitT) / 34) * 0.9} transform={`rotate(${age * (6 + i % 7)} ${x} ${y})`} />;
                })}
                {/* powder pouring through */}
                {Array.from({ length: 34 }, (_, i) => {
                  const age = t - hitT - 6;
                  if (age < 0) return null;
                  const qq = clamp(age / 46);
                  const x = 960 + (rnd(631, i) - 0.5) * (260 + qq * 700) + Math.sin(age * 0.1 + i) * 24;
                  const y = 470 + (rnd(633, i) - 0.3) * (180 + qq * 360) + qq * 220;
                  return <circle key={`c${i}`} cx={x} cy={y} r={18 + qq * 46 + rnd(635, i) * 26} fill={i % 2 ? '#F3FAFF' : '#C4DDF0'} opacity={0.85} />;
                })}
              </g>
            ) : null}
          </g>
          <path d="M 262 212 L 1660 172 Q 1738 180 1742 258 L 1748 722 Q 1744 784 1670 792 L 336 808 Q 262 800 254 730 Z" fill="none" stroke="#33415C" strokeWidth={9} />
          {/* the flashlight swinging in from the right, locked to his fist */}
          <g transform={`translate(${lerp(1760, 1010, easeInOut(clamp(t / (hitT + 2)))) + (hit > 0 ? (t - hitT) * 3 : 0)} ${lerp(700, 480, easeInOut(clamp(t / (hitT + 2))))}) rotate(${lerp(-40, -18, clamp(t / hitT)) + (hit > 0 ? Math.sin(t * 0.8) * (1 - hit) * 8 : 0)})`}>
            <Tool x={0} y={0} a={0} s={1.9} />
            <ellipse cx={0} cy={30} rx={26} ry={30} fill="#3A3040" stroke="#070A12" strokeWidth={7} />
          </g>
          {hit > 0 && t < hitT + 16 ? <circle cx={980} cy={470} r={120 + (t - hitT) * 60} fill="url(#cineHeadlight)" opacity={clamp(1 - (t - hitT) / 16) * 0.9} style={{ mixBlendMode: 'screen' }} /> : null}
        </g>
      </CineStage>
    );
  }
  if (mode === 'liftboot') {
    // he hauls on his right knee, but the boot is packed solid in the snow crust
    const pull = 0.5 + 0.5 * Math.sin(t * 0.12);
    return (
      <CineStage t={t} len={len} p={{ ...p, weather: 'night', flakes: 0 }}>
        <g transform={liveCam(t, len, 960, 480, 1.0, 1.06, 5)}>
          <GapBackdrop t={t} snowLevel={150} />
          {/* close on the trapped boot: packed snow crust gripping the ankle */}
          <g transform="translate(920 560)">
            <ellipse cx={40} cy={190} rx={420} ry={90} fill="#0A1830" opacity={0.6} />
            {/* leg emerging from the snow */}
            <path d={`M -70 -340 L 110 -340 L 130 ${110 - pull * 26} L -90 ${110 - pull * 26} Z`} fill="#253243" stroke="#070A12" strokeWidth={10} />
            <path d={`M -60 -340 L 0 -340 L 10 ${100 - pull * 26} L -70 ${100 - pull * 26} Z`} fill="#3D566E" opacity={0.6} />
            {/* the boot */}
            <g transform={`translate(0 ${110 - pull * 26})`}>
              <path d="M -110 -10 L 150 -10 Q 210 0 250 60 Q 280 110 230 130 L -130 130 Q -150 90 -130 40 Z" fill="#5A3A2B" stroke="#070A12" strokeWidth={11} strokeLinejoin="round" />
              <path d="M -110 0 L 140 0" stroke="#B07A4A" strokeWidth={10} opacity={0.7} />
              <path d="M -130 118 L 236 118" stroke="#1B120D" strokeWidth={18} />
              {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${-60 + i * 66} -6 L ${-50 + i * 66} 30`} stroke="#F3E8D2" strokeWidth={7} opacity={0.8} />)}
            </g>
            {/* packed snow crust clamping over the boot */}
            <path d={`M -300 260 Q -220 120 -60 ${190 - pull * 16} Q 90 ${110 - pull * 10} 260 176 Q 380 196 470 270 L 470 470 L -300 470 Z`} fill="#BFDDF6" />
            <path d={`M -300 260 Q -220 120 -60 ${190 - pull * 16} Q 90 ${110 - pull * 10} 260 176 Q 380 196 470 270`} stroke="#F3FAFF" strokeWidth={10} fill="none" opacity={0.8} />
            {Array.from({ length: 16 }, (_, i) => <path key={i} d={`M ${-240 + rnd(641, i) * 640} ${230 + rnd(643, i) * 150} l 26 -14 l 20 12 l -14 20 Z`} fill="#7FAAD2" opacity={0.5} />)}
            {/* both gloved hands gripping the shin, pulling up */}
            <g transform={`translate(20 ${-150 - pull * 44})`}>
              <CineHand x={-120} y={40} a={-70} s={1.9} glove="#3A3040" open={0.15} />
              <CineHand x={140} y={40} a={70} s={1.9} glove="#3A3040" open={0.15} />
              <path d="M -190 140 Q -130 60 -70 70 M 210 140 Q 150 60 90 70" stroke="#3D6656" strokeWidth={70} fill="none" strokeLinecap="round" />
            </g>
          </g>
          <text x={960} y={238} textAnchor="middle" fontFamily="Bricolage Grotesque, sans-serif" fontWeight={800} fontSize={42} fill={pull > 0.6 ? '#FF8B6A' : '#FFE6A4'} opacity={0.95}>PULLING… NOT MOVING</text>
        </g>
      </CineStage>
    );
  }
  if (mode === 'cutter') {
    // he digs a folding seatbelt cutter out of his coat pocket and bends forward in the tight gap
    const out = easeInOut(clamp((t - 14) / 26));
    return (
      <CineStage t={t} len={len} p={{ ...p, weather: 'night', flakes: 0 }}>
        <g transform={liveCam(t, len, 960, 480, 1.0, 1.06, 5)}>
          <GapBackdrop t={t} snowLevel={170} />
          {/* light from the gap above */}
          <ellipse cx={860} cy={470} rx={560} ry={460} fill="url(#cineLamp)" opacity={0.26} />
          <CineActor pose={{ ...livePose(t, K(len, [
            [0, { x: 830, y: 880, scale: 1.95, yaw: 0.25, tilt: 6, armL: { a: 34, b: -70 }, armR: { a: 60, b: -118 }, headTilt: 16, expr: 'worried', look: 0.3 }],
            [0.35, { armR: { a: 46, b: -132 }, tilt: 12, headTilt: 20, expr: 'tired' }],
            [0.65, { armR: { a: 96, b: -104 }, tilt: 22, headTilt: 18, expr: 'worried' }],
            [1, { tilt: 34, y: 900, armR: { a: 74, b: -70 }, armL: { a: 66, b: -74 }, headTilt: 22 }],
          ])), ...liveFace(t, F(len, [[0, 'worried'], [0.35, 'tired'], [0.62, 'worried']])) }} look={CAST.dad} />
          {/* the cutter rising out of the coat pocket in his hand */}
          <g opacity={clamp((t - 12) / 10)} transform={`translate(${lerp(930, 1010, out)} ${lerp(640, 560, out)}) rotate(${lerp(70, 12, out)})`}>
            <Cutter x={0} y={0} a={0} s={1.25} />
          </g>
          <Breath x={920} y={620} t={t} o={0.6} />
        </g>
      </CineStage>
    );
  }
  // common staging for crawl / fill / chip / rest
  const snowLevel = mode === 'crawl' ? 250 : mode === 'fill' ? lerp(120, 340, easeInOut(clamp(t / (len - 10)))) : mode === 'chip' ? 300 : 300;
  if (mode === 'crawl') {
    // cross-section: he climbs out of the broken side window and drops into the gap; loose snow packs to his waist
    const out = easeInOut(clamp((t - 8) / (len * 0.5)));
    const drop = easeInOut(clamp((t - len * 0.5) / (len * 0.4)));
    const ax = lerp(1420, 900, out);
    const ay = lerp(330, 470, out) + drop * 170;
    return (
      <CineStage t={t} len={len} p={{ ...p, weather: 'night', flakes: 0 }}>
        <g transform={liveCam(t, len, 960, 480, 1.0, 1.06, 5)}>
          <GapBackdrop t={t} snowLevel={lerp(200, 290, drop)} />
          {/* the snow crust around the packed floor */}
          {Array.from({ length: 18 }, (_, i) => <path key={i} d={`M ${520 + rnd(651, i) * 700} ${720 + rnd(653, i) * 80} l 26 -14 l 20 12 l -14 20 Z`} fill="#9CC8EA" opacity={0.4} />)}
          <CineActor pose={{ ...livePose(t, K(len, [
            [0, { x: ax, y: ay, scale: 1.7, yaw: 0.5, tilt: 62, armL: { a: 120, b: -20 }, armR: { a: 70, b: -80 }, headTilt: 24, expr: 'worried', look: 0.4 }],
            [0.45, { tilt: 70, armL: { a: 136, b: -14 }, armR: { a: 84, b: -60 }, headTilt: 30 }],
            [0.6, { tilt: 18, y: Math.min(ay + 170, 700), armL: { a: 70, b: -60 }, armR: { a: 74, b: -60 }, headTilt: 6, expr: 'shock' }],
            [0.82, { tilt: 6, armL: { a: 46, b: -60 }, armR: { a: 48, b: -60 }, headTilt: 12, expr: 'worried' }],
            [1, { tilt: 4, armL: { a: 40, b: -50 }, armR: { a: 42, b: -50 }, headTilt: 16 }],
          ])), ...liveFace(t, F(len, [[0, 'worried'], [0.58, 'shock'], [0.8, 'worried']])) }} look={CAST.dad} />
          {/* loose powder pouring down after him */}
          {Array.from({ length: 26 }, (_, i) => {
            const qq = mod(t * (0.04 + (i % 5) * 0.008) + rnd(661, i), 1);
            const x = 760 + rnd(663, i) * 460 + Math.sin(t * 0.1 + i) * 20;
            return <circle key={i} cx={x} cy={280 + qq * qq * 460} r={6 + rnd(665, i) * 12} fill="#EAF5FF" opacity={0.8 * clamp((t - 6) / 20) * (1 - qq * 0.4)} />;
          })}
        </g>
      </CineStage>
    );
  }
  if (mode === 'fill') {
    const lvl = snowLevel;
    return (
      <CineStage t={t} len={len} p={{ ...p, weather: 'night', flakes: 0 }}>
        <g transform={liveCam(t, len, 960, 480, 1.0, 1.07, 6)}>
          <GapBackdrop t={t} snowLevel={lvl} />
          {/* snow pouring down from above, packing around his legs */}
          {Array.from({ length: 44 }, (_, i) => {
            const qq = mod(t * (0.05 + (i % 6) * 0.012) + rnd(671, i), 1);
            return <circle key={i} cx={520 + rnd(673, i) * 640 + Math.sin(qq * 6 + i) * 30} cy={-40 + qq * qq * (700 - lvl * 0.6)} r={20 + rnd(675, i) * 34} fill={i % 3 === 0 ? '#F3FAFF' : i % 3 === 1 ? '#C4DDF0' : '#8FB6DA'} opacity={0.85 * clamp((t - 2) / 12)} />;
          })}
          <CineActor pose={{ ...livePose(t, K(len, [
            [0, { x: 860, y: 700, scale: 1.85, yaw: 0.1, tilt: 0, armL: { a: 60, b: -112 }, armR: { a: 62, b: -110 }, headTilt: 16, look: 0, expr: 'shock' }],
            [0.35, { tilt: 8, y: 716, armL: { a: 84, b: -130 }, armR: { a: 86, b: -128 }, headTilt: 4 }],
            [0.7, { tilt: -4, armL: { a: 110, b: -70 }, armR: { a: 112, b: -68 }, headTilt: 10, expr: 'worried' }],
            [1, { tilt: 4, armL: { a: 70, b: -100 }, armR: { a: 72, b: -98 }, headTilt: 6 }],
          ])), ...liveFace(t, F(len, [[0, 'shock'], [0.4, 'worried']])) }} look={CAST.dad} />
          {/* the snow packing in over his knees, drawn in front of him */}
          <path d={`M 300 960 Q 380 ${lvl + 430} 640 ${lvl + 380} Q 880 ${lvl + 340} 1120 ${lvl + 390} Q 1300 ${lvl + 440} 1420 960 Z`} fill="#BFDDF6" />
          <path d={`M 300 960 Q 380 ${lvl + 430} 640 ${lvl + 380} Q 880 ${lvl + 340} 1120 ${lvl + 390} Q 1300 ${lvl + 440} 1420 960`} stroke="#F3FAFF" strokeWidth={9} fill="none" opacity={0.8} />
          {Array.from({ length: 18 }, (_, i) => <path key={i} d={`M ${360 + rnd(681, i) * 980} ${lvl + 430 + rnd(683, i) * 90} l 24 -12 l 18 10 l -12 18 Z`} fill="#7FAAD2" opacity={0.5} />)}
        </g>
      </CineStage>
    );
  }
  if (mode === 'chip') {
    // he bends low and hacks at the ice crust around his ankles with the cutter; chunks fly; boots pull free
    const free = clamp((t - (len - 44)) / 18);
    const strike = Math.max(0, Math.sin(t * 0.42));
    const j = { x: 880 + strike * 10, y: 640 + strike * 22 };
    return (
      <CineStage t={t} len={len} p={{ ...p, weather: 'night', flakes: 0 }}>
        <g transform={liveCam(t, len, 960, 480, 1.0, 1.06, 6)}>
          <GapBackdrop t={t} snowLevel={300} />
          <CineActor pose={{ ...livePose(t, K(len, [
            [0, { x: 900, y: 900, scale: 2.0, yaw: 0.2, tilt: 34, armL: { a: 70, b: -80 }, armR: { a: 84, b: -74 }, headTilt: 24, expr: 'worried', look: 0.2 }],
            [0.3, { armR: { a: 96 + strike * 12, b: -64 }, tilt: 38, headTilt: 28 }],
            [0.6, { armR: { a: 86 + strike * 14, b: -72 }, tilt: 36, headTilt: 26, expr: 'tired' }],
            [0.8, { armR: { a: 104, b: -52 }, tilt: 26, x: 880, y: 840, headTilt: 16, expr: 'shock' }],
            [1, { armR: { a: 60, b: -70 }, armL: { a: 60, b: -70 }, tilt: 12, x: 880, y: 790, headTilt: 8, expr: 'happy' }],
          ])), ...liveFace(t, F(len, [[0, 'worried'], [0.65, 'tired'], [0.8, 'shock'], [0.93, 'happy']])) }} look={CAST.dad} />
          {/* the cutter in his right hand, biting at the crust by his boots */}
          <g transform={`translate(${j.x + 150} ${752 + strike * 18}) rotate(${-16 + strike * 14})`}><Cutter x={0} y={0} a={0} s={1.35} /></g>
          {/* ice chunks flying off with each strike */}
          {Array.from({ length: 26 }, (_, i) => {
            const cyc = mod(t + (i % 5) * 3, 22);
            const a = -Math.PI * (0.15 + rnd(691, i) * 0.7);
            const v = 6 + rnd(693, i) * 11;
            const x = j.x + 150 + Math.cos(a) * v * cyc + (i % 2 ? 30 : -30);
            const y = 756 + Math.sin(a) * v * cyc + 0.42 * cyc * cyc;
            const s = 9 + rnd(695, i) * 15;
            return <path key={i} d={`M ${x} ${y - s} l ${s} ${s * 0.75} l ${-s * 0.5} ${s} l ${-s} ${-s * 0.4} Z`} fill={i % 3 ? '#EAF6FF' : '#9CC8EA'} opacity={clamp(1 - cyc / 22) * 0.95} transform={`rotate(${cyc * 26 + i * 30} ${x} ${y})`} />;
          })}
          {/* crack lines spreading through the crust at his feet */}
          {Array.from({ length: 8 }, (_, i) => {
            const grow = clamp((t - i * 8) / 20);
            const a = 0.2 + i * 0.34;
            return <path key={i} d={`M ${j.x + 90} 764 l ${Math.cos(a) * 150 * grow} ${Math.sin(a) * 44 * grow} l ${Math.cos(a + 0.3) * 60 * grow} ${Math.sin(a + 0.3) * 26 * grow}`} stroke="#07121F" strokeWidth={6} fill="none" opacity={0.75} strokeLinecap="round" />;
          })}
          {free > 0 ? <g opacity={free} transform={`translate(${j.x + 110} 690)`}><text textAnchor="middle" fontFamily="Bricolage Grotesque, sans-serif" fontWeight={800} fontSize={50} fill="#FFE6A4" stroke="#08121F" strokeWidth={7} paintOrder="stroke">BOOTS FREE</text></g> : null}
        </g>
      </CineStage>
    );
  }
  // rest: knees up on the car's side step, a tremor runs up the rock wall, a loud crack overhead
  const tremor = clamp((t - len * 0.52) / 8) * (1 - clamp((t - len * 0.52 - 24) / 30));
  return (
    <CineStage t={t} len={len} p={{ ...p, weather: 'night', flakes: 0 }}>
      <g transform={liveCam(t, len, 960, 480, 1.0, 1.06, 5)}>
        <g transform={`translate(${Math.sin(t * 2.6) * 7 * tremor} 0)`}>
          <GapBackdrop t={t} snowLevel={300} />
          {/* rock wall tremor arcs */}
          {tremor > 0.02 ? (
            <g fill="none" stroke="#FFD98D" strokeWidth={5} opacity={tremor}>
              {[0, 1, 2].map((i) => <path key={i} d={`M ${180 + i * 50} ${300 + i * 60} q 140 ${40 + i * 10} 300 0`} opacity={0.8 - i * 0.2} />)}
            </g>
          ) : null}
          <CineActor pose={{ ...livePose(t, K(len, [
            [0, { x: 900, y: 820, scale: 1.9, yaw: 0.1, tilt: 4, armL: { a: 40, b: -70 }, armR: { a: 42, b: -70 }, headTilt: 14, look: 0, expr: 'tired' }],
            [0.3, { tilt: 0, headTilt: 18, armL: { a: 30, b: -50 }, armR: { a: 32, b: -50 }, expr: 'tired' }],
            [0.55, { headTilt: 6, expr: 'worried', look: 0.2 }],
            [0.7, { headTilt: -14, look: 0.3, expr: 'shock', armL: { a: 50, b: -110 }, armR: { a: 52, b: -108 }, tilt: -3 }],
            [1, { headTilt: -10, look: 0.3, expr: 'worried', armL: { a: 46, b: -100 }, armR: { a: 48, b: -98 } }],
          ])), ...liveFace(t, F(len, [[0, 'tired'], [0.48, 'worried'], [0.68, 'shock'], [0.85, 'worried']])) }} look={CAST.dad} />
          {/* a loud crack and dust falling from the ceiling above */}
          <g opacity={clamp((t - len * 0.52) / 6)}>
            <path d="M 520 96 l 90 40 l 80 -24 l 100 56 l 90 -30 l 110 44 M 700 120 l -40 70 M 820 130 l 30 80 M 910 150 l -20 90" stroke="#EAF6FF" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            {Array.from({ length: 18 }, (_, i) => {
              const qq = mod(t * 0.05 + i * 0.09, 1);
              return <circle key={i} cx={560 + rnd(701, i) * 560} cy={150 + qq * qq * 420} r={3 + rnd(703, i) * 6} fill="#DCEEFF" opacity={0.8 * (1 - qq)} />;
            })}
          </g>
        </g>
      </g>
    </CineStage>
  );
};

// ================================================================================================
// LIST — insert: the folded paper list he wrote with Leo, held in a cold gloved hand
export const ShotList: React.FC<any> = ({ t, len, p }) => {
  const sway = Math.sin(t * 0.06) * 1.6;
  const wob = Math.sin(t * 0.045) * 6;
  return (
    <CineStage t={t} len={len} p={{ ...p, weather: 'night', flakes: 0 }}>
      <g transform={liveCam(t, len, 960, 480, 1.0, 1.06, 5)}>
        <rect width={1920} height={960} fill="#0B1526" />
        <ellipse cx={960} cy={470} rx={760} ry={520} fill="url(#cineLamp)" opacity={0.28} />
        {/* knees of his dark trousers */}
        <path d="M -100 760 Q 500 640 960 700 Q 1500 640 2020 760 L 2020 1020 L -100 1020 Z" fill="#131B2C" />
        <g transform={`translate(960 ${462 + sway}) rotate(${-4 + wob * 0.3})`}>
          {/* the folded sheet, slightly crumpled */}
          <path d="M -330 -400 L 320 -410 L 350 -380 L 360 400 L 330 430 L -310 420 L -350 390 L -340 -370 Z" fill="#F3E8D2" stroke="#4A372D" strokeWidth={8} strokeLinejoin="round" />
          <path d="M -320 -150 Q -80 -180 120 -160 Q 260 -176 340 -164" stroke="#C9B896" strokeWidth={7} fill="none" opacity={0.8} />
          <path d="M -330 -200 L -350 -390" stroke="#D9CBAE" strokeWidth={8} opacity={0.7} />
          {/* creases and pencil smudges */}
          <path d="M -240 60 Q -120 48 20 70 M 80 250 Q 200 238 300 256" stroke="#D9CBAE" strokeWidth={9} fill="none" opacity={0.6} />
          <g fontFamily="Kalam, cursive" fill="#3A2E2A">
            <text x={-190} y={-306} fontSize={56} fill="#B44745">LEO'S BIRTHDAY</text>
            <path d="M -190 -282 H 190" stroke="#B44745" strokeWidth={5} opacity={0.7} />
            <text x={-250} y={-204} fontSize={50}>1. pancakes (with the faces)</text>
            <text x={-250} y={-134} fontSize={50}>2. bacon — crispy</text>
            <text x={-250} y={-64} fontSize={50}>3. train set open</text>
            <text x={-70} y={0} fontSize={50}>BEFORE school</text>
            <text x={-250} y={78} fontSize={45} fill="#6B5A50">4. hug Dad first</text>
            <text x={-250} y={150} fontSize={43} fill="#6B5A50">— Leo (age 7)</text>
          </g>
          {/* a small pencil doodle of a train at the bottom right */}
          <g transform="translate(176 176) rotate(-6)" stroke="#3A2E2A" strokeWidth={6} fill="none" strokeLinecap="round">
            <rect x={-70} y={-40} width={110} height={64} rx={10} />
            <rect x={-30} y={-70} width={44} height={34} rx={6} />
            <circle cx={-40} cy={40} r={16} /><circle cx={10} cy={40} r={16} />
            <path d="M 40 -10 H 84 M 70 -30 Q 96 -62 70 -84 M 84 -60 Q 108 -72 104 -92" />
          </g>
        </g>
        {/* the gloved thumb holding it, and the cuff */}
        <g transform={`translate(${520 + wob} ${770 + sway}) rotate(-16)`}>
          <path d="M 20 150 Q -40 40 10 -30 Q 60 -70 130 0 L 240 200 L 90 300 Z" fill="#3D6656" stroke="#070A12" strokeWidth={9} />
          <CineHand x={40} y={-20} a={-30} s={2.2} glove="#3A3040" open={0.25} />
        </g>
        <Breath x={1180} y={300} t={t} o={0.4} />
        <Snow t={t} n={22} seed={17} wind={0.5} o={0.35} />
      </g>
    </CineStage>
  );
};
