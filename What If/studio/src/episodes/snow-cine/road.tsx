import React from 'react';
import { clamp, easeInOut, easeOut, lerp, mod, rnd } from '../../engine/anim';
import { CineStage, liveCam, Beam, CINE, Snow, Fog } from '../../engine/cine';
import { CineActor, CineKey, CineHand, CAST, CineDog, liveFace, livePose } from '../../engine/puppet';
import { Pine, Suv, SuvFront, PocketPlate } from '../snow-pilot/scenes';

// Exterior / road scenes for the full episode: the slide, the fall, the burial, the plow that drives over him,
// the morning sky, the avalanche and the surface search-and-rescue beats.

const NightSky: React.FC<{ moonX?: number; moonY?: number; moonO?: number }> = ({ moonX = 1470, moonY = 170, moonO = 0.85 }) => (
  <g>
    <rect x={-200} y={200} width={2320} height={1400} fill="url(#cineNight)" />
    <circle cx={moonX} cy={moonY} r={240} fill="url(#cineCool)" opacity={0.5} />
    <circle cx={moonX} cy={moonY} r={62} fill="#E9F3FF" opacity={moonO} />
  </g>
);

const DaySky: React.FC<{ sunX?: number; sunY?: number; o?: number }> = ({ sunX = 1480, sunY = 170, o = 0.9 }) => (
  <g>
    <rect x={-200} y={-100} width={2320} height={1400} fill="url(#cineDay)" />
    <circle cx={sunX} cy={sunY} r={360} fill="url(#cineHeadlight)" opacity={o} />
    <circle cx={sunX} cy={sunY} r={72} fill="#FFF8DE" opacity={o} />
  </g>
);

