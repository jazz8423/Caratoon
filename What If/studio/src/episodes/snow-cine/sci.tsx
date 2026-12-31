import React from 'react';
import { clamp, easeInOut, easeOut, lerp, mod, rnd } from '../../engine/anim';
import { CineStage, CINE, liveCam } from '../../engine/cine';
import { CineActor, CAST, liveFace, livePose } from '../../engine/puppet';

// The full episode's science layer: every diagram is drawn as a lit cross-section with a slow push-in,
// a labelled reveal and one gold/red emphasis. No clip art, no stock icons: the same visual grammar as
// the pocket scenes, so the science reads as part of the film.

const DIAG = { lift: 0.06, gain: 1.02, vig: 0.55, grainO: 0.42 };

const Tag: React.FC<{ x: number; y: number; tx: number; ty: number; text: string; at: number; t: number; col?: string; anchor?: 'start' | 'end' }> = ({
  x, y, tx, ty, text, at, t, col = CINE.gold, anchor = 'start',
}) => {
  const q = clamp((t - at) / 9);
  if (q <= 0) return null;
  return (
    <g opacity={q}>
      <circle cx={x} cy={y} r={8} fill={col} stroke="#08121F" strokeWidth={3} />
      <path d={`M ${x} ${y} L ${tx} ${ty}`} stroke={col} strokeWidth={3.5} opacity={0.9} />
      <text x={tx + (anchor === 'start' ? 12 : -12)} y={ty + 12} textAnchor={anchor} fontFamily="Bricolage Grotesque, sans-serif"
        fontWeight={800} fontSize={34} fill="#FFE9B8" stroke="#08121F" strokeWidth={6} paintOrder="stroke">{text}</text>
    </g>
  );
};

const Panel: React.FC<{ x: number; y: number; w: number; h: number; children: React.ReactNode }> = ({ x, y, w, h, children }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={14} fill="#081426" opacity={0.72} stroke="#33547A" strokeWidth={4} />
    <rect x={x + 10} y={y + 10} width={w - 20} height={h - 20} rx={9} fill="none" stroke="#1B3554" strokeWidth={2} />
    {children}
  </g>
);

