import React from 'react';
import { clamp, lerp, kf, easeOut, easeInOut, camT, rnd, FONT } from '../../engine';
import { COL, Car, Plow, Pine, PineRow, Snowfall, SnowChunks, SnowTitle, poly, mod } from './art';

// Exterior mountain pass: the storm drive, the black-ice slide, the guardrail and fall, the ditch, the plow and morning.
type P = Record<string, any>;

/** Cubic road centre line for the pass (screen coordinates). */
const R0 = { x: -160, y: 800 }, R1 = { x: 500, y: 696 }, R2 = { x: 1040, y: 760 }, R3 = { x: 2060, y: 962 };
export const roadY = (x: number) => {
  let lo = 0, hi = 1;
  for (let i = 0; i < 24; i++) {
    const m = (lo + hi) / 2;
    const u = 1 - m;
    const xx = u * u * u * R0.x + 3 * u * u * m * R1.x + 3 * u * m * m * R2.x + m * m * m * R3.x;
    if (xx < x) lo = m; else hi = m;
  }
  const m = (lo + hi) / 2, u = 1 - m;
  return u * u * u * R0.y + 3 * u * u * m * R1.y + 3 * u * m * m * R2.y + m * m * m * R3.y;
};
const roadAng = (x: number) => (Math.atan2(roadY(x + 6) - roadY(x - 6), 12) * 180) / Math.PI;

const Sky: React.FC<{ kind: 'night' | 'dawn' | 'morning' | 'noon' | 'memory'; t: number; storm?: number; sunX?: number; sunY?: number; clouds?: number }> = ({
  kind, t, storm = 0, sunX = 1450, sunY = 505, clouds = 1,
}) => {
  const fill = kind === 'night' ? 'url(#sbSkyNight)' : kind === 'dawn' ? 'url(#sbSkyDawn)' : kind === 'morning' ? 'url(#sbSkyMorning)' : kind === 'memory' ? 'url(#sbSkyMemory)' : 'url(#sbSkyNoon)';
  return (
    <g>
      <rect x={-600} y={-500} width={3120} height={1800} fill={fill} />
      {kind !== 'night' && kind !== 'memory' ? (
        <g>
          <circle cx={sunX} cy={sunY} r={420} fill="url(#sbSunGlow)" opacity={kind === 'morning' ? 0.9 : 0.55} />
          <circle cx={sunX} cy={sunY} r={72} fill="#FFF4CF" opacity={0.95} />
          {[0, 1, 2, 3, 4].map((i) => (
            <path key={i} d={`M ${sunX + 40} ${sunY} L ${sunX + 720 + i * 90} ${sunY - 360 + i * 160} L ${sunX + 760 + i * 90} ${sunY - 300 + i * 160} Z`} fill="#FFE4B0" opacity={0.05 + 0.015 * ((i + Math.floor(t / 40)) % 3)} />
          ))}
        </g>
      ) : null}
      {kind === 'night' ? (
        <g opacity={0.6}>
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => (
            <circle key={i} cx={rnd(31, i) * 2100 - 100} cy={rnd(37, i) * 290 + 20} r={1.6 + rnd(41, i) * 2.2} fill="#DCEBFF" opacity={0.3 + rnd(43, i) * 0.55} />
          ))}
        </g>
      ) : null}
      {/* layered cloud banks */}
      <g opacity={clouds}>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const cx = (rnd(11, i) * 2100 - 100 + t * (0.2 + i * 0.05) * (i % 2 ? 1 : -1) * 0.5) % 2300;
          const cy = 100 + i * 56 + rnd(13, i) * 80;
          const rx = 300 + rnd(17, i) * 260;
          const ry = 80 + rnd(19, i) * 70;
          const c = storm > 0.5 ? ['#0B1229', '#13224A', '#1C305B'][i % 3] : kind === 'morning' ? ['#F6D6C0', '#FFE9D2', '#C9D9EA'][i % 3] : ['#E8C8BD', '#F6E2D3', '#B2C4E0'][i % 3];
          return <ellipse key={i} cx={cx} cy={cy} rx={rx} ry={ry} fill={c} opacity={0.45 + storm * 0.25} filter="url(#sbBlur14)" />;
        })}
        {storm > 0.3 ? [0, 1, 2, 3].map((i) => (
          <ellipse key={`s${i}`} cx={(rnd(53, i) * 2100 - 100 + t * (0.8 + i * 0.3)) % 2300} cy={60 + i * 46} rx={440} ry={120} fill="#080D1F" opacity={0.5 * storm} filter="url(#sbBlur24)" />
        )) : null}
      </g>
      {kind === 'morning' && clouds > 0.2 ? (
        <g opacity={clouds}>
          <path d="M 900 250 Q 1120 170 1380 214 Q 1540 176 1760 246 L 1730 292 Q 1420 264 1120 292 Z" fill="#FFE8D0" opacity={0.6} />
          <path d="M 200 340 Q 430 270 690 310 Q 880 280 1040 344 L 1010 380 Q 640 356 240 384 Z" fill="#D3DFEC" opacity={0.55} />
        </g>
      ) : null}
    </g>
  );
};