// ================================================================================================
// SLIDE — loose steering, the wheel turned but the car goes straight, the guardrail impact
export const ShotSlide: React.FC<any> = ({ t, len, p }) => {
  const mode = p.mode ?? 'loose';
  const hit = mode === 'rail' ? clamp((t - 36) / 10) : 0;
  const prog = clamp(t / len);
  const slideX = mode === 'loose' ? lerp(700, 1010, easeInOut(prog)) : mode === 'turn' ? lerp(880, 1190, easeInOut(prog)) : lerp(1120, 1260, easeOut(clamp(t / 40)));
  const rot = mode === 'loose' ? lerp(-3, 9, prog) : mode === 'turn' ? lerp(4, 17, prog) : lerp(10, 4, clamp(t / 40)) - hit * 8;
  const shake = hit > 0 ? Math.sin(t * 2.4) * (1 - hit) * 16 : 0;
  const wob = Math.sin(t * 0.21) * (mode === 'rail' ? 0.6 : 3.4);
  const guardBend = hit * 46;
  return (
    <CineStage t={t} len={len} p={p}>
      <g transform={liveCam(t, len, 960, 470, 1.0, 1.06, 8)}>
        <NightSky moonX={420} moonY={190} />
        {/* far ridge and pines */}
        <path d="M -100 470 L 260 330 L 520 420 L 820 300 L 1160 430 L 1480 340 L 1800 440 L 2020 390 L 2020 640 L -100 640 Z" fill="#10223F" />
        {[60, 230, 420, 1500, 1700, 1880].map((x, i) => <Pine key={i} x={x} y={575 + rnd(6, i) * 36} s={0.74 + rnd(8, i) * 0.36} />)}
        {/* snowfield and the road curving away to the left */}
        <path d="M -100 600 Q 700 560 2020 600 L 2020 1020 L -100 1020 Z" fill="url(#cineDeepSnow)" />
        <path d="M -100 660 Q 500 620 1100 690 Q 1500 740 2020 700 L 2020 1020 L -100 1020 Z" fill="#33465F" opacity={0.96} />
        <path d="M -100 800 Q 600 760 1200 830 Q 1600 870 2020 840" stroke="#DCEBF7" strokeWidth={9} fill="none" opacity={0.35} strokeDasharray="70 54" />
        {/* guardrail along the right-hand bend */}
        <g>
          {[1260, 1420, 1580, 1740, 1900].map((x, i) => (
            <rect key={i} x={x} y={560 + i * 10} width={18} height={170} fill="#1A2334" stroke="#060A12" strokeWidth={5} />
          ))}
          <path d={`M 1200 600 Q 1500 592 ${1740} 600 L 2020 606 L ${2020 + guardBend * 0.2} 664 L 1740 658 Q 1500 652 ${1200 + guardBend} 664 Z`} fill="#9FB2C6" stroke="#070A12" strokeWidth={7} />
          <path d="M 1220 616 Q 1520 606 2000 626" stroke="#EAF3FA" strokeWidth={6} fill="none" opacity={0.55} />
        </g>
        {/* headlight cone sweeping the bend */}
        <g style={{ mixBlendMode: 'screen' }} opacity={0.8}>
          <path d={`M ${slideX + 150} 760 L ${slideX + 860} 560 L ${slideX + 920} 980 L ${slideX + 140} 860 Z`} fill="#FFE2A4" opacity={0.14} filter="url(#cineSoft)" />
        </g>
        <g transform={`translate(${slideX + wob + shake} ${800 + Math.sin(t * 0.3) * 2}) rotate(${rot})`}>
          <Suv x={0} y={0} s={1.42} t={t} />
          {/* the steering wheel tells the story: turned hard left while the car keeps going straight */}
          {mode !== 'rail' ? (
            <g transform={`translate(-4 -96) rotate(${mode === 'turn' ? -52 : -18})`} opacity={0.92}>
              <ellipse rx={30} ry={30} fill="#0E1626" stroke="#05070D" strokeWidth={7} />
              <path d="M -24 0 H 24 M 0 0 V 24" stroke="#7E93AD" strokeWidth={6} />
            </g>
          ) : null}
        </g>
        {mode === 'loose' ? (
          <g opacity={clamp(t / 10)}>
            {[0, 1, 2].map((i) => (
              <path key={i} d={`M ${slideX - 210 - i * 44} ${826 + i * 8} q 50 14 100 0`} stroke="#C7DDF2" strokeWidth={6} fill="none" opacity={0.5 - i * 0.12} strokeLinecap="round" />
            ))}
          </g>
        ) : null}
        {/* guardrail impact: bent rail, flying posts and glass */}
        {mode === 'rail' && t >= 34 ? (
          <g>
            <g opacity={clamp((t - 34) / 4)}>
              <path d={`M 1240 560 L ${1320 - hit * 30} ${470 - hit * 20}`} stroke="#1A2334" strokeWidth={20} fill="none" transform={`rotate(${hit * 40} 1240 560)`} />
              {Array.from({ length: 22 }, (_, i) => {
                const age = t - 36;
                if (age < 0) return null;
                const vx = 2 + rnd(301, i) * 9;
                const vy = -4 - rnd(303, i) * 7;
                const x = 1190 + vx * age;
                const y = 640 + vy * age + 0.14 * age * age;
                return <rect key={i} x={-6 - rnd(305, i) * 6} y={-4} width={12 + rnd(307, i) * 12} height={8 + rnd(309, i) * 8} rx={2} fill={i % 3 === 0 ? '#FFD98D' : i % 3 === 1 ? '#C6D2DC' : '#EAF4FF'} opacity={clamp((len - t) / 18)} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(age * (11 + i % 9)).toFixed(1)})`} />;
              })}
            </g>
            <circle cx={1240} cy={680} r={150 + hit * 260} fill="url(#cineHeadlight)" opacity={clamp(1 - (t - 36) / 26) * 0.8} style={{ mixBlendMode: 'screen' }} />
          </g>
        ) : null}
        <Fog t={t} seed={9} o={0.7} />
      </g>
    </CineStage>
  );
};

// ================================================================================================
// FALL — the SUV tips off the road edge, headlights sweeping the dark ditch below
export const ShotFall: React.FC<any> = ({ t, len, p }) => {
  const prog = easeInOut(clamp(t / (len - 10)));
  const x = lerp(700, 1010, prog);
  const y = lerp(470, 660, prog * prog);
  const rot = lerp(-4, 62, easeInOut(clamp((t - 4) / (len - 14))));
  return (
    <CineStage t={t} len={len} p={p}>
      <g transform={liveCam(t, len, 960, 480, 1.0, 1.07, 8)}>
        <NightSky moonX={300} moonY={160} moonO={0.7} />
        <path d="M -100 520 L 300 380 L 560 460 L 860 360 L 1200 470 L 1500 380 L 1800 470 L 2020 420 L 2020 660 L -100 660 Z" fill="#0E2040" />
        {/* road shelf on the left with the broken guardrail */}
        <path d="M -100 380 Q 300 360 760 430 L 760 560 Q 380 500 -100 520 Z" fill="#2E415A" />
        <path d="M -100 380 Q 300 360 760 430" stroke="#DCEBF7" strokeWidth={12} fill="none" opacity={0.7} />
        {[160, 330, 500, 650].map((gx, i) => <rect key={i} x={gx} y={346 + i * 8} width={16} height={130} fill="#1A2334" />)}
        <path d="M 680 420 L 760 434 L 744 500 L 690 482 Z" fill="#9FB2C6" stroke="#070A12" strokeWidth={6} />
        {/* the dark ditch falling away to the right */}
        <path d="M 760 560 Q 1100 560 1300 640 Q 1600 760 2020 720 L 2020 1020 L 600 1020 Q 660 760 760 560 Z" fill="#0B1B33" />
        <path d="M 820 620 Q 1100 640 1400 740 Q 1700 820 2020 800 L 2020 1020 L 700 1020 Z" fill="#16335A" opacity={0.8} />
        {/* sparse pines in the ditch, swept by the falling headlights */}
        {[900, 1120, 1320, 1560, 1780].map((px, i) => <Pine key={i} x={px} y={650 + i * 42} s={0.72 + rnd(14, i) * 0.3} col="#0A2230" snow={0.55} />)}
        <g transform={`translate(${x} ${y}) rotate(${rot})`}>
          <Suv x={0} y={0} s={1.5} t={t} />
        </g>
        <g opacity={0.65}>{Array.from({ length: 16 }, (_, i) => {
          const age = mod(t - (i % 5) * 3, 44);
          return <circle key={i} cx={lerp(700, 1010, prog) - 40 - age * (3 + i % 3) * 0.6} cy={560 + (i % 4) * 26 + age * age * 0.09} r={5 + rnd(23, i) * 7} fill="#E3F1FD" opacity={clamp(1 - age / 44) * 0.8} />;
        })}</g>
        <Fog t={t} seed={21} o={0.8} />
      </g>
    </CineStage>
  );
};

// ================================================================================================
// BURY — nose-first into the ditch, tons of snow sliding down, the quiet mound, the locked cross-section
export const ShotBury: React.FC<any> = ({ t, len, p }) => {
  const mode = p.mode ?? 'slide';
  if (mode === 'quiet') {
    return (
      <CineStage t={t} len={len} p={p}>
        <g transform={liveCam(t, len, 960, 480, 1.0, 1.06, 6)}>
          <NightSky moonX={1400} moonY={180} moonO={0.8} />
          <path d="M -100 470 L 260 330 L 520 410 L 820 290 L 1160 420 L 1480 330 L 1800 430 L 2020 380 L 2020 660 L -100 660 Z" fill="#10223F" />
          <path d="M 740 290 L 800 350 L 750 370 L 700 400 L 650 420 L 700 350 Z" fill="#33537C" opacity={0.45} />
          {[90, 260, 430, 600, 1330, 1520, 1720, 1880].map((px, i) => <Pine key={i} x={px} y={590 + rnd(6, i) * 40} s={0.8 + rnd(8, i) * 0.4} />)}
          {/* the long snow mound over the car */}
          <path d="M -100 640 Q 300 600 620 560 Q 860 380 1080 400 Q 1340 430 1560 620 Q 1800 640 2020 610 L 2020 1020 L -100 1020 Z" fill="url(#cineDeepSnow)" />
          <path d="M 640 552 Q 860 384 1080 404 Q 1330 432 1540 610" stroke="#F3FAFF" strokeWidth={10} fill="none" opacity={0.75} />
          <path d="M 900 470 Q 1020 430 1160 520 Q 1300 600 1420 680" stroke="#86A9CB" strokeWidth={6} fill="none" opacity={0.5} />
          {/* a corner of the red SUV barely pokes out, with a wisp of steam off the hood */}
          <g transform="translate(1010 492) rotate(14)">
            <path d="M -92 22 Q -86 -14 -40 -22 L 70 -20 Q 104 -10 108 22 Z" fill="#8E3A40" stroke="#070A12" strokeWidth={7} />
            <path d="M -60 -18 Q -20 -30 30 -22" stroke="#EFC0A8" strokeWidth={6} fill="none" opacity={0.5} />
            <rect x={-30} y={-6} width={30} height={14} rx={3} fill="#FFD98D" opacity={0.8} />
          </g>
          {[0, 1, 2].map((i) => {
            const q = mod(t * 0.022 + i * 0.33, 1);
            return <ellipse key={i} cx={944 + q * 46 + Math.sin(q * 8 + i) * 14} cy={474 - q * 190} rx={18 + q * 34} ry={12 + q * 22} fill="#DCEEFF" opacity={(1 - q) * 0.3} />;
          })}
          <Fog t={t} seed={31} o={0.9} />
        </g>
      </CineStage>
    );
  }
  if (mode === 'locked') {
    // cross-section: packed snow pressing on every door like dry concrete
    const press = 1 + Math.sin(t * 0.06) * 0.03;
    return (
      <CineStage t={t} len={len} p={{ ...p, weather: 'none', flakes: 0 }}>
        <g transform={liveCam(t, len, 960, 480, 1.0, 1.04, 3)}>
          <rect width={1920} height={960} fill="#0B2240" />
          <ellipse cx={960} cy={480} rx={940} ry={560} fill="url(#cineCool)" opacity={0.22} />
          <text x={112} y={252} fontFamily="Bahnschrift, sans-serif" fontSize={24} letterSpacing="7" fill="#9FC3E2">CROSS-SECTION / THE CAR IN THE SNOW</text>
          <text x={1808} y={252} textAnchor="end" fontFamily="Bricolage Grotesque, sans-serif" fontWeight={800} fontSize={34} fill="#FFE6A4">PACKED SNOW = DRY CONCRETE</text>
          <g transform="translate(960 560)">
            <rect x={-900} y={-290} width={1800} height={600} rx={20} fill="#1B3A5E" />
            {/* snow strata */}
            {Array.from({ length: 46 }, (_, i) => (
              <path key={i} d={`M ${-860 + rnd(401, i) * 1720} ${-270 + rnd(403, i) * 540} l 30 -16 l 24 14 l -16 24 Z`} fill={i % 2 ? '#7FAAD2' : '#9CC8EA'} opacity={0.3} />
            ))}
            {/* the car */}
            <g transform="translate(0 -10) scale(1.5)">
              <ellipse cx={0} cy={56} rx={230} ry={22} fill="#06101E" opacity={0.6} />
              <path d="M -190 -16 L -168 -70 L -70 -80 L -40 -118 L 84 -118 L 120 -76 L 168 -64 Q 196 -56 196 -26 L 196 34 L -190 34 Z" fill="#9C3C43" stroke="#070A12" strokeWidth={7} strokeLinejoin="round" />
              <path d="M -36 -114 L 80 -114 L 112 -80 L -60 -80 Z" fill="#14263F" stroke="#070A12" strokeWidth={5} />
              <path d="M -10 -110 L -10 -82 M 40 -110 L 46 -82" stroke="#070A12" strokeWidth={6} />
              <circle cx={-120} cy={40} r={30} fill="#0A0D16" stroke="#05070D" strokeWidth={6} />
              <circle cx={124} cy={40} r={30} fill="#0A0D16" stroke="#05070D" strokeWidth={6} />
              <rect x={150} y={-34} width={38} height={18} rx={4} fill="#FFE6A8" opacity={0.8} />
            </g>
            {/* red pressure arrows pressing down out of the snow onto the roof, pulsing as the pack settles */}
            {[-470, -160, 160, 470].map((x, i) => (
              <g key={i} opacity={0.9}>
                <path d={`M ${x} ${-272 - Math.sin(t * 0.1 + i) * 5} L ${x} -204`} stroke={CINE.red} strokeWidth={9} strokeLinecap="round" />
                <path d={`M ${x - 24} -226 L ${x} -198 L ${x + 24} -226`} stroke={CINE.red} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            ))}
            {/* four door badges: every way out is sealed */}
            {[[-600, 'LOCKED'], [-200, 'SEALED'], [200, 'SEALED'], [600, 'LOCKED']].map(([x, tx], i) => (
              <g key={i} transform={`translate(${x} 172) scale(${press})`}>
                <rect x={-110} y={-30} width={220} height={60} rx={12} fill="#2A0F14" stroke={CINE.red} strokeWidth={5} />
                <g transform="translate(-76 2)" fill="none" stroke="#FF8B6A" strokeWidth={4}>
                  <rect x={-10} y={-4} width={20} height={17} rx={3} />
                  <path d="M -6 -4 V -10 Q 0 -18 6 -10 V -4" />
                </g>
                <text x={16} y={11} textAnchor="middle" fontFamily="Bricolage Grotesque, sans-serif" fontWeight={800} fontSize={30} fill="#FF8B6A" letterSpacing="2">{tx}</text>
              </g>
            ))}
          </g>
        </g>
      </CineStage>
    );
  }
  // mode slide: the car is already nose-down in the ditch while a wall of powder pours down the slope over it
  const cover = clamp((t - len * 0.3) / (len * 0.7));
  const tilt = 30 + Math.sin(t * 0.09) * 1.2;
  return (
    <CineStage t={t} len={len} p={p}>
      <g transform={liveCam(t, len, 960, 480, 1.0, 1.07, 9)}>
        <NightSky moonX={360} moonY={150} moonO={0.65} />
        {/* hillside: upper slope on the left dropping to the ditch on the right */}
        <path d="M -100 250 Q 260 240 620 320 Q 900 420 1180 560 L 1180 1020 L -100 1020 Z" fill="#D9EAF8" />
        <path d="M -100 330 Q 300 330 640 410 Q 900 500 1180 640 L 1180 1020 L -100 1020 Z" fill="#A9CBE6" opacity={0.8} />
        <path d="M 760 640 Q 1200 600 2020 640 L 2020 1020 L 760 1020 Z" fill="#31577F" />
        {[1340, 1540, 1740, 1900].map((px, i) => <Pine key={i} x={px} y={690 + (i % 2) * 30} s={0.86 + rnd(41, i) * 0.3} snow={0.6} />)}
        {/* the SUV, nose-down and tilted in the ditch */}
        <g transform={`translate(${lerp(1180, 1120, clamp(t / len))} ${lerp(590, 640, clamp(t / 30))}) rotate(${tilt})`}>
          <Suv x={0} y={0} s={1.55} t={t} />
        </g>
        {/* the slope lets go: rolling billows pouring down onto the car */}
        {Array.from({ length: 24 }, (_, i) => {
          const delay = (i % 8) * 0.07 + Math.floor(i / 8) * 0.05;
          const q = clamp((cover - delay) / 0.6);
          if (q <= 0) return null;
          const px = lerp(40 + rnd(51, i) * 520, 620 + rnd(53, i) * 860, easeOut(q));
          const py = lerp(190 + rnd(55, i) * 110, 610 + rnd(57, i) * 250, q * q);
          const r = 64 + rnd(59, i) * 84 + q * 76;
          return (
            <g key={i}>
              <circle cx={px + Math.sin(t * 0.12 + i) * 8} cy={py} r={r} fill={i % 3 === 0 ? '#EAF5FF' : i % 3 === 1 ? '#BFDDF6' : '#8FB6DA'} opacity={0.86} />
              <path d={`M ${px - r * 0.62 + Math.sin(t * 0.12 + i) * 8} ${py + r * 0.1} Q ${px + Math.sin(t * 0.12 + i) * 8} ${py - r * 0.82} ${px + r * 0.62 + Math.sin(t * 0.12 + i) * 8} ${py + r * 0.1}`} stroke="#FFFFFF" strokeWidth={10} fill="none" opacity={0.42} strokeLinecap="round" />
            </g>
          );
        })}
        <Snow t={t} n={140} seed={44} wind={2.2} h={960} streaks o={0.85} />
        <Fog t={t} seed={47} o={0.8} />
      </g>
    </CineStage>
  );
};

// ================================================================================================
// PLOW — the state plow right above him (cross-section), passing on the road, driving away
const PlowTruck: React.FC<{ x: number; y: number; s: number; t: number; facing?: 1 | -1 }> = ({ x, y, s, t, facing = 1 }) => {
  const flash = (Math.sin(t * 0.55) > 0 ? 1 : 0.25);
  return (
    <g transform={`translate(${x} ${y}) scale(${s * facing} ${s})`}>
      <ellipse cx={40} cy={16} rx={230} ry={26} fill="#050A14" opacity={0.55} />
      <g style={{ mixBlendMode: 'screen' }}>
        <ellipse cx={-190} cy={-40} rx={90} ry={64} fill="url(#cineHeadlight)" opacity={0.9} />
        <path d="M -200 -56 L -640 -140 L -640 70 L -200 -18 Z" fill="#FFE2A4" opacity={0.2} filter="url(#cineSoft)" />
      </g>
      {/* amber beacon */}
      <circle cx={30} cy={-148} r={56} fill="url(#cineLamp)" opacity={0.5 * flash + 0.2} />
      <rect x={14} y={-156} width={32} height={20} rx={5} fill="#FFB53A" opacity={0.55 + flash * 0.45} />
      {/* dump bed with salt */}
      <path d="M -40 -128 L 180 -128 L 196 -44 L -40 -44 Z" fill="#E0762B" stroke="#070A12" strokeWidth={8} strokeLinejoin="round" />
      <path d="M -40 -128 L 180 -128 L 186 -104 L -40 -104 Z" fill="#F1F6FA" opacity={0.85} />
      <path d="M -10 -96 L 176 -96" stroke="#FFB25C" strokeWidth={6} opacity={0.6} />
      {/* cab */}
      <path d="M -212 -44 L -196 -132 Q -190 -150 -160 -152 L -52 -152 Q -30 -148 -22 -128 L -6 -44 Z" fill="#F08A32" stroke="#070A12" strokeWidth={8} strokeLinejoin="round" />
      <path d="M -178 -62 L -166 -128 L -112 -128 L -118 -62 Z" fill="#31577F" stroke="#070A12" strokeWidth={5} />
      <path d="M -100 -128 L -50 -128 Q -38 -124 -32 -62 L -100 -62 Z" fill="#31577F" stroke="#070A12" strokeWidth={5} />
      <path d="M -178 -62 L -166 -128 L -140 -128 L -150 -62 Z" fill="#9CC8EA" opacity={0.45} />
      {/* front plow blade */}
      <path d="M -236 -60 L -300 -44 L -292 14 L -236 8 Z" fill="#FFC24A" stroke="#070A12" strokeWidth={8} strokeLinejoin="round" />
      <path d="M -284 -34 L -246 -44" stroke="#5A3A12" strokeWidth={6} opacity={0.6} />
      {/* wheels */}
      {[[-140, -4, 36], [60, -4, 36], [150, -4, 36]].map(([wx, wy, r], i) => (
        <g key={i}>
          <circle cx={wx} cy={wy} r={r} fill="#0A0D16" stroke="#05070D" strokeWidth={7} />
          <circle cx={wx} cy={wy} r={r * 0.45} fill="#6E8198" opacity={0.8} />
        </g>
      ))}
      {/* snow spray off the blade */}
      <g fill="#E3F1FD" opacity={0.8}>
        <path d={`M -292 6 Q ${-336 - Math.sin(t * 0.4) * 18} -30 -262 -130 Q -276 -34 -262 10 Z`} />
        <path d={`M -250 -40 Q ${-300 - Math.sin(t * 0.42 + 1) * 14} -70 -230 -140 Q -244 -70 -232 -30 Z`} opacity={0.72} />
        {Array.from({ length: 9 }, (_, i) => {
          const q = mod(t * 0.06 + i * 0.13, 1);
          return <circle key={i} cx={-300 - q * 150} cy={-8 - q * 60 + q * q * 60} r={5 + (1 - q) * 12} fill="#EAF5FF" opacity={0.8 * (1 - q * 0.4)} />;
        })}
      </g>
    </g>
  );
};

export const ShotPlow: React.FC<any> = ({ t, len, p }) => {
  const mode = p.mode ?? 'over';
  if (mode === 'over') {
    // cross-section: highway on top, twenty feet of snow, then the buried pocket with Dad below the plow
    const vib = Math.sin(t * 1.9) * 1.6;
    const truckX = lerp(260, 1500, clamp(t / (len - 6)));
    return (
      <CineStage t={t} len={len} p={{ ...p, weather: 'none', flakes: 0 }}>
        <g transform={liveCam(t, len, 960, 480, 1.0, 1.04, 3)}>
          <rect width={1920} height={960} fill="#07142A" />
          {/* surface strip */}
          <rect x={0} y={60} width={1920} height={190} fill="url(#cineNight)" />
          <path d="M 0 250 Q 480 242 960 252 Q 1440 244 1920 250 L 1920 280 L 0 280 Z" fill="#DCEBF7" />
          {[120, 1740].map((px, i) => <Pine key={i} x={px} y={244} s={0.78} />)}
          <g transform={`translate(${truckX} ${vib * 0.5})`}>
            <PlowTruck x={0} y={232} s={0.82} t={t} />
          </g>
          {/* the snow pack between road and car */}
          <rect x={0} y={280} width={1920} height={450} fill="#1B3A5E" />
          {Array.from({ length: 46 }, (_, i) => (
            <g key={i}>
              <path d={`M ${rnd(401, i) * 1920} ${296 + rnd(403, i) * 410} l 20 -11 l 14 9 l -10 14 Z`} fill="#7FAAD2" opacity={0.32} />
              <circle cx={rnd(405, i) * 1920} cy={296 + rnd(407, i) * 410} r={5 + rnd(409, i) * 9} fill="#07121F" stroke="#5E92C0" strokeWidth={2} opacity={0.6} />
            </g>
          ))}
          {/* the buried roof and Dad's pocket under it */}
          <path d="M 560 730 Q 960 640 1360 730 L 1360 900 L 560 900 Z" fill="#0A1729" />
          <path d="M 520 740 Q 960 620 1400 740" stroke="#9CC8EA" strokeWidth={10} fill="none" />
          <g transform={`translate(0 ${vib})`}>
            {/* vibration arcs running down from the road into the roof */}
            {[0, 1, 2, 3].map((i) => (
              <path key={i} d={`M ${truckX - 160 + i * 120} 292 q 30 18 60 0 q 30 -18 60 0`} stroke="#FFD98D" strokeWidth={5} fill="none" opacity={0.5 + Math.sin(t * 0.6 + i) * 0.3} />
            ))}
            <g transform="translate(960 810) scale(1.02)">
              <CineActor pose={livePose(t, [{ f: 0, p: { x: 0, y: 0, scale: 1.0, yaw: 0.1, tilt: -2, headTilt: 14, expr: 'worried', look: 0.1, armL: { a: 22, b: -24 }, armR: { a: 26, b: -22 } } }])} look={CAST.dad} shadow={0} />
            </g>
          </g>
          <path d="M 700 760 Q 960 700 1220 760" stroke="#F3FAFF" strokeWidth={7} fill="none" opacity={0.4} />
          {/* depth bracket */}
          <g transform="translate(1560 300)">
            <path d="M 0 0 V 452" stroke={CINE.gold} strokeWidth={5} />
            <path d="M -14 0 H 14 M -14 452 H 14" stroke={CINE.gold} strokeWidth={5} />
            <text x={-22} y={196} textAnchor="end" fontFamily="Bricolage Grotesque, sans-serif" fontWeight={800} fontSize={66} fill="#FFE6A4">20 FT</text>
            <text x={-22} y={240} textAnchor="end" fontFamily="Bahnschrift, sans-serif" fontSize={22} letterSpacing={4} fill="#9FC3E2">OVER HIS HEAD</text>
          </g>
          <Snow t={t} n={40} seed={51} wind={0.8} h={280} o={0.6} />
        </g>
      </CineStage>
    );
  }
  // surface: pass (truck rolls past the snowbank, yellow lights sweeping) / away (it drives off, tail lights fading)
  const away = mode === 'away';
  const truckX = away ? lerp(620, 2100, easeInOut(clamp(t / (len - 6)))) : lerp(-420, 2360, clamp(t / (len - 4)));
  return (
    <CineStage t={t} len={len} p={p}>
      <g transform={liveCam(t, len, 960, 470, 1.0, 1.06, 6)}>
        <NightSky moonX={away ? 500 : 300} moonY={160} moonO={0.7} />
        <path d="M -100 470 L 240 340 L 520 420 L 800 310 L 1140 430 L 1460 340 L 1800 440 L 2020 390 L 2020 640 L -100 640 Z" fill="#10223F" />
        {[70, 240, 420, 1560, 1740, 1900].map((px, i) => <Pine key={i} x={px} y={575 + rnd(6, i) * 34} s={0.78 + rnd(8, i) * 0.34} />)}
        <path d="M -100 600 Q 700 560 2020 600 L 2020 1020 L -100 1020 Z" fill="url(#cineDeepSnow)" />
        <path d="M -100 660 Q 700 630 2020 660 L 2020 900 Q 700 860 -100 900 Z" fill="#2C3E56" />
        <path d="M -100 790 Q 700 760 2020 790" stroke="#DCEBF7" strokeWidth={9} fill="none" opacity={0.32} strokeDasharray="70 54" />
        {/* tall plowed snowbank in the foreground */}
        <path d="M -100 900 Q 300 820 700 860 Q 1100 800 1500 850 Q 1800 820 2020 860 L 2020 1020 L -100 1020 Z" fill="#BFDDF6" />
        <path d="M -100 900 Q 300 820 700 860 Q 1100 800 1500 850 Q 1800 820 2020 860" stroke="#F3FAFF" strokeWidth={9} fill="none" opacity={0.7} />
        <g transform={`translate(${truckX} ${748 + Math.sin(t * 0.5) * 1.5})`}>
          <PlowTruck x={0} y={0} s={away ? 1.05 : 1.28} t={t} />
          {away ? (
            <g>
              <circle cx={-228} cy={-52} r={30} fill="url(#cineLamp)" opacity={0.8} />
              <circle cx={-228} cy={-52} r={14} fill="#FF5A4A" />
              <circle cx={190} cy={-52} r={30} fill="url(#cineLamp)" opacity={0.8} />
              <circle cx={190} cy={-52} r={14} fill="#FF5A4A" />
            </g>
          ) : null}
        </g>
        <Fog t={t} seed={61} o={0.7} />
      </g>
    </CineStage>
  );
};

// ================================================================================================
// MORNING — the storm clears, weak winter sun warms the snow pile hiding the car
export const ShotMorning: React.FC<any> = ({ t, len, p }) => {
  const clear = easeInOut(clamp(t / (len * 0.75)));
  const sun = lerp(0.25, 1, clear);
  return (
    <CineStage t={t} len={len} p={{ ...p, weather: 'day', flakes: 36, wind: 0.6 }}>
      <g transform={liveCam(t, len, 960, 470, 1.0, 1.08, 8)}>
        <rect x={-200} y={-100} width={2320} height={1400} fill="url(#cineDawn)" />
        <rect x={-200} y={-100} width={2320} height={1400} fill="url(#cineDay)" opacity={clear * 0.9} />
        <circle cx={1400} cy={230} r={460} fill="url(#cineHeadlight)" opacity={0.4 + sun * 0.5} />
        <circle cx={1400} cy={230} r={74} fill="#FFF8DE" opacity={0.4 + sun * 0.6} />
        {/* clouds breaking apart */}
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i} opacity={(1 - clear) * 0.85} transform={`translate(${lerp(0, (i - 2) * 210, clear)} ${lerp(0, -90 - i * 20, clear)})`}>
            <ellipse cx={200 + i * 380} cy={160 + (i % 2) * 80} rx={280 - i * 18} ry={84} fill="#B9C6DA" />
            <ellipse cx={300 + i * 380} cy={210 + (i % 2) * 70} rx={240} ry={70} fill="#8FA2BE" />
          </g>
        ))}
        {/* sun rays */}
        <g opacity={0.18 + sun * 0.22} style={{ mixBlendMode: 'screen' }}>
          {[-34, -16, 4, 22, 40].map((a, i) => (
            <path key={i} d={`M 1400 230 L ${1400 + Math.cos(((a + 180) * Math.PI) / 180) * 1500} ${230 - Math.sin(((a + 180) * Math.PI) / 180) * 1500} L ${1400 + Math.cos(((a + 186) * Math.PI) / 180) * 1500} ${230 - Math.sin(((a + 186) * Math.PI) / 180) * 1500} Z`} fill="#FFE3A6" opacity={0.5} />
          ))}
        </g>
        <path d="M -100 500 L 260 360 L 540 440 L 840 320 L 1180 450 L 1500 360 L 1820 460 L 2020 410 L 2020 660 L -100 660 Z" fill="#5E86B0" />
        <path d="M 840 320 L 900 380 L 850 400 L 800 424 L 760 440 L 800 372 Z" fill="#EAF4FF" opacity={0.5} />
        {[90, 250, 430, 1360, 1530, 1700, 1870].map((px, i) => <Pine key={i} x={px} y={600 + rnd(6, i) * 36} s={0.82 + rnd(8, i) * 0.36} snow={0.85} />)}
        {/* the snow pile, warm where the sun hits it */}
        <path d="M -100 640 Q 300 600 620 566 Q 860 380 1080 400 Q 1340 430 1560 620 Q 1800 640 2020 610 L 2020 1020 L -100 1020 Z" fill="url(#cineSnow)" />
        <ellipse cx={1180} cy={470} rx={420} ry={150} fill="#FFE0A8" opacity={0.25 + sun * 0.25} />
        <path d="M 640 560 Q 860 384 1080 404 Q 1330 432 1540 610" stroke="#FFFFFF" strokeWidth={10} fill="none" opacity={0.85} />
        <g transform="translate(1010 492) rotate(14)">
          <path d="M -92 22 Q -86 -14 -40 -22 L 70 -20 Q 104 -10 108 22 Z" fill="#8E3A40" stroke="#070A12" strokeWidth={7} />
          <rect x={-30} y={-6} width={30} height={14} rx={3} fill="#FFD98D" opacity={0.8} />
        </g>
        {/* sparkle on the snow crystals */}
        {Array.from({ length: 18 }, (_, i) => {
          const tw = 0.5 + 0.5 * Math.sin(t * 0.22 + i * 1.9);
          return <path key={i} d={`M ${700 + rnd(71, i) * 900} ${470 + rnd(73, i) * 260} l 0 -10 l 3 7 l 7 3 l -7 3 l -3 7 l -3 -7 l -7 -3 l 7 -3 Z`} fill="#FFFFFF" opacity={tw * 0.8} />;
        })}
        {/* a faint wisp of steam still rising */}
        <ellipse cx={928} cy={430} rx={40} ry={22} fill="#EAF4FF" opacity={0.22} />
      </g>
    </CineStage>
  );
};

// ================================================================================================
// AVALANCHE — a wall of snow breaks loose above and crashes over the car, burying him in dark
export const ShotAvalanche: React.FC<any> = ({ t, len, p }) => {
  const slide = clamp((t - 14) / 46);
  const dark = clamp((t - len * 0.72) / 20);
  return (
    <CineStage t={t} len={len} p={{ ...p, weather: 'night', flakes: 120, wind: 2.6 }}>
      <g transform={liveCam(t, len, 960, 480, 1.0, 1.07, 10)}>
        <rect width={1920} height={960} fill="#081426" />
        {/* slope: high on the left, dropping to the ditch on the right */}
        <path d="M -100 90 Q 420 130 760 300 Q 1100 470 1380 640 L 1380 1020 L -100 1020 Z" fill="#2C5A88" />
        <path d="M -100 90 Q 420 130 760 300 Q 1100 470 1380 640 L 1380 700 Q 1080 520 740 360 Q 400 200 -100 170 Z" fill="#A9CBE6" />
        <path d="M 1100 640 Q 1500 600 2020 650 L 2020 1020 L 1100 1020 Z" fill="#122B4D" />
        {/* the car, with the roof and Dad's tilted pocket below the slope */}
        <g transform="translate(1180 640) rotate(26)">
          <Suv x={0} y={0} s={1.5} t={t} />
        </g>
        {/* breaking crown at the top */}
        <g opacity={clamp(t / 12)}>
          <path d={`M ${-100} 100 L ${lerp(300, 620, slide)} ${lerp(96, 150, slide)} L ${lerp(240, 520, slide)} 260 Q 120 190 -100 190 Z`} fill="#EAF5FF" />
          {[0, 1, 2].map((i) => <path key={i} d={`M ${420 - i * 70 - slide * 260} ${130 + i * 26} l 40 -40 M ${470 - i * 70 - slide * 260} ${150 + i * 26} l 30 -46`} stroke="#FFFFFF" strokeWidth={8} opacity={clamp((48 - t) / 24)} strokeLinecap="round" />)}
        </g>
        {/* the wall of snow rolling down and over the car */}
        {Array.from({ length: 30 }, (_, i) => {
          const delay = (i % 10) * 0.055 + Math.floor(i / 10) * 0.06;
          const q = clamp((slide - delay) / 0.46);
          if (q <= 0) return null;
          const along = rnd(81, i);
          const px = lerp(-160 + along * 760, 520 + along * 1160, easeOut(q)) + Math.sin(t * 0.1 + i) * 14;
          const py = lerp(150 + along * 300, 480 + along * 320, q * q * 0.4) + Math.sin(t * 0.13 + i * 2) * 10;
          const r = 84 + rnd(83, i) * 108 + q * 92;
          return (
            <g key={i}>
              <circle cx={px} cy={py} r={r} fill={i % 4 === 0 ? '#DCEEFF' : i % 4 === 1 ? '#F3FAFF' : i % 4 === 2 ? '#C4DDF0' : '#E3F1FD'} opacity={0.97} />
              <path d={`M ${px - r * 0.62} ${py + r * 0.08} Q ${px} ${py - r * 0.8} ${px + r * 0.62} ${py + r * 0.08}`} stroke="#8FB6DA" strokeWidth={11} fill="none" opacity={0.38} strokeLinecap="round" />
            </g>
          );
        })}
        {/* snow dust blasting ahead of the front */}
        {Array.from({ length: 26 }, (_, i) => {
          const q = mod(t * (0.05 + (i % 5) * 0.01) + rnd(91, i), 1);
          return <circle key={i} cx={mod(200 + i * 70 + t * 6, 1920)} cy={300 + (i % 6) * 90 - q * 60 + q * q * 80} r={6 + rnd(93, i) * 12} fill="#EAF5FF" opacity={clamp(slide * 2) * 0.5 * (1 - q * 0.4)} />;
        })}
        {/* darkness closing in on the pocket: his legs are buried */}
        <rect width={1920} height={960} fill="#030812" opacity={dark * 0.86} />
        {dark > 0 ? (
          <g opacity={dark}>
            <circle cx={960} cy={520} r={360} fill="url(#cineCool)" opacity={0.14} />
            <g transform="translate(960 900) scale(1.5)">
              <CineActor pose={livePose(t, [{ f: 0, p: { x: 0, y: 0, scale: 1, yaw: 0.1, tilt: -4, headTilt: 8, expr: 'shock', look: 0.1, armL: { a: 30, b: -40 }, armR: { a: 34, b: -36 } } }])} look={CAST.dad} shadow={0} />
            </g>
            {/* snow pressing over his legs in the foreground */}
            <path d="M 380 960 Q 700 800 960 836 Q 1220 800 1540 960 Z" fill="#D9EAF8" opacity={0.9} />
            <path d="M 380 960 Q 700 800 960 836 Q 1220 800 1540 960" stroke="#FFFFFF" strokeWidth={8} fill="none" opacity={0.6} />
          </g>
        ) : null}
        <Fog t={t} seed={71} o={0.9} />
      </g>
    </CineStage>
  );
};

// ================================================================================================
// SURFACE — the ridge above him in daylight: the dog barks, the radio, the search, the team walks away
export const ShotSurface: React.FC<any> = ({ t, len, p }) => {
  const mode = p.mode ?? 'dog';
  const walk = mode === 'leaving' ? easeInOut(clamp(t / (len - 8))) : 0;
  const turn = mode === 'turnaway' ? easeInOut(clamp((t - 10) / 34)) : 0;
  const facing: 1 | -1 = mode === 'leaving' ? -1 : mode === 'turnaway' ? (turn > 0.45 ? -1 : 1) : 1;
  const handlerX = mode === 'leaving' ? lerp(1120, 300, walk) : mode === 'turnaway' ? lerp(1180, 1020, turn) : mode === 'radio' ? 940 : mode === 'search' ? 880 : 1020;
  const dogX = mode === 'leaving' ? lerp(1330, 160, walk) : mode === 'search' ? 560 + Math.sin(t * 0.1) * 26 : mode === 'dog' ? 1180 : 1260;
  const bark = mode === 'dog' ? Math.max(0, Math.sin(t * 0.36)) : 0;
  const keys: CineKey[] = mode === 'radio'
    ? [
        { f: 0, p: { x: handlerX, y: 700, scale: 1.6, yaw: 0.2, tilt: 0, armR: { a: 96, b: -130 }, headTilt: -4, expr: 'neutral', look: -0.2 } },
        { f: 20, p: { armR: { a: 92, b: -138 }, headTilt: -8 } },
        { f: len - 8, p: { armR: { a: 98, b: -128 }, headTilt: -2, expr: 'worried' } },
      ]
    : mode === 'search'
    ? [
        { f: 0, p: { x: handlerX, y: 700, scale: 1.56, yaw: 0.35, tilt: 14, armL: { a: 86, b: -18 }, armR: { a: 86, b: -18 }, headTilt: 12, expr: 'worried', look: -0.6 } },
        { f: 30, p: { tilt: 20, headTilt: 16, armL: { a: 94, b: -10 } } },
        { f: len - 8, p: { tilt: 16, armR: { a: 92, b: -14 } } },
      ]
    : mode === 'dog'
    ? [
        { f: 0, p: { x: handlerX, y: 700, scale: 1.5, yaw: 0.15, tilt: -4, armL: { a: 30, b: -30 }, armR: { a: 110, b: -20 }, headTilt: 6, expr: 'worried', look: 0.5 } },
        { f: 16, p: { headTilt: -4, expr: 'shock' } },
        { f: len - 8, p: { headTilt: 4, expr: 'worried' } },
      ]
    : mode === 'turnaway'
    ? [
        { f: 0, p: { x: handlerX, y: 700, scale: 1.56, yaw: 0.1, tilt: 0, armL: { a: 30, b: -30 }, armR: { a: 40, b: -60 }, headTilt: 4, expr: 'worried', look: 0.3 } },
        { f: 24, p: { armR: { a: 96, b: -60 }, headTilt: 10, look: -0.4, expr: 'tired' } },
        { f: len - 8, p: { tilt: 6, armR: { a: 74, b: -40 }, look: -0.7 } },
      ]
    : [
        { f: 0, p: { x: handlerX, y: 700, scale: 1.5, yaw: -0.25, tilt: 6, armR: { a: 86, b: -16 }, armL: { a: 30, b: -30 }, headTilt: 8, expr: 'worried', look: 0.4 } },
        { f: len - 8, p: { tilt: 8, armL: { a: 44, b: -24 } } },
      ];
  const pose = livePose(t, keys);
  const face = liveFace(t, mode === 'radio' ? [[0, 'neutral'], [len - 20, 'worried']] : mode === 'turnaway' ? [[0, 'worried'], [34, 'tired']] : [[0, 'worried'], [len - 8, 'worried']]);
  return (
    <CineStage t={t} len={len} p={{ ...p, weather: 'day', flakes: 46, wind: 0.7 }}>
      <g transform={liveCam(t, len, 960, 470, 1.0, 1.06, 6)}>
        <DaySky sunX={1420} sunY={170} o={0.8} />
        <path d="M -100 430 L 260 320 L 560 400 L 860 300 L 1200 420 L 1500 340 L 1820 430 L 2020 380 L 2020 640 L -100 640 Z" fill="#3E6C96" opacity={0.75} />
        <path d="M 860 300 L 920 356 L 870 376 L 820 400 L 780 416 L 820 352 Z M 1500 340 L 1550 390 L 1500 406 L 1450 430 L 1410 440 L 1460 384 Z" fill="#EAF4FF" opacity={0.55} />
        {[70, 230, 1420, 1600, 1780].map((px, i) => <Pine key={i} x={px} y={560 + rnd(6, i) * 30} s={0.7 + rnd(8, i) * 0.3} snow={0.8} />)}
        {/* snow ridge: the road shoulder drops away right in front of the camera */}
        <path d="M -100 560 Q 400 520 960 540 Q 1500 520 2020 560 L 2020 1020 L -100 1020 Z" fill="url(#cineSnow)" />
        <path d="M -100 560 Q 400 520 960 540 Q 1500 520 2020 560" stroke="#FFFFFF" strokeWidth={10} fill="none" opacity={0.85} />
        <path d="M 0 690 Q 500 650 1100 680 Q 1600 660 1920 690" stroke="#86A9CB" strokeWidth={6} fill="none" opacity={0.4} />
        {/* broken guardrail + patrol truck on the road behind */}
        <g opacity={0.95}>
          <PlowTruck x={mode === 'radio' ? 1520 : 1620} y={566} s={0.62} t={t} facing={mode === 'radio' ? 1 : 1} />
          <g transform="translate(280 560)">
            <rect x={0} y={-70} width={14} height={90} fill="#1A2334" />
            <rect x={104} y={-66} width={14} height={90} fill="#1A2334" />
            <path d="M -30 -56 L 60 -56 L 74 -14 L 40 -10 L 30 -34 L -10 -34 L -6 -8 L -34 -12 Z" fill="#9FB2C6" stroke="#070A12" strokeWidth={5} transform="rotate(18 40 -40)" />
          </g>
        </g>
        {/* the SAR dog */}
        <g transform={`translate(0 ${mode === 'dog' ? -bark * 14 : 0})`}>
          <CineDog x={dogX + (mode === 'dog' ? Math.sin(t * 0.3) * 4 : 0)} y={mode === 'search' ? 760 : 716} s={mode === 'search' ? 2.1 : 2.4} facing={mode === 'search' ? -1 : facing} t={t} />
        </g>
        {/* handler */}
        <CineActor pose={{ ...pose, ...face }} look={CAST.handler} />
        {/* leash */}
        <path d={`M ${handlerX + (facing === 1 ? 70 : -70) * 1.5} ${640} Q ${(handlerX + dogX) / 2} ${740} ${dogX + (facing === 1 ? -60 : 60)} ${mode === 'search' ? 700 : 660}`} stroke="#B44745" strokeWidth={7} fill="none" opacity={0.85} />
        {/* barks */}
        {mode === 'dog' ? (
          <g fill="none" stroke="#FFF3D0" strokeWidth={7} strokeLinecap="round">
            {[0, 1, 2].map((i) => {
              const q = mod(t * 0.3 + i * 0.3, 1);
              return <path key={i} d={`M ${dogX + 120} ${560 - i * 8} q ${40 + q * 70} ${-60 - q * 30} ${120 + q * 110} ${-20 - q * 40}`} opacity={0.75 * (1 - q) * clamp((len - t) / 6)} />;
            })}
          </g>
        ) : null}
        {/* radio waves */}
        {mode === 'radio' ? (
          <g fill="none" stroke="#7FD4FF" strokeWidth={6} strokeLinecap="round">
            {[0, 1, 2].map((i) => {
              const q = mod(t * 0.06 + i * 0.3, 1);
              return <path key={i} d={`M ${handlerX + 40 + q * 120} ${520 - q * 30} q ${30 + q * 60} ${-70 - q * 40} ${10 + q * 90} ${-150 - q * 60}`} opacity={0.8 * (1 - q)} />;
            })}
          </g>
        ) : null}
        {/* 30-second timer for leaving */}
        {mode === 'leaving' ? (
          <g transform="translate(1620 300)">
            <circle r={86} fill="#07101E" opacity={0.72} stroke="#33547A" strokeWidth={6} />
            <circle r={86} fill="none" stroke={CINE.red} strokeWidth={10} strokeDasharray={`${540 * clamp(1 - t / (len * 0.9))} 540`} transform="rotate(-90)" strokeLinecap="round" />
            <text x={0} y={8} textAnchor="middle" fontFamily="Bricolage Grotesque, sans-serif" fontWeight={800} fontSize={52} fill="#FF8B6A">{Math.max(0, Math.ceil(30 * (1 - clamp(t / (len * 0.9)))))}</text>
            <text x={0} y={36} textAnchor="middle" fontFamily="Bahnschrift, sans-serif" fontSize={18} letterSpacing={4} fill="#FFD9CC">SECONDS</text>
          </g>
        ) : null}
        {/* footprints in the snow behind the team */}
        {Array.from({ length: 7 }, (_, i) => (
          <ellipse key={i} cx={mod((mode === 'leaving' ? handlerX + 220 + i * 90 : 620 + i * 110), 1900)} cy={820 + (i % 2) * 22} rx={28} ry={11} fill="#8FB6DA" opacity={0.55} />
        ))}
        <Snow t={t} n={44} seed={83} wind={0.8} h={960} o={0.55} />
      </g>
    </CineStage>
  );
};

// ================================================================================================
// FLASH — three sharp flashes on the dark trunks, the handler sees it, turns, calls it in
export const ShotFlash: React.FC<any> = ({ t, len, p }) => {
  const mode = p.mode ?? 'triple';
  const hits = [14, 44, 74, 104, 134];
  const pulse = Math.max(0, ...hits.map((h) => clamp(1 - Math.abs(t - h) / 7)));
  const flashPos = { x: 1210, y: 560 };
  if (mode === 'triple') {
    return (
      <CineStage t={t} len={len} p={{ ...p, weather: 'day', flakes: 40, wind: 0.6 }}>
        <g transform={liveCam(t, len, 960, 480, 1.0, 1.07, 6)}>
          {/* afternoon forest wall: cold light behind tall dark trunks */}
          <rect width={1920} height={960} fill="#1D355C" />
          <ellipse cx={1100} cy={330} rx={980} ry={470} fill="url(#cineCool)" opacity={0.45} />
          <path d="M -100 640 Q 400 560 960 600 Q 1500 560 2020 620 L 2020 1020 L -100 1020 Z" fill="url(#cineSnow)" />
          <path d="M -100 640 Q 400 560 960 600 Q 1500 560 2020 620" stroke="#FFFFFF" strokeWidth={9} fill="none" opacity={0.6} />
          {[140, 360, 560, 760, 980, 1420, 1620, 1800].map((px, i) => (
            <g key={i}>
              <rect x={px - 34} y={-40} width={68} height={760} fill={i % 2 ? '#0C1B31' : '#10233F'} />
              <path d={`M ${px - 34} -40 L ${px - 12} -40 L ${px - 12} 720 L ${px - 34} 720 Z`} fill="#4E7CA8" opacity={0.6} />
              <path d={`M ${px + 14} -40 L ${px + 34} -40 L ${px + 34} 700 L ${px + 14} 700 Z`} fill="#071224" opacity={0.55} />
              <path d={`M ${px - 34} 520 L ${px - 12} 540 L ${px - 26} 560 Z M ${px + 34} 620 L ${px + 10} 640 L ${px + 28} 668 Z`} fill="#DCEBF7" opacity={0.85} />
              <path d={`M ${px - 70} 470 Q ${px} 440 ${px + 70} 470 L ${px + 70} 492 Q ${px} 462 ${px - 70} 492 Z`} fill="#EAF4FF" opacity={0.75} />
            </g>
          ))}
          {[0, 1, 2].map((i) => <Pine key={i} x={[250, 1300, 1720][i]} y={650} s={0.9 + i * 0.1} col="#0C2233" snow={0.75} />)}
          {/* the signal mirror propped on a snow-covered rock, catching the sun and throwing it back up the ridge */}
          <path d="M 1010 720 Q 1120 600 1220 620 Q 1330 610 1430 720 Z" fill="#A9CBE6" />
          <path d="M 1010 720 Q 1120 600 1220 620 Q 1330 610 1430 720" stroke="#F3FAFF" strokeWidth={8} fill="none" opacity={0.8} />
          <g transform="translate(1210 560) rotate(-14)">
            <rect x={-62} y={-88} width={124} height={176} rx={10} fill="#DCEBF7" stroke="#0A0C14" strokeWidth={9} />
            <path d="M -44 -66 L -8 -66 L -44 4 Z" fill="#FFFFFF" opacity={0.85} />
            <path d="M 8 66 L 44 40 L 44 66 Z" fill="#7FB6E0" opacity={0.8} />
          </g>
          {/* the sun flash: a hard star hammering one trunk, with a steady glint between pulses */}
          <g transform={`translate(${flashPos.x} ${flashPos.y})`} style={{ mixBlendMode: 'screen' }}>
            <circle r={150 + pulse * 280} fill="url(#cineHeadlight)" opacity={0.3 + pulse * 0.7} />
            <g opacity={0.34 + pulse * 0.66}>
              <path d={`M ${-200 - pulse * 180} 0 L ${200 + pulse * 180} 0 M 0 ${-200 - pulse * 180} L 0 ${200 + pulse * 180}`} stroke="#FFFFFF" strokeWidth={14} strokeLinecap="round" />
              <path d={`M ${-110 - pulse * 80} ${-110 - pulse * 80} L ${110 + pulse * 80} ${110 + pulse * 80} M ${110 + pulse * 80} ${-110 - pulse * 80} L ${-110 - pulse * 80} ${110 + pulse * 80}`} stroke="#FFF3D2" strokeWidth={8} strokeLinecap="round" opacity={0.9} />
              <circle r={26 + pulse * 34} fill="#FFFFFF" />
            </g>
          </g>
          {/* reflection glints running down the gap toward the road */}
          <path d={`M ${flashPos.x - 10} ${flashPos.y + 90} L 1040 880`} stroke="#FFF3D2" strokeWidth={7} opacity={0.34 + pulse * 0.5} strokeDasharray="18 22" />
          {/* one..two..three counter ticks */}
          <g transform="translate(1620 210)">
            <text x={0} y={0} textAnchor="middle" fontFamily="Bahnschrift, sans-serif" fontSize={22} letterSpacing={5} fill="#9FC3E2">FLASH PATTERN</text>
            {hits.map((h, i) => (
              <g key={i} transform={`translate(${-90 + i * 46} 30)`}>
                <circle r={15} fill={t >= h ? CINE.goldLight : '#1B3554'} stroke={CINE.gold} strokeWidth={3} />
              </g>
            ))}
          </g>
          <Fog t={t} seed={91} o={0.5} />
        </g>
      </CineStage>
    );
  }
  if (mode === 'turn') {
    // handler turns, spots the broken guardrail in the distance; something still flashing below it
    return (
      <CineStage t={t} len={len} p={{ ...p, weather: 'day', flakes: 40, wind: 0.6 }}>
        <g transform={liveCam(t, len, 960, 470, 1.0, 1.06, 6)}>
          <DaySky sunX={420} sunY={180} o={0.75} />
          <path d="M -100 420 L 300 320 L 620 400 L 920 330 L 1280 430 L 1580 360 L 1860 440 L 2020 400 L 2020 640 L -100 640 Z" fill="#3E6C96" opacity={0.75} />
          {/* the road edge and the broken guardrail at right, in the distance */}
          <path d="M -100 560 Q 600 520 2020 560 L 2020 1020 L -100 1020 Z" fill="url(#cineSnow)" />
          <path d="M 900 560 Q 1300 520 2020 520 L 2020 660 Q 1400 660 900 640 Z" fill="#2C3E56" />
          <g transform="translate(1290 530) scale(1.3)">
            <rect x={0} y={-90} width={16} height={110} fill="#1A2334" />
            <rect x={120} y={-84} width={16} height={110} fill="#1A2334" />
            <path d="M 130 -70 L 250 -100 L 232 -60 L 200 -70 L 180 -30 L 150 -40 L 170 -74 Z" fill="#9FB2C6" stroke="#070A12" strokeWidth={6} transform="rotate(24 200 -70)" />
            <path d="M -40 -74 L 40 -74 L 48 -38 L -40 -38 Z" fill="#9FB2C6" stroke="#070A12" strokeWidth={6} />
            {/* the glint below the gap */}
            {(() => { const q = 0.5 + 0.5 * Math.sin(t * 0.5); return (
              <g transform="translate(170 30)" style={{ mixBlendMode: 'screen' }}>
                <circle r={70 + q * 60} fill="url(#cineHeadlight)" opacity={0.5 + q * 0.4} />
                <path d="M -40 0 H 40 M 0 -40 V 40" stroke="#FFFFFF" strokeWidth={7} strokeLinecap="round" opacity={0.8} />
              </g>
            ); })()}
            <text x={190} y={120} textAnchor="middle" fontFamily="Bricolage Grotesque, sans-serif" fontWeight={800} fontSize={34} fill="#FFE6A4" stroke="#08121F" strokeWidth={6} paintOrder="stroke">50 YARDS</text>
          </g>
          {[160, 360, 560].map((px, i) => <Pine key={i} x={px} y={590 + rnd(6, i) * 24} s={0.74 + rnd(8, i) * 0.3} snow={0.8} />)}
          <CineActor pose={{ ...livePose(t, [
            { f: 0, p: { x: 700, y: 740, scale: 1.9, yaw: 0.1, tilt: 0, headTilt: 0, expr: 'worried', look: 0.2, armL: { a: 30, b: -30 }, armR: { a: 44, b: -60 } } },
            { f: 20, p: { yaw: 0.5, headTilt: 6, look: 0.9, expr: 'shock', armR: { a: 108, b: -20 } } },
            { f: len - 8, p: { yaw: 0.55, headTilt: 8, look: 0.95, armR: { a: 116, b: -14 } } },
          ]), ...liveFace(t, [[0, 'worried'], [20, 'shock']]) }} look={CAST.handler} />
          <Snow t={t} n={44} seed={93} wind={0.8} h={960} o={0.55} />
        </g>
      </CineStage>
    );
  }
  // shout / radio: handler with mic to mouth, the mirror still flashing far right, dog pulling toward the drop-off
  const isRadio = mode === 'radio';
  const keys: CineKey[] = [
    { f: 0, p: { x: 880, y: 760, scale: 1.95, yaw: 0.2, tilt: 0, armR: { a: 96, b: -132 }, headTilt: -4, expr: 'shock', look: 0.5 } },
    { f: 24, p: { headTilt: -8, tilt: 3, armR: { a: 92, b: -138 } } },
    { f: len - 10, p: { headTilt: -2, tilt: 0, armR: { a: 98, b: -130 }, expr: 'worried' } },
  ];
  return (
    <CineStage t={t} len={len} p={{ ...p, weather: 'day', flakes: 40, wind: 0.7 }}>
      <g transform={liveCam(t, len, 960, 470, 1.0, 1.06, 6)}>
        <DaySky sunX={1360} sunY={180} o={0.75} />
        <path d="M -100 430 L 300 330 L 640 410 L 980 310 L 1340 420 L 1620 350 L 1880 430 L 2020 390 L 2020 640 L -100 640 Z" fill="#3E6C96" opacity={0.75} />
        <path d="M -100 560 Q 600 520 2020 560 L 2020 1020 L -100 1020 Z" fill="url(#cineSnow)" />
        <path d="M 0 690 Q 500 650 1100 680 Q 1600 660 1920 690" stroke="#86A9CB" strokeWidth={6} fill="none" opacity={0.4} />
        {/* dark trunk wall at right with the flash on it */}
        <g>
          {[1420, 1600, 1780].map((px, i) => (
            <g key={i}><rect x={px - 26} y={140} width={52} height={560} fill={i % 2 ? '#0A1628' : '#0D1C33'} /><path d={`M ${px - 26} 140 L ${px - 10} 140 L ${px - 10} 700 L ${px - 26} 700 Z`} fill="#3D6690" opacity={0.45} /></g>
          ))}
          <g transform="translate(1520 430)" style={{ mixBlendMode: 'screen' }}>
            {(() => { const q = 0.45 + 0.55 * Math.abs(Math.sin(t * 0.25)); return (
              <g opacity={q}><circle r={150} fill="url(#cineHeadlight)" opacity={0.8} /><path d="M -110 0 H 110 M 0 -110 V 110" stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" /></g>
            ); })()}
          </g>
        </g>
        <CineActor pose={{ ...livePose(t, keys), ...liveFace(t, [[0, 'shock'], [40, 'worried']]) }} look={CAST.handler} />
        {/* handheld radio at his mouth with waves */}
        <g transform="translate(968 612) rotate(-14)">
          <rect x={-20} y={-40} width={40} height={78} rx={8} fill="#1B2433" stroke="#070A12" strokeWidth={6} />
          <rect x={-12} y={-86} width={10} height={48} rx={4} fill="#0B0F18" />
          <circle cx={0} cy={-14} r={7} fill={CINE.red} opacity={0.6 + 0.4 * Math.sin(t * 0.5)} />
        </g>
        {[0, 1, 2].map((i) => {
          const q = mod(t * 0.055 + i * 0.3, 1);
          return <path key={i} d={`M ${1030 + q * 130} ${560 - q * 40} q ${34 + q * 60} ${-64 - q * 40} ${20 + q * 90} ${-140 - q * 60}`} fill="none" stroke="#7FD4FF" strokeWidth={6} strokeLinecap="round" opacity={0.85 * (1 - q)} />;
        })}
        {/* the dog pulling toward the drop-off at right */}
        <CineDog x={1260 + Math.sin(t * 0.24) * 22} y={770} s={2.0} facing={1} t={t} />
        <Snow t={t} n={44} seed={95} wind={0.8} h={960} o={0.55} />
      </g>
    </CineStage>
  );
};