// ================================================================================================
// BLACK ICE — cross-section: snow, ice sheet, water film, tyre contact patch, grip gauge
export const ShotIce: React.FC<any> = ({ t, len, p }) => {
  const prog = clamp((t - 10) / (len - 24));
  const wet = 0.55 + Math.sin(t * 0.19) * 0.12;
  const grip = lerp(0.7, 0.1, easeInOut(clamp((t - 40) / 60)));
  const stamp = clamp((t - 74) / 10);
  return (
    <CineStage t={t} len={len} p={{ ...DIAG, ...p }}>
      <g transform={liveCam(t, len, 960, 500, 1.0, 1.035, 4)}>
        <rect width={1920} height={960} fill="#071224" />
        <ellipse cx={960} cy={420} rx={940} ry={520} fill="url(#cineCool)" opacity={0.12} />
        <text x={112} y={286} fontFamily="Bahnschrift, sans-serif" fontSize={24} letterSpacing={7} fill="#9FC3E2">CROSS-SECTION / ROAD SURFACE</text>
        <Panel x={120} y={316} w={1680} h={470}>
          {/* asphalt */}
          <rect x={150} y={612} width={1620} height={150} fill="#1B2230" />
          <path d="M 150 612 L 1770 612" stroke="#3A465C" strokeWidth={6} />
          {Array.from({ length: 26 }, (_, i) => <circle key={i} cx={170 + rnd(11, i) * 1580} cy={640 + rnd(13, i) * 100} r={2 + rnd(17, i) * 4} fill="#596A80" opacity={0.5} />)}
          {/* ice sheet with a water film on top */}
          <rect x={150} y={556} width={1620} height={58} fill="url(#cineIce)" opacity={0.85} />
          <path d="M 150 560 Q 520 548 900 562 Q 1300 550 1770 560" stroke="#E8FBFF" strokeWidth={7} fill="none" opacity={0.9} />
          <path d="M 150 566 Q 520 554 900 568 Q 1300 556 1770 566" stroke="#7FD4FF" strokeWidth={3} fill="none" opacity={wet} />
          {/* fresh snow layer */}
          <path d="M 150 556 Q 400 520 700 534 Q 1000 508 1300 530 Q 1540 512 1770 542 L 1770 556 L 150 556 Z" fill="url(#cineSnow)" opacity={0.96} />
          <path d="M 150 556 Q 400 520 700 534 Q 1000 508 1300 530 Q 1540 512 1770 542" stroke="#F3FAFF" strokeWidth={7} fill="none" opacity={0.8} />
          {/* the tyre and its contact patch */}
          <g transform={`translate(${lerp(380, 470, prog)} 470)`}>
            <path d="M -150 0 Q -150 -150 0 -150 Q 150 -150 150 0 L 116 0 Q 116 -112 0 -112 Q -116 -112 -116 0 Z" fill="#0A0D16" stroke="#05070D" strokeWidth={7} />
            <path d="M -150 0 Q -150 -150 0 -150 Q 150 -150 150 0" stroke="#5E7288" strokeWidth={9} fill="none" opacity={0.55} />
            {Array.from({ length: 12 }, (_, i) => {
              const a = Math.PI + (i / 11) * Math.PI;
              return <path key={i} d={`M ${Math.cos(a) * 118} ${-14 + Math.sin(a) * 112} L ${Math.cos(a) * 146} ${-8 + Math.sin(a) * 138}`} stroke="#29313F" strokeWidth={7} />;
            })}
            <rect x={-104} y={-8} width={208} height={16} rx={8} fill="#05070D" />
          </g>
          {/* contact patch glow: the film of water doing the damage */}
          <ellipse cx={lerp(380, 470, prog)} cy={566} rx={150} ry={17} fill="#7FD4FF" opacity={0.35 + wet * 0.3} />
          {[0, 1, 2].map((i) => (
            <ellipse key={i} cx={lerp(380, 470, prog)} cy={568} rx={90 + i * 58 + mod(t * 1.4 + i * 20, 40)} ry={10 + i * 7} fill="none" stroke="#9FE2FF" strokeWidth={3} opacity={(0.5 - i * 0.13) * clamp(t / 30)} />
          ))}
          <Tag x={380} y={524} tx={300} ty={430} text="FRESH SNOW" at={8} t={t} />
          <Tag x={980} y={584} tx={1010} ty={470} text="ICE SHEET" at={26} t={t} />
          <Tag x={780} y={564} tx={760} ty={666} text="WATER FILM" at={48} t={t} col="#7FD4FF" anchor="end" />
          <Tag x={470} y={566} tx={560} ty={690} text="NO GRIP" at={66} t={t} col={CINE.red} />
        </Panel>
        {/* grip gauge */}
        <g transform="translate(1330 232)">
          <text x={0} y={0} fontFamily="Bahnschrift, sans-serif" fontSize={22} letterSpacing={5} fill="#A9C4DF">TYRE GRIP</text>
          <rect x={0} y={18} width={420} height={22} rx={11} fill="#101C2E" stroke="#2E4763" strokeWidth={3} />
          <rect x={0} y={18} width={420 * clamp(grip / 0.7)} height={22} rx={11} fill={grip < 0.3 ? CINE.red : CINE.gold} opacity={0.9} />
          <text x={430} y={40} textAnchor="end" fontFamily="Bahnschrift, sans-serif" fontSize={34} fill={grip < 0.3 ? CINE.red : CINE.goldLight}>{grip.toFixed(2)}</text>
          <text x={0} y={70} fontFamily="Bahnschrift, sans-serif" fontSize={18} letterSpacing={3} fill="#7E9BB8">DRY ASPHALT 0.70</text>
        </g>
        <g opacity={stamp} transform={`translate(430 470) rotate(-5) scale(${0.9 + 0.14 * easeOut(clamp((t - 74) / 6))})`}>
          <rect x={-190} y={-46} width={380} height={92} rx={8} fill="#2A0F14" opacity={0.86} stroke={CINE.red} strokeWidth={7} />
          <text x={0} y={18} textAnchor="middle" fontFamily="Bricolage Grotesque, sans-serif" fontWeight={800} fontSize={56} letterSpacing={2} fill="#FF7A5E">BLACK ICE</text>
        </g>
      </g>
    </CineStage>
  );
};