const Mountains: React.FC<{ kind: 'night' | 'morning' | 'memory'; t: number }> = ({ kind, t }) => {
  const far = kind === 'morning' ? '#6F8DB2' : kind === 'memory' ? '#7A4D70' : '#142446';
  const mid = kind === 'morning' ? '#496C94' : kind === 'memory' ? '#5A3A62' : '#0D1A36';
  const near = kind === 'morning' ? '#2A4C73' : kind === 'memory' ? '#3C2A4E' : '#081227';
  const snow = kind === 'memory' ? '#FFC39A' : '#BCD6EC';
  return (
    <g>
      {/* far range */}
      <path d={`M -100 640 L 60 540 L 210 600 L 380 440 L 560 580 L 760 470 L 940 590 L 1120 420 L 1310 570 L 1510 460 L 1700 580 L 1860 500 L 2060 610 L 2060 830 L -100 830 Z`} fill={far} />
      <path d="M 380 440 L 430 490 L 390 482 L 360 512 L 320 500 Z M 1120 420 L 1170 468 L 1128 456 L 1100 486 L 1056 472 Z M 1510 460 L 1556 506 L 1518 494 L 1488 524 L 1450 506 Z M 760 470 L 800 512 L 766 502 L 742 528 L 712 512 Z" fill={snow} opacity={0.54} />
      {/* mid range */}
      <path d={`M -120 720 L 120 610 L 310 690 L 520 570 L 730 704 L 980 610 L 1190 720 L 1440 620 L 1660 716 L 1880 640 L 2080 710 L 2080 880 L -120 880 Z`} fill={mid} />
      <path d="M 520 570 L 580 618 L 538 606 L 506 636 L 466 620 Z M 1440 620 L 1486 660 L 1448 652 L 1421 674 L 1392 660 Z M 980 610 L 1020 646 L 990 640 L 961 662 L 932 650 Z" fill={snow} opacity={0.32} />
      {/* near shoulder */}
      <path d={`M -100 780 Q 190 654 420 720 Q 640 660 900 748 Q 1200 690 1500 780 Q 1760 730 2060 830 L 2060 1040 L -100 1040 Z`} fill={near} />
      {/* dark pine line at the left bend */}
      <PineRow y={735} from={-70} to={470} n={10} s={1.05} seed={21} snow={0.66} dark />
      <PineRow y={758} from={40} to={560} n={8} s={0.8} seed={27} snow={0.55} dark />
      <PineRow y={840} from={1680} to={2030} n={5} s={1.2} seed={33} snow={0.75} dark />
    </g>
  );
};