// ================================================================================================
// HYPOTHERMIA — core temperature gauge, energy burn, and the moment shivering stops
export const ShotWarmth: React.FC<any> = ({ t, len, p }) => {
  const mode = p.mode ?? 'shiver';
  const stop = mode === 'stop';
  const target = stop ? 89 : 97;
  const from = stop ? 94 : 98.6;
  const temp = lerp(from, target, easeInOut(clamp((t - 10) / Math.max(30, len - 40))));
  const yOf = (f: number) => 700 - ((f - 84) / 22) * 440; // 84..106 F mapped up the gauge
  const mer = yOf(temp);
  const shiver = stop ? clamp(1 - (t - 4) / 40) : 0.7 + Math.sin(t * 0.9) * 0.3;
  const energy = stop ? 0.06 : lerp(0.7, 0.28, clamp(t / len));
  const warn = stop ? clamp((t - 46) / 12) : 0;
  return (
    <CineStage t={t} len={len} p={{ ...DIAG, ...p }}>
      <g transform={liveCam(t, len, 960, 500, 1.0, 1.03, 3)}>
        <rect width={1920} height={960} fill="#081120" />
        <ellipse cx={960} cy={480} rx={900} ry={520} fill="url(#cineCool)" opacity={0.14} />
        {/* body silhouette, shivering */}
        <g transform={`translate(${760 + Math.sin(t * 2.1) * 2.4 * shiver} 470)`}>
          <ellipse cx={0} cy={-180} rx={54} ry={60} fill="#152238" stroke="#2E4B6C" strokeWidth={5} />
          <path d="M -92 -120 Q 0 -152 92 -120 L 78 130 Q 0 156 -78 130 Z" fill="#152238" stroke="#2E4B6C" strokeWidth={5} />
          <path d="M -92 -96 L -150 40 L -128 48 M 92 -96 L 150 40 L 128 48" stroke="#152238" strokeWidth={26} strokeLinecap="round" />
          <path d="M -40 140 L -46 300 M 40 140 L 46 300" stroke="#152238" strokeWidth={28} strokeLinecap="round" />
          {/* core glow: warm while it holds, cooling as it drops */}
          <circle cx={0} cy={-20} r={78} fill="url(#cineLamp)" opacity={stop ? clamp(1 - (t - 20) / 60) * 0.55 : 0.5} />
          <path d="M -26 -60 Q 0 -30 0 6 Q 0 34 -26 34 Q -52 34 -52 6 Q -52 -24 -26 -60 Z" fill="#B44745" opacity={0.9} transform="translate(0 34) scale(0.82)" />
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M ${-120 - i * 10} ${-40 + i * 46} q -14 12 0 24 q 14 12 0 24`} stroke="#8FD8FF" strokeWidth={5} fill="none" opacity={0.65 * shiver} />
          ))}
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M ${120 + i * 10} ${-40 + i * 46} q 14 12 0 24 q -14 12 0 24`} stroke="#8FD8FF" strokeWidth={5} fill="none" opacity={0.65 * shiver} />
          ))}
        </g>
        {/* the core thermometer */}
        <g transform="translate(1310 -50)">
          <text x={0} y={236} fontFamily="Bahnschrift, sans-serif" fontSize={22} letterSpacing={6} fill="#A9C4DF">CORE TEMPERATURE</text>
          <rect x={0} y={250} width={40} height={470} rx={20} fill="#0B1729" stroke="#33547A" strokeWidth={4} />
          <rect x={0} y={yOf(90)} width={40} height={700 - yOf(90)} fill="#FF6A4D" opacity={0.18} />
          <rect x={0} y={yOf(95)} width={40} height={yOf(90) - yOf(95)} fill="#F7C35A" opacity={0.14} />
          <rect x={12} y={mer} width={16} height={712 - mer} rx={8} fill={temp < 95 ? CINE.red : temp < 98 ? CINE.gold : '#7FD4FF'} />
          <circle cx={20} cy={724} r={26} fill={temp < 95 ? CINE.red : CINE.gold} />
          {[106, 104, 98.6, 95, 90, 86].map((f, i) => (
            <g key={i}>
              <path d={`M 44 ${yOf(f)} H 64`} stroke="#8FB0CC" strokeWidth={3} />
              <text x={76} y={yOf(f) + 8} fontFamily="Bahnschrift, sans-serif" fontSize={22} fill="#B8D5EC">{f === 98.6 ? '98.6' : f}</text>
            </g>
          ))}
          <text x={164} y={mer + 12} fontFamily="Bricolage Grotesque, sans-serif" fontWeight={800} fontSize={52} fill={temp < 95 ? CINE.red : CINE.goldLight}>{temp.toFixed(1)}</text>
        </g>
        {/* energy / shiver response meters */}
        <g transform="translate(180 650)">
          <text x={0} y={0} fontFamily="Bahnschrift, sans-serif" fontSize={20} letterSpacing={5} fill="#A9C4DF">{stop ? 'SHIVER RESPONSE' : 'STORED ENERGY'}</text>
          <rect x={0} y={16} width={420} height={24} rx={12} fill="#0B1729" stroke="#33547A" strokeWidth={3} />
          <rect x={0} y={16} width={420 * (stop ? clamp(1 - (t - 10) / 50) : energy)} height={24} rx={12} fill={stop ? CINE.red : CINE.gold} opacity={0.85} />
          <text x={0} y={78} fontFamily="Bahnschrift, sans-serif" fontSize={19} letterSpacing={3} fill="#7E9BB8">{stop ? 'MUSCLES STOP MAKING HEAT' : 'BURNING TO HOLD THE CORE'}</text>
        </g>
        {warn > 0 ? (
          <g opacity={warn} transform={`translate(900 606) rotate(-4) scale(${0.92 + 0.12 * easeOut(clamp((t - 46) / 8))})`}>
            <rect x={-320} y={-42} width={640} height={84} rx={8} fill="#2A0F14" opacity={0.92} stroke={CINE.red} strokeWidth={7} />
            <text x={0} y={14} textAnchor="middle" fontFamily="Bricolage Grotesque, sans-serif" fontWeight={800} fontSize={37} letterSpacing={1} fill="#FF7A5E">SHIVERING STOPS = WARNING</text>
          </g>
        ) : null}
      </g>
    </CineStage>
  );
};

// ================================================================================================
// WATER 25x — skin in cold air vs skin in water, heat loss arrows and the 25x counter
export const ShotWater25: React.FC<any> = ({ t, len, p }) => {
  const n = Math.round(lerp(1, 25, easeInOut(clamp((t - 24) / (len - 46)))));
  const flow = clamp((t - 20) / 26);
  const skin = (x: number, wet: boolean) => (
    <g transform={`translate(${x} 0)`}>
      <rect x={-150} y={430} width={300} height={120} fill="#6E4A48" />
      <rect x={-150} y={430} width={300} height={22} fill="#C98B72" />
      <rect x={-150} y={452} width={300} height={18} fill="#8F5E55" opacity={0.8} />
      {wet ? <path d="M -150 424 Q -60 408 20 422 Q 110 408 150 424 L 150 452 L -150 452 Z" fill="#4FA8C9" opacity={0.7} /> : null}
      {wet ? <path d="M -150 424 Q -60 408 20 422 Q 110 408 150 424" stroke="#BDEBFF" strokeWidth={4} fill="none" opacity={0.8} /> : null}
      {Array.from({ length: wet ? 25 : 1 }, (_, i) => {
        const q = mod(t * (wet ? 0.06 : 0.03) + i * 0.37, 1);
        const ax = -120 + (i % 9) * 30;
        const len2 = (wet ? 150 : 46) * (0.35 + q * 0.65) * flow;
        return (
          <g key={i} opacity={wet ? 0.9 : 0.7}>
            <path d={`M ${ax} 410 L ${ax + 8} ${410 - len2}`} stroke={wet ? '#7FD4FF' : '#9FC3E2'} strokeWidth={wet ? 5 : 6} strokeLinecap="round" />
            <path d={`M ${ax + 8} ${410 - len2} l -7 -12 M ${ax + 8} ${410 - len2} l 9 -10`} stroke={wet ? '#7FD4FF' : '#9FC3E2'} strokeWidth={3} fill="none" opacity={0.8} />
          </g>
        );
      })}
    </g>
  );
  return (
    <CineStage t={t} len={len} p={{ ...DIAG, ...p }}>
      <g transform={liveCam(t, len, 960, 480, 1.0, 1.03, 3)}>
        <rect width={1920} height={960} fill="#081222" />
        <ellipse cx={960} cy={460} rx={920} ry={520} fill="url(#cineCool)" opacity={0.12} />
        <text x={960} y={196} textAnchor="middle" fontFamily="Bahnschrift, sans-serif" fontSize={24} letterSpacing={8} fill="#9FC3E2">HEAT LEAVING THE SKIN</text>
        {skin(520, false)}
        {skin(1400, true)}
        <text x={520} y={640} textAnchor="middle" fontFamily="Bricolage Grotesque, sans-serif" fontWeight={800} fontSize={40} fill="#B8D5EC">COLD AIR</text>
        <text x={520} y={690} textAnchor="middle" fontFamily="Bahnschrift, sans-serif" fontSize={22} letterSpacing={4} fill="#7E9BB8">1x HEAT LOSS</text>
        <text x={1400} y={640} textAnchor="middle" fontFamily="Bricolage Grotesque, sans-serif" fontWeight={800} fontSize={40} fill="#7FD4FF">WATER</text>
        <text x={1400} y={690} textAnchor="middle" fontFamily="Bahnschrift, sans-serif" fontSize={22} letterSpacing={4} fill="#7FD4FF">25x HEAT LOSS</text>
        <g transform="translate(960 520)">
          <circle r={120} fill="#0B1729" stroke={CINE.gold} strokeWidth={5} opacity={0.95} />
          <text x={0} y={22} textAnchor="middle" fontFamily="Bahnschrift, sans-serif" fontSize={92} fontWeight={700} fill="url(#cineGold)">{n}</text>
          <text x={0} y={62} textAnchor="middle" fontFamily="Bahnschrift, sans-serif" fontSize={26} letterSpacing={2} fill="#FFE6A4">TIMES FASTER</text>
        </g>
        <g opacity={clamp((t - 54) / 14)} transform="translate(960 800)">
          <rect x={-420} y={-34} width={840} height={68} rx={8} fill="#07101E" opacity={0.8} stroke="#33547A" strokeWidth={3} />
          <text x={0} y={10} textAnchor="middle" fontFamily="Bricolage Grotesque, sans-serif" fontWeight={800} fontSize={34} fill="#FFE9B8">WET COTTON PULLS HEAT OUT FAST</text>
        </g>
      </g>
    </CineStage>
  );
};