const RoadBase: React.FC<{ t: number; storm?: number; railGap?: [number, number] | null; snowEdge?: number; icy?: number }> = ({ t, storm = 0, railGap = null, snowEdge = 1, icy = 0 }) => {
  const pts = (x0: number, x1: number, dy: number, n = 24) => {
    const a: [number, number][] = [];
    for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n; a.push([x, roadY(x) + dy]); }
    return a;
  };
  const line = (x0: number, x1: number, dy: number, n = 24) => pts(x0, x1, dy, n).map(([x, y], i) => `${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  const gap = railGap;
  const railSegs: [number, number][] = gap ? [[560, gap[0]], [gap[1], 2020]] : [[560, 2020]];
  return (
    <g>
      {/* snow shoulders + asphalt ribbon */}
      <path d={line(-220, 2140, 4)} stroke="#DDEBF8" strokeWidth={272} fill="none" strokeLinecap="round" />
      <path d={line(-220, 2140, 0)} stroke="#22304A" strokeWidth={198} fill="none" strokeLinecap="round" />
      <path d={line(-220, 2140, -2)} stroke="#2F3F5B" strokeWidth={160} fill="none" strokeLinecap="round" opacity={0.65} />
      {icy > 0 ? <path d={line(760, 1700, 2)} stroke="#8FAEC9" strokeWidth={142} fill="none" opacity={0.38 * icy} strokeDasharray="90 20" /> : null}
      {/* snow-dusted edges */}
      <path d={line(-220, 2140, -88)} stroke="#F2F9FF" strokeWidth={24} fill="none" opacity={0.88 * snowEdge} strokeDasharray="160 26 90 34" strokeLinecap="round" />
      <path d={line(-220, 2140, 90)} stroke="#E7F2FC" strokeWidth={36} fill="none" opacity={0.86 * snowEdge} strokeDasharray="240 28 140 36" strokeLinecap="round" />
      {/* centre dashes */}
      <path d={line(-200, 2120, 0)} stroke="#E4B85C" strokeWidth={9} fill="none" strokeDasharray="52 72" opacity={0.72} />
      {/* tyre ruts */}
      <path d={line(-200, 2120, -34)} stroke="#111A2B" strokeWidth={11} fill="none" opacity={0.5} strokeDasharray="300 50" />
      <path d={line(-200, 2120, 36)} stroke="#111A2B" strokeWidth={11} fill="none" opacity={0.5} strokeDasharray="280 70" />
      {/* guardrail along the drop side */}
      {railSegs.map(([a, b], k) => (
        <g key={k}>
          <path d={line(a, b, 78)} stroke="#101722" strokeWidth={24} fill="none" />
          <path d={line(a, b, 74)} stroke="#8EA6BD" strokeWidth={12} fill="none" />
          <path d={line(a, b, 68)} stroke="#D7E5F1" strokeWidth={3} fill="none" opacity={0.65} />
          {Array.from({ length: Math.floor((b - a) / 92) }).map((_, i) => {
            const x = a + 18 + i * 92;
            return (
              <g key={i}>
                <rect x={x} y={roadY(x) + 76} width={13} height={54} rx={3} fill="#3A4658" />
                <rect x={x + 2} y={roadY(x) + 78} width={4} height={48} fill="#A9BDD0" opacity={0.5} />
                <ellipse cx={x + 7} cy={roadY(x) + 82} rx={7} ry={5} fill="#E7F2FC" />
              </g>
            );
          })}
        </g>
      ))}
      {/* broken rail ends when there is a gap */}
      {gap ? (
        <g>
          <path d={`M ${gap[0] - 8} ${roadY(gap[0]) + 72} Q ${gap[0] + 40} ${roadY(gap[0]) + 118} ${gap[0] + 74} ${roadY(gap[0]) + 86} L ${gap[0] + 82} ${roadY(gap[0]) + 108} Q ${gap[0] + 34} ${roadY(gap[0]) + 140} ${gap[0] - 6} ${roadY(gap[0]) + 92} Z`} fill="#8EA6BD" stroke="#101722" strokeWidth={5} />
          <path d={`M ${gap[1] + 8} ${roadY(gap[1]) + 70} Q ${gap[1] - 42} ${roadY(gap[1]) + 120} ${gap[1] - 66} ${roadY(gap[1]) + 92} L ${gap[1] - 78} ${roadY(gap[1]) + 114} Q ${gap[1] - 38} ${roadY(gap[1]) + 142} ${gap[1] + 8} ${roadY(gap[1]) + 92} Z`} fill="#8EA6BD" stroke="#101722" strokeWidth={5} />
        </g>
      ) : null}
    </g>
  );
};

const Trail: React.FC<{ pts: [number, number][]; o?: number; color?: string }> = ({ pts, o = 0.5, color = '#EAF4FF' }) => (
  <g opacity={o}>
    {pts.map(([x, y], i) => (
      <ellipse key={i} cx={x} cy={y} rx={30 - i * 2} ry={10 - i * 0.5} fill={color} opacity={0.18 + (i % 3) * 0.08} filter="url(#sbBlur2)" />
    ))}
  </g>
);

const ForegroundCorner: React.FC<{ side?: 'l' | 'r'; o?: number }> = ({ side = 'l', o = 1 }) => (
  <g opacity={o} filter="url(#sbBlur4)">
    {side === 'l' ? (
      <>
        <path d="M -40 1120 Q 120 910 360 980 Q 520 930 610 1110 Z" fill="#DCEBF8" opacity={0.85} />
        <path d="M -60 1140 L 20 880 L 80 960 L 140 870 L 190 1120 Z" fill="#07111F" />
      </>
    ) : (
      <>
        <path d="M 1960 1120 Q 1780 930 1540 1000 Q 1390 1010 1310 1120 Z" fill="#DCEBF8" opacity={0.75} />
        <Pine x={1880} y={1100} s={2.4} snow={0.65} seed={91} dark />
      </>
    )}
  </g>
);

// The icy ditch seen from above ground: road lip, broken rail, steep drop, car and snow slide.
const DitchExterior: React.FC<{ t: number; len: number; mode: 'ditch' | 'buried' | 'crawl'; cam: { z: number; cx: number; cy: number } }> = ({ t, len, mode, cam }) => {
  const p = clamp(t / Math.max(1, len));
  const slide = mode === 'ditch' ? easeOut(clamp(t / (len * 0.72))) : 1;
  const quiet = mode === 'buried' || mode === 'crawl';
  return (
    <g transform={camT(cam.cx, cam.cy, cam.z)}>
      <Sky kind={quiet ? 'dawn' : 'night'} t={t} storm={quiet ? 0.35 : 1} sunX={350} sunY={220} clouds={0.7} />
      <Mountains kind="night" t={t} />
      {/* upper road lip, tilted across the top-left */}
      <g transform="translate(0 20)">
        <path d="M -80 230 Q 420 180 1080 250 L 1130 350 Q 500 290 -80 350 Z" fill="#DCEBF8" />
        <path d="M -80 262 Q 430 212 1080 286 L 1090 334 Q 480 262 -80 320 Z" fill="#283650" />
        <path d="M -80 288 Q 430 238 1080 312" stroke="#E4B85C" strokeWidth={7} fill="none" strokeDasharray="48 60" opacity={0.65} />
        {/* broken guardrail hanging over the drop */}
        <path d="M 780 262 L 1080 286" stroke="#8EA6BD" strokeWidth={12} strokeLinecap="round" />
        {[810, 900, 990, 1060].map((x) => <rect key={x} x={x} y={262 + (x - 800) * 0.085} width={12} height={42} fill="#3A4658" />)}
        <path d="M 790 272 Q 870 300 930 284 L 940 306 Q 868 328 790 294 Z" fill="#91A9C0" stroke="#101722" strokeWidth={5} />
        <path d="M 930 282 Q 1000 332 1048 300 L 1062 326 Q 1004 356 930 304 Z" fill="#91A9C0" stroke="#101722" strokeWidth={5} />
        <path d="M 650 262 Q 668 300 710 286 L 714 310 Q 664 322 642 276 Z" fill="#91A9C0" stroke="#101722" strokeWidth={5} />
        {/* cracked rail post tilted over the edge */}
        <rect x={932} y={300} width={14} height={76} fill="#3A4658" transform="rotate(24 939 336)" />
      </g>
      {/* the steep snow bank / slope down into the ditch */}
      <path d="M 0 320 Q 470 300 900 360 Q 1300 470 1440 770 L 1920 1080 L 0 1080 Z" fill="url(#sbSnowNight)" />
      <path d="M 0 370 Q 360 350 760 430 Q 1120 530 1280 820 L 1920 1080 L 0 1080 Z" fill="#0C1C35" opacity={0.78} />
      {/* dark rock wall right/under */}
      <path d="M 1350 1080 L 1330 820 L 1410 730 L 1480 800 L 1520 720 L 1630 840 L 1700 760 L 1810 890 L 1920 850 L 1920 1080 Z" fill="#0C1322" />
      <path d="M 1430 780 L 1470 860 L 1420 920 L 1530 980 M 1680 800 L 1640 900 L 1730 960" stroke="#26344E" strokeWidth={8} fill="none" opacity={0.6} strokeLinecap="round" />
      {/* snow dusting on lower slope right */}
      <path d="M 1150 930 Q 1480 880 1920 996 L 1920 1080 L 1080 1080 Z" fill="#A9C6E2" opacity={0.28} />
      {/* pine sentinels on the slope silhouette */}
      <PineRow y={560} from={-40} to={420} n={5} s={1.5} seed={61} snow={0.5} dark />
      <Pine x={1820} y={830} s={2.6} snow={0.65} seed={81} dark />
      {/* the car, nose-first at the bottom of the ditch */}
      <g transform="translate(1150 800)">
        <Car x={-40} y={60} s={2.0} rot={52} flip={false} lights={quiet ? 0 : 0.85} damage={0.9} snow={0.25 + 0.55 * slide} buried={quiet ? 0.95 : 0.25 + 0.6 * slide} brake={quiet ? 0 : 0.4} t={t} />
      </g>
      {/* snow sliding down from the lip to swallow the car */}
      {mode === 'ditch' ? (
        <g opacity={clamp(0.25 + slide * 0.9)}>
          {[0, 1, 2, 3, 4].map((i) => {
            const k = easeOut(clamp((slide * 1.25 - i * 0.07)));
            const yy = lerp(350 + i * 34, 760 + i * 48, k);
            const xx = 660 + i * 90 + k * 120;
            const rx = 170 + k * 220;
            return <ellipse key={i} cx={xx} cy={yy} rx={rx} ry={70 + k * 50} fill="#E4F0FB" opacity={0.82 - i * 0.07} filter="url(#sbBlur2)" />;
          })}
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map((i) => {
            const ph = mod(t * (0.03 + rnd(71, i) * 0.02) + rnd(73, i), 1);
            const x = 640 + rnd(79, i) * 500 + ph * 380;
            const y = 350 + ph * 480 + rnd(83, i) * 60;
            return <circle key={i} cx={x} cy={y} r={18 + rnd(89, i) * 42} fill="#DFEDF9" opacity={0.78 * (1 - ph * 0.5)} filter="url(#sbBlur4)" />;
          })}
          {/* dark streaks where the loose snow shears */}
          <path d="M 660 370 Q 880 520 1000 760 M 830 360 Q 1020 520 1120 760 M 1030 390 Q 1170 540 1240 740" stroke="#A9C6E2" strokeWidth={10} fill="none" opacity={0.35 * (1 - slide * 0.6)} strokeLinecap="round" />
        </g>
      ) : null}
      {/* buried mound: smooth snow + two faint red glows + steam from the hood */}
      {quiet ? (
        <g>
          <path d="M 660 760 Q 840 640 1080 680 Q 1330 700 1520 880 L 1580 1080 L 620 1080 Z" fill="#CFE2F5" opacity={0.92} />
          <path d="M 700 790 Q 890 700 1090 730 Q 1300 758 1470 910" stroke="#EEF7FF" strokeWidth={22} fill="none" opacity={0.6} strokeLinecap="round" />
          <ellipse cx={1130} cy={790} rx={22} ry={10} fill="#FF4A3E" opacity={0.35 + 0.12 * Math.sin(t * 0.2)} filter="url(#sbBlur4)" />
          {[0, 1, 2, 3].map((i) => {
            const ph = mod(t * 0.02 + i * 0.25, 1);
            return <ellipse key={i} cx={950 + ph * 70 + Math.sin(ph * 6 + i) * 22} cy={690 - ph * 180} rx={30 + ph * 44} ry={22 + ph * 30} fill="#B8D2E9" opacity={(1 - ph) * 0.28} filter="url(#sbBlur8)" />;
          })}
        </g>
      ) : null}
      {/* storm snow */}
      <Snowfall t={t} n={quiet ? 45 : 100} wind={quiet ? 0.4 : 1.6} seed={19} o={quiet ? 0.55 : 0.95} streak={!quiet} />
      {!quiet ? <rect x={-200} y={-200} width={2400} height={1500} fill="#1A2A52" opacity={0.12} /> : null}
      {/* foreground dark rocks + blurred snow edge */}
      <g filter="url(#sbBlur4)" opacity={0.95}>
        <path d="M -60 1120 L 30 910 L 160 990 L 250 900 L 340 1120 Z" fill="#060C18" />
        <path d="M -20 980 Q 80 940 180 980" stroke="#BBD6EE" strokeWidth={16} fill="none" opacity={0.45} />
      </g>
    </g>
  );
};

export const RoadScene: React.FC<{ t: number; len: number; p: P }> = ({ t, len, p }) => {
  const mode: string = p.mode ?? 'storm';
  const cam = { z: p.z ?? 1, cx: p.cx ?? 960, cy: p.cy ?? 540 };
  const prog = clamp(t / Math.max(1, len));

  if (mode === 'ditch' || mode === 'buried' || mode === 'crawl') return <DitchExterior t={t} len={len} mode={mode} cam={cam} />;

  if (mode === 'fall') {
    // The two seconds after the tyres leave the road edge: the car in mid-air over the drop, storm and headlight sweep.
    const fy = 430 + easeInOut(prog) * 250;
    const fr = -24 - prog * 58;
    return (
      <g transform={camT(cam.cx, cam.cy, cam.z)}>
        <Sky kind="night" t={t} storm={1} clouds={1} />
        <Mountains kind="night" t={t} />
        {/* the road lip at the top-left, rail torn open */}
        <g transform="translate(0 -390)">
          <path d="M -80 760 Q 380 700 900 790 L 960 930 Q 420 846 -80 900 Z" fill="#DCEBF8" />
          <path d="M -80 792 Q 380 734 900 822 L 910 894 Q 420 806 -80 862 Z" fill="#26344E" />
          <path d="M -60 824 Q 380 770 860 850" stroke="#E4B85C" strokeWidth={8} fill="none" strokeDasharray="48 60" opacity={0.65} />
          <path d="M 810 792 Q 860 836 920 822 L 924 844 Q 850 858 804 812 Z" fill="#91A9C0" stroke="#101722" strokeWidth={5} />
          <path d="M 560 770 L 900 800" stroke="#8EA6BD" strokeWidth={13} opacity={0.9} />
        </g>
        {/* deep drop below */}
        <path d="M 0 560 Q 560 600 1080 720 Q 1520 840 1920 1080 L 0 1080 Z" fill="#081226" opacity={0.92} />
        <path d="M 0 620 Q 300 620 600 760 Q 860 900 980 1080 L 0 1080 Z" fill="#050B17" />
        <PineRow y={700} from={-100} to={520} n={6} s={2.2} seed={45} snow={0.4} dark />
        {/* the tumbling SUV */}
        <Car x={1040 + prog * 120} y={fy} s={1.9} rot={fr} lights={1} damage={0.2} spin={t * 9} snow={0.35} t={t} />
        {/* loose snow falling off the bank */}
        <SnowChunks t={t} x={820} y={560} w={560} n={26} seed={66} fall={240} />
        <Snowfall t={t} n={95} wind={1.5} seed={29} o={0.95} streak />
        <rect x={-200} y={-200} width={2400} height={1500} fill="#142550" opacity={0.15} />
      </g>
    );
  }

  // ---------------- the road pass with the car(s)
  const night = mode !== 'sunrise';
  const skyKind = mode === 'sunrise' ? 'morning' : mode === 'plowAway' ? 'dawn' : 'night';
  const storm = mode === 'sunrise' ? 0 : mode === 'plowAway' ? 0.45 : mode === 'plow' ? 0.9 : 1;
  const railGap: [number, number] | null = ['guardrail', 'edge', 'plow', 'plowAway'].includes(mode) ? [1310, 1600] : null;
  // car position
  let carX = p.carX ?? 760, carYOff = 0, carRot = 0, carLights = 0.9, carScale = 1.22, carFlip = false, carBrake = 0, carSpin = 0, carDamage = 0, carSnow = 0.35, carBuried = 0;
  let trail: [number, number][] = [];
  if (mode === 'storm') { carX = 720; carLights = 1; carScale = 1.05; carSnow = 0.45; }
  else if (mode === 'driveTitle' || mode === 'drive') { carX = 980; carLights = 1; carScale = 1.30; carSnow = 0.4; }
  else if (mode === 'curve') { carX = 840; carLights = 1; carScale = 1.55; carSnow = 0.35; }
  else if (mode === 'slide') {
    carX = lerp(920, 1220, easeInOut(prog)); carLights = 1; carScale = 1.6; carSnow = 0.2; carBrake = 0.8;
    carRot = roadAng(carX) * 0.3 - 2;
    trail = Array.from({ length: 9 }).map((_, i) => [carX - 150 - i * 46, roadY(carX - 150 - i * 46) + 26]);
  } else if (mode === 'guardrail') {
    carX = 1270; carLights = 1; carScale = 1.65; carSnow = 0.15; carDamage = 1; carBrake = 0.4;
    carRot = -3 + Math.sin(t * 1.5) * 1.2;
  } else if (mode === 'edge') {
    carX = 1470; carLights = 1; carScale = 1.7; carSnow = 0.15; carDamage = 0.45; carBrake = 1;
    carRot = 8 + easeInOut(prog) * 9; carYOff = 20 + prog * 22;
    trail = Array.from({ length: 7 }).map((_, i) => [1200 - i * 34, roadY(1200 - i * 34) + 22]);
  } else if (mode === 'plow') {
    carX = 0;
  } else if (mode === 'plowAway') {
    carX = 0;
  }

  const carY = roadY(carX) - 66 * carScale + carYOff;
  const sunX = 320, sunY = 430;

  return (
    <>
    <g transform={camT(cam.cx, cam.cy, cam.z)}>
      <Sky kind={skyKind as any} t={t} storm={storm} sunX={sunX} sunY={sunY} clouds={mode === 'sunrise' ? 0.55 : 1} />
      <Mountains kind={night ? 'night' : 'morning'} t={t} />
      {/* morning mist / mountain warm light */}
      {mode === 'sunrise' ? (
        <g>
          <ellipse cx={420} cy={520} rx={760} ry={210} fill="#FFE3B0" opacity={0.28} filter="url(#sbBlur24)" />
          <rect x={-300} y={520} width={2500} height={420} fill="url(#sbWarmBeam)" opacity={0.35} />
        </g>
      ) : null}
      <RoadBase t={t} storm={storm} railGap={railGap} icy={mode === 'slide' || mode === 'curve' ? 0.9 : 0.25} snowEdge={mode === 'sunrise' ? 1 : 0.85} />
      {/* more distant pines behind the road on the right bend */}
      <PineRow y={720} from={1120} to={1600} n={5} s={1.15} seed={51} snow={mode === 'sunrise' ? 0.8 : 0.55} dark />
      <PineRow y={650} from={1500} to={1960} n={4} s={1.0} seed={57} snow={mode === 'sunrise' ? 0.8 : 0.5} dark />
      {trail.length ? <Trail pts={trail} o={0.65} /> : null}
      {/* the car on the road */}
      {mode !== 'plow' && mode !== 'plowAway' && mode !== 'sunrise' ? (
        <Car x={carX} y={carY} s={carScale} rot={carRot + roadAng(carX) * 0.55} lights={carLights} brake={carBrake} spin={carSpin} damage={carDamage} snow={carSnow} buried={carBuried} t={t} flip={carFlip} />
      ) : null}
      {/* guardrail impact: sparks and broken rail flying */}
      {mode === 'guardrail' ? (
        <g>
          <circle cx={carX + 195} cy={roadY(carX) - 12} r={84 + Math.sin(t * 2.1) * 12} fill="#FFE9B0" opacity={0.55} filter="url(#sbBlur8)" />
          {Array.from({ length: 16 }).map((_, i) => {
            const a = (i / 16) * Math.PI * 2 + 0.4;
            const d = 40 + mod(t * (5 + i * 0.4) + i * 8, 34) * 7;
            return <line key={i} x1={carX + 195 + Math.cos(a) * d} y1={roadY(carX) - 12 + Math.sin(a) * d * 0.7} x2={carX + 195 + Math.cos(a) * (d + 24)} y2={roadY(carX) - 12 + Math.sin(a) * (d + 24) * 0.7} stroke="#FFD27D" strokeWidth={5} strokeLinecap="round" opacity={0.85} />;
          })}
          <path d={`M ${carX + 40} ${roadY(carX) + 40} Q ${carX + 160} ${roadY(carX) - 40} ${carX + 290} ${roadY(carX) + 8}`} stroke="#90A8BF" strokeWidth={13} fill="none" strokeLinecap="round" transform={`rotate(${-12 + Math.sin(t * 0.9) * 5} ${carX + 160} ${roadY(carX)})`} />
        </g>
      ) : null}
      {/* edge: the last two wheels still on the road, the front hanging over the dark */}
      {mode === 'edge' ? (
        <g>
          <path d={`M ${carX + 40} ${roadY(carX) + 64} Q ${carX + 190} ${roadY(carX) + 120} ${carX + 310} ${roadY(carX) + 260} L ${carX + 250} ${roadY(carX) + 420} L ${carX + 20} ${roadY(carX) + 240} Z`} fill="#071021" opacity={0.88} />
          <SnowChunks t={t} x={carX + 160} y={roadY(carX) + 100} w={220} n={16} seed={44} fall={160} />
        </g>
      ) : null}
      {/* snowplow at the top of the highway */}
      {mode === 'plow' ? (
        <g>
          <Plow x={lerp(1060, 1330, easeInOut(prog))} y={roadY(1260) - 84} s={1.7} t={t} spray={1} />
          <ellipse cx={1280} cy={roadY(1260) - 20} rx={420} ry={150} fill="#FFC13B" opacity={0.16 * (mod(t, 16) < 8 ? 1 : 0.6)} filter="url(#sbBlur14)" />
        </g>
      ) : null}
      {mode === 'plowAway' ? (
        <g>
          <Plow x={lerp(1320, 1600, prog)} y={roadY(lerp(1320, 1600, prog)) - 58} s={1.05} t={t} spray={0.65} />
          <ellipse cx={lerp(1380, 1680, prog)} cy={roadY(1440) - 20} rx={300} ry={110} fill="#FFC13B" opacity={0.3} filter="url(#sbBlur14)" />
        </g>
      ) : null}
      {/* storm snow in front of everything, plus a dark foreground bank */}
      {mode !== 'sunrise' ? (
        <g>
          <Snowfall t={t} n={110} wind={mode === 'plowAway' ? 0.8 : 1.7} seed={7} o={mode === 'plowAway' ? 0.55 : 0.92} streak={mode !== 'plowAway'} />
          <rect x={-300} y={-300} width={2600} height={1700} fill="#1A2C58" opacity={mode === 'plow' ? 0.16 : 0.1} />
        </g>
      ) : (
        <g>
          {/* morning sparkle */}
          {Array.from({ length: 36 }).map((_, i) => (
            <circle key={i} cx={rnd(101, i) * 1920} cy={640 + rnd(103, i) * 380} r={1.6 + rnd(105, i) * 2} fill="#FFF6D8" opacity={0.3 + 0.55 * Math.abs(Math.sin(t * 0.08 + i))} />
          ))}
          <Snowfall t={t} n={28} wind={0.3} seed={8} o={0.45} />
          <ellipse cx={1500} cy={420} rx={620} ry={280} fill="#FFD89A" opacity={0.18} filter="url(#sbBlur24)" />
        </g>
      )}
      <ForegroundCorner side={mode === 'sunrise' ? 'r' : carX > 1050 ? 'l' : 'r'} o={mode === 'sunrise' ? 0.85 : 0.95} />
    </g>
    {p.title ? <SnowTitle t={t} len={len} stage={p.title === 2 ? 2 : 1} hold /> : null}
    </>
  );
};