// ================================================================================================
// VESSELS — the paradoxical-undressing beat: skin vessels open, warm blood floods out, brain fooled
export const ShotVessels: React.FC<any> = ({ t, len, p }) => {
  const rush = p.mode === 'rush';
  const open = rush ? 1 : clamp((t - 18) / 40);
  const flow = rush ? clamp((t - 4) / 30) : 0.15;
  const body = { x: 780, y: 520 };
  const paths = [
    { d: 'M 780 470 Q 660 500 560 560', end: { x: 540, y: 566 } },
    { d: 'M 780 470 Q 900 500 1000 560', end: { x: 1020, y: 566 } },
    { d: 'M 780 520 Q 700 690 650 840', end: { x: 640, y: 856 } },
    { d: 'M 780 520 Q 860 690 910 840', end: { x: 920, y: 856 } },
  ];
  return (
    <CineStage t={t} len={len} p={{ ...DIAG, ...p }}>
      <g transform={liveCam(t, len, 960, 500, 1.0, 1.03, 3)}>
        <rect width={1920} height={960} fill="#0A0F1E" />
        <ellipse cx={960} cy={470} rx={880} ry={520} fill="url(#cineCool)" opacity={0.12} />
        {/* body outline */}
        <g opacity={0.95}>
          <ellipse cx={body.x} cy={260} rx={64} ry={70} fill="#141C30" stroke="#2E4B6C" strokeWidth={5} />
          <path d="M 690 330 Q 780 300 870 330 L 860 590 Q 780 620 700 590 Z" fill="#141C30" stroke="#2E4B6C" strokeWidth={5} />
          <path d="M 700 360 L 560 566 M 860 360 L 1000 566 M 735 590 L 650 856 M 825 590 L 910 856" stroke="#141C30" strokeWidth={30} strokeLinecap="round" />
          <circle cx={body.x} cy={440} r={46} fill="#7A2C33" stroke="#FF7A5E" strokeWidth={4} />
          <path d="M 780 400 Q 740 440 780 480 Q 820 440 780 400 Z" fill="#FF9C7A" opacity={0.5 + Math.sin(t * 0.5) * 0.2} />
        </g>
        {/* nerve misfires */}
        {!rush ? [0, 1, 2, 3].map((i) => (
          <g key={i} opacity={clamp((t - 20 - i * 6) / 10) * (0.4 + 0.6 * Math.abs(Math.sin(t * 0.4 + i)))}>
            <path d={`M ${700 + i * 60} ${240 + i * 20} l 16 -20 l -8 26 l 18 -10`} stroke="#9FE2FF" strokeWidth={4} fill="none" />
          </g>
        )) : null}
        {/* vessel network: thin when clamped, wide and red when open */}
        {paths.map((v, i) => (
          <g key={i}>
            <path d={v.d} stroke="#3A2430" strokeWidth={16} fill="none" strokeLinecap="round" />
            <path d={v.d} stroke={rush ? '#FF7A5E' : '#B44745'} strokeWidth={4 + open * 12} fill="none" strokeLinecap="round" opacity={0.55 + open * 0.45} />
            {rush ? Array.from({ length: 7 }, (_, k) => {
              const q = mod(t * 0.05 + k / 7 + i * 0.13, 1);
              const px = body.x + (v.end.x - body.x) * q;
              const py = 470 + (v.end.y - 470) * q - Math.sin(q * Math.PI) * 40;
              return <circle key={k} cx={px} cy={py} r={5 + q * 4} fill="#FFD1A8" opacity={0.9 * flow} />;
            }) : null}
            <circle cx={v.end.x} cy={v.end.y} r={26 + open * 18} fill="url(#cineLamp)" opacity={0.28 + open * 0.32} />
            <circle cx={v.end.x} cy={v.end.y} r={14} fill="#FF9C7A" opacity={0.35 + open * 0.5} />
          </g>
        ))}
        {/* brain and the false signal */}
        <g transform="translate(1440 300)">
          <path d="M -80 10 Q -110 -60 -40 -86 Q 10 -120 60 -80 Q 120 -50 96 16 Q 76 70 10 64 Q -56 70 -80 10 Z" fill="#1A2338" stroke="#43678E" strokeWidth={5} />
          <path d="M -40 -50 Q -10 -80 30 -50 M -54 -10 Q -20 -36 20 -8 M -30 34 Q 0 12 40 34" stroke="#6D93B8" strokeWidth={4} fill="none" opacity={0.7} />
          {rush ? (
            <g>
              <circle r={110} fill="url(#cineLamp)" opacity={0.3 + Math.sin(t * 0.2) * 0.1} />
              <text x={0} y={150} textAnchor="middle" fontFamily="Bricolage Grotesque, sans-serif" fontWeight={800} fontSize={40} fill="#FF7A5E">OVERHEATING?</text>
              <path d="M -60 96 L 60 96" stroke="#FF7A5E" strokeWidth={4} opacity={0.6} />
            </g>
          ) : (
            <text x={0} y={150} textAnchor="middle" fontFamily="Bahnschrift, sans-serif" fontSize={24} letterSpacing={4} fill="#9FC3E2">LOW OXYGEN</text>
          )}
        </g>
        <text x={180} y={820} fontFamily="Bricolage Grotesque, sans-serif" fontWeight={800} fontSize={40} fill="#FFE9B8">{rush ? 'WARM BLOOD FLOODS THE SKIN' : 'SKIN VESSELS OPEN UP'}</text>
        <text x={180} y={868} fontFamily="Bahnschrift, sans-serif" fontSize={22} letterSpacing={3} fill="#8FB0CC">{rush ? 'CORE HEAT LEAVES THE BODY' : 'A LAST, FALSE WARMTH'}</text>
      </g>
    </CineStage>
  );
};

// ================================================================================================
// BODY SYSTEMS — offline / adrenaline / surge
export const ShotBody: React.FC<any> = ({ t, len, p }) => {
  const mode = p.mode ?? 'offline';
  const adrenaline = mode === 'adrenaline';
  const surge = mode === 'surge';
  const beat = 0.5 + 0.5 * Math.sin(t * (adrenaline || surge ? 0.55 : 0.22));
  const power = mode === 'offline' ? 0 : surge ? lerp(0.25, 1, clamp((t - 8) / 34)) : 0.4 + 0.25 * Math.sin(t * 0.3);
  const wave = surge ? clamp((t - 10) / 34) : 0;
  return (
    <CineStage t={t} len={len} p={{ ...DIAG, ...p }}>
      <g transform={liveCam(t, len, 960, 500, 1.0, 1.03, 3)}>
        <rect width={1920} height={960} fill="#080F1C" />
        <ellipse cx={960} cy={470} rx={900} ry={520} fill="url(#cineCool)" opacity={0.12} />
        <g transform="translate(700 500)">
          <ellipse cx={0} cy={-230} rx={58} ry={64} fill="#141C30" stroke="#2E4B6C" strokeWidth={5} />
          <path d="M -100 -170 Q 0 -204 100 -170 L 84 150 Q 0 180 -84 150 Z" fill="#141C30" stroke="#2E4B6C" strokeWidth={5} />
          <path d="M -100 -140 L -170 20 L -146 30 M 100 -140 L 170 20 L 146 30" stroke="#141C30" strokeWidth={26} strokeLinecap="round" />
          <path d="M -44 160 L -50 340 M 44 160 L 50 340" stroke="#141C30" strokeWidth={30} strokeLinecap="round" />
          {/* heart */}
          <g transform="translate(0 -60)">
            <circle r={70 + beat * 20} fill="url(#cineLamp)" opacity={mode === 'offline' ? 0.16 : 0.36} />
            <path d="M 0 34 Q -64 -12 -40 -44 Q -16 -70 0 -40 Q 16 -70 40 -44 Q 64 -12 0 34 Z" fill={mode === 'offline' ? '#5B3540' : '#B44745'} stroke="#FF7A5E" strokeWidth={4} />
            <path d="M -26 -40 L -6 -12 L -18 6 L 8 30" stroke="#FFE1B8" strokeWidth={4} fill="none" opacity={mode === 'offline' ? 0.3 : 0.9} />
          </g>
          {/* adrenaline wave rising from the chest */}
          {surge ? (
            <g opacity={wave}>
              <circle cx={0} cy={-30} r={40 + wave * 280} fill="none" stroke={CINE.gold} strokeWidth={7} opacity={0.55 * (1 - wave * 0.5)} />
              <circle cx={0} cy={-30} r={20 + wave * 200} fill="none" stroke={CINE.goldLight} strokeWidth={4} opacity={0.4 * (1 - wave * 0.4)} />
              <path d={`M -170 ${-40 - wave * 30} Q 0 ${-80 - wave * 40} 170 ${-40 - wave * 30}`} stroke={CINE.gold} strokeWidth={5} fill="none" opacity={0.7} />
            </g>
          ) : null}
          {/* arms/legs glow with power */}
          {power > 0.2 ? [0, 1, 2, 3].map((i) => {
            const q = mod(t * 0.05 + i * 0.25, 1);
            return <circle key={i} cx={i % 2 ? 150 : -150} cy={20 + q * 120} r={8} fill={CINE.goldLight} opacity={power * (1 - q) * 0.9} />;
          }) : null}
        </g>
        {/* meters */}
        <g transform="translate(1150 300)">
          {[
            { label: 'MUSCLES', v: mode === 'offline' ? 0.03 : power, col: mode === 'offline' ? CINE.red : CINE.gold },
            { label: 'CORE HEAT', v: mode === 'offline' ? 0.1 : 0.62, col: mode === 'offline' ? CINE.red : '#7FD4FF' },
            { label: 'ENERGY', v: mode === 'offline' ? 0.01 : power, col: mode === 'offline' ? CINE.red : CINE.gold },
          ].map((m, i) => (
            <g key={i} transform={`translate(0 ${i * 108})`}>
              <text x={0} y={0} fontFamily="Bahnschrift, sans-serif" fontSize={20} letterSpacing={5} fill="#A9C4DF">{m.label}</text>
              <rect x={0} y={16} width={470} height={26} rx={13} fill="#0B1729" stroke="#33547A" strokeWidth={3} />
              <rect x={0} y={16} width={470 * m.v} height={26} rx={13} fill={m.col} opacity={0.9} />
              <text x={480} y={38} fontFamily="Bahnschrift, sans-serif" fontSize={24} fill={m.col}>{mode === 'offline' ? (i === 1 ? '89 F' : '0%') : `${Math.round(m.v * 100)}%`}</text>
            </g>
          ))}
        </g>
        <g transform="translate(1150 690)">
          <text x={0} y={0} fontFamily="Bricolage Grotesque, sans-serif" fontWeight={800} fontSize={42} fill={mode === 'offline' ? '#FF7A5E' : '#FFE9B8'}>
            {mode === 'offline' ? 'SYSTEMS OFFLINE' : adrenaline ? 'HEART POUNDING' : 'EMERGENCY POWER'}
          </text>
          <text x={0} y={46} fontFamily="Bahnschrift, sans-serif" fontSize={22} letterSpacing={3} fill="#8FB0CC">
            {mode === 'offline' ? 'ZERO ENERGY LEFT TO BURN' : adrenaline ? 'LOVE + REFUSAL HIT THE CHEST' : 'WILL OVERRIDES WARNING SIGNALS'}
          </text>
        </g>
        {surge ? (
          <g opacity={clamp((t - 52) / 12)} transform="translate(960 880)">
            <rect x={-380} y={-34} width={760} height={68} rx={8} fill="#07101E" opacity={0.86} stroke={CINE.gold} strokeWidth={3} />
            <text x={0} y={10} textAnchor="middle" fontFamily="Bricolage Grotesque, sans-serif" fontWeight={800} fontSize={34} fill="#FFE9B8">ARMS + LEGS = MOVING AGAIN</text>
          </g>
        ) : null}
      </g>
    </CineStage>
  );
};

// ================================================================================================
// MELT — morning sun on the snow pile; meltwater runs down the cracks to the pocket
export const ShotMelt: React.FC<any> = ({ t, len, p }) => {
  const drip = (i: number) => {
    const q = mod(t * 0.035 + i * 0.19, 1);
    return { q, x: 700 + i * 56 + Math.sin(q * 6 + i) * 8, y: 250 + q * q * 480 };
  };
  return (
    <CineStage t={t} len={len} p={{ ...DIAG, ...p }}>
      <g transform={liveCam(t, len, 960, 500, 1.0, 1.04, 4)}>
        <rect width={1920} height={960} fill="url(#cineNight)" />
        <circle cx={1540} cy={120} r={330} fill="url(#cineHeadlight)" opacity={0.8} />
        <circle cx={1540} cy={120} r={64} fill="#FFF8DE" />
        {/* snow pile cross-section */}
        <path d="M -100 300 Q 300 236 700 268 Q 1050 240 1400 268 Q 1700 250 2020 292 L 2020 1060 L -100 1060 Z" fill="url(#cineDeepSnow)" />
        <path d="M -100 300 Q 300 236 700 268 Q 1050 240 1400 268 Q 1700 250 2020 292" stroke="#F3FAFF" strokeWidth={10} fill="none" opacity={0.85} />
        {/* the warm top layer */}
        <path d="M -100 300 Q 300 236 700 268 Q 1050 240 1400 268 Q 1700 250 2020 292 L 2020 360 Q 1700 316 1400 336 Q 1050 306 700 336 Q 300 306 -100 372 Z" fill="#FFD9A0" opacity={0.28} />
        {/* meltwater channels */}
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const x0 = 640 + i * 92;
          return (
            <g key={i}>
              <path d={`M ${x0} 300 Q ${x0 - 26} 480 ${x0 + 14} 640 Q ${x0 + 40} 760 ${x0 - 6} 900`} stroke="#7FD4FF" strokeWidth={4} fill="none" opacity={0.35 + 0.3 * Math.sin(t * 0.1 + i)} />
              {[0, 1, 2].map((k) => {
                const d = drip(i * 3 + k);
                return <circle key={k} cx={d.x} cy={d.y} r={4 + (1 - d.q) * 3} fill="#CFF3FF" opacity={0.85} />;
              })}
            </g>
          );
        })}
        {/* the pocket below, with Dad's shoulder/neck catching the drops */}
        <g transform="translate(960 760)">
          <path d="M -260 60 Q -220 -70 -60 -80 Q 120 -92 250 -40 L 300 120 L -300 120 Z" fill="#081321" />
          <CineActor pose={livePose(t, [{ f: 0, p: { x: 0, y: 40, scale: 1.1, yaw: 0.1, tilt: 2, headTilt: 8, expr: 'worried', look: 0, armL: { a: 20, b: -20 }, armR: { a: 20, b: -20 } } }])} look={CAST.dad} />
          <circle cx={-30} cy={-20} r={16} fill="#CFF3FF" opacity={0.6 + Math.sin(t * 0.3) * 0.2} />
        </g>
        <Tag x={1120} y={300} tx={1190} ty={210} text="SUN WARMS THE TOP" at={10} t={t} />
        <Tag x={760} y={640} tx={520} ty={700} text="WATER RUNS DOWN" at={28} t={t} col="#7FD4FF" anchor="end" />
        <Tag x={930} y={700} tx={1250} ty={790} text="ONTO HIM" at={46} t={t} col={CINE.red} />
      </g>
    </CineStage>
  );
};
