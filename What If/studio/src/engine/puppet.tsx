import React from 'react';
import { clamp, easeInOut, lerp, mod, rnd } from './anim';
import { Pose, basePose, poseAt, joints, HEAD, LEG_LEN, turnWidth, limbSpread, faceAt, Expr } from './rig';
import { CINE } from './cine';

// A new drawing of our own cast for the cinematic pass: same pose language as the studio rig, but thicker
// silhouettes, a warm rim on the light side, readable eyes and real secondary motion. It is a new *look*,
// not a trace of any channel's character: our people, our parkas, our story.

export type CineLook = {
  skin: string;
  skinShade: string;
  hand: string;
  jacket: string;
  jacketShade: string;
  limb: string;
  shoe: string;
  accent: string;
  hair: string;
  face: string;
  hood?: boolean;
  beanie?: boolean;
  scarf?: boolean;
  rim: string;
};

export const CAST: Record<string, CineLook> = {
  dad: {
    skin: '#3A3040', skinShade: '#241E2D', hand: '#3A3040', jacket: '#3D6656', jacketShade: '#29483E',
    limb: '#253243', shoe: '#5A3A2B', accent: '#E8A748', hair: '#17131C', face: '#F4F1E8', hood: true, scarf: true,
    rim: '#FFD08A',
  },
  leo: {
    skin: '#443348', skinShade: '#2C2230', hand: '#443348', jacket: '#3F6FA8', jacketShade: '#2B4D7C',
    limb: '#45504A', shoe: '#E98B4B', accent: '#F2CB68', hair: '#19131B', face: '#F6F2E8', hood: true, rim: '#FFD59A',
  },
  sarah: {
    skin: '#493343', skinShade: '#30212E', hand: '#493343', jacket: '#8B4A55', jacketShade: '#68343E',
    limb: '#313C55', shoe: '#E4D2BC', accent: '#EFD7B2', hair: '#231820', face: '#F6F2E8', rim: '#FFCF9E',
  },
  handler: {
    skin: '#3A2E35', skinShade: '#241D24', hand: '#3A2E35', jacket: '#DE6D28', jacketShade: '#B14E1A',
    limb: '#263248', shoe: '#1D2230', accent: '#FFE27A', hair: '#1A151A', face: '#F6F2E8', hood: true, rim: '#FFE3A4',
  },
  rescuer: {
    skin: '#4A3A3B', skinShade: '#302426', hand: '#4A3A3B', jacket: '#E4EDF2', jacketShade: '#AFBFC9',
    limb: '#24324A', shoe: '#191F2E', accent: '#FF7A4A', hair: '#211A1B', face: '#F6F2E8', hood: true, rim: '#DFF2FF',
  },
};

export type CineKey = { f: number; p: Partial<Pose>; ease?: (t: number) => number };

/** Keys + a living layer: breathing, a small head counter-move, periodic blinks, loose cloth sway. */
export const livePose = (t: number, keys: CineKey[], from: Pose = basePose): Pose => {
  const p = poseAt(t, keys as any, from);
  const breath = Math.sin(t * 0.085);
  const micro = Math.sin(t * 0.041 + 1.3);
  const blink = mod(t + 23, 107) < 3 ? 1 : p.blink;
  return {
    ...p,
    y: p.y + breath * 1.3,
    tilt: p.tilt + micro * 0.45,
    headTilt: p.headTilt - breath * 1.1 + micro * 0.35,
    sway: p.sway + Math.sin(t * 0.11 + 0.8) * 2.2,
    blink,
    look: p.look + Math.sin(t * 0.027) * 0.06,
  };
};

/** Face swap through a blink, as in the reference's acting grammar. */
export const liveFace = (t: number, keys: [number, Expr][]) => faceAt(t, keys);

const P = (x: number, y: number) => ({ x, y });

const Face: React.FC<{ pose: Pose; look: CineLook; yaw?: number }> = ({ pose, look, yaw = 0 }) => {
  const ex = pose.look * 6;
  const ay = Math.min(1, Math.abs(yaw));
  const eyeY = HEAD.y - 4;
  const shut = pose.blink > 0.7;
  const eye = (cx: number) => {
    if (ay > 0.78 && Math.sign(cx) === (yaw > 0 ? -1 : 1)) return null;
    if (shut) return <path key={cx} d={`M ${cx - 12} ${eyeY + 2} Q ${cx} ${eyeY + 10} ${cx + 12} ${eyeY + 2}`} stroke={look.face} strokeWidth={5} fill="none" strokeLinecap="round" />;
    const big = pose.expr === 'shock';
    return (
      <g key={cx}>
        {/* bright sclera is the reference's high-contrast read; the iris and catchlight are ours */}
        <ellipse cx={cx + ex} cy={eyeY} rx={big ? 12 : 10} ry={big ? 15 : 12} fill="#F7F5EC" stroke="#0D0B12" strokeWidth={2.4} />
        <ellipse cx={cx + ex + (pose.expr === 'tired' ? 1.5 : 0)} cy={eyeY + 1.5} rx={big ? 5.2 : 4.6} ry={big ? 7.4 : 6.4} fill="#17121B" />
        <circle cx={cx + ex - 2.2} cy={eyeY - 2.6} r={2.1} fill="#FFFFFF" />
        {pose.expr === 'tired' ? <path d={`M ${cx - 13} ${eyeY + 16} Q ${cx} ${eyeY + 21} ${cx + 13} ${eyeY + 16}`} stroke="#8E7C93" strokeWidth={3.5} fill="none" /> : null}
      </g>
    );
  };
  const brows: Record<string, string> = {
    neutral: `M -32 ${eyeY - 21} Q -20 ${eyeY - 26} -10 ${eyeY - 21} M 10 ${eyeY - 21} Q 20 ${eyeY - 26} 32 ${eyeY - 21}`,
    happy: `M -32 ${eyeY - 24} Q -20 ${eyeY - 30} -10 ${eyeY - 24} M 10 ${eyeY - 24} Q 20 ${eyeY - 30} 32 ${eyeY - 24}`,
    shock: `M -32 ${eyeY - 32} Q -20 ${eyeY - 41} -8 ${eyeY - 32} M 8 ${eyeY - 32} Q 20 ${eyeY - 41} 32 ${eyeY - 32}`,
    worried: `M -33 ${eyeY - 20} L -11 ${eyeY - 29} M 11 ${eyeY - 29} L 33 ${eyeY - 20}`,
    oops: `M -33 ${eyeY - 18} L -11 ${eyeY - 14} M 11 ${eyeY - 14} L 33 ${eyeY - 18}`,
    tired: `M -32 ${eyeY - 17} Q -20 ${eyeY - 21} -10 ${eyeY - 18} M 10 ${eyeY - 18} Q 20 ${eyeY - 21} 32 ${eyeY - 17}`,
    cool: `M -32 ${eyeY - 19} L -10 ${eyeY - 21} M 10 ${eyeY - 22} L 32 ${eyeY - 19}`,
    smug: `M -32 ${eyeY - 23} L -10 ${eyeY - 19} M 10 ${eyeY - 23} L 32 ${eyeY - 27}`,
  };
  const mY = HEAD.y + 30;
  const mouth: Record<string, React.ReactNode> = {
    neutral: <path d={`M -11 ${mY} Q 0 ${mY + 5} 11 ${mY}`} stroke={look.face} strokeWidth={5} fill="none" strokeLinecap="round" />,
    happy: <path d={`M -18 ${mY - 3} Q 0 ${mY + 19} 18 ${mY - 3} Z`} fill={look.face} />,
    shock: <ellipse cx={0} cy={mY + 3} rx={10} ry={14} fill={look.face} />,
    worried: <path d={`M -16 ${mY + 5} Q -8 ${mY - 4} 0 ${mY + 4} Q 8 ${mY + 12} 16 ${mY + 4}`} stroke={look.face} strokeWidth={5} fill="none" strokeLinecap="round" />,
    oops: <path d={`M -14 ${mY + 1} Q 0 ${mY + 12} 15 ${mY - 2}`} stroke={look.face} strokeWidth={5} fill="none" strokeLinecap="round" />,
    tired: <path d={`M -11 ${mY + 5} Q 0 ${mY - 1} 11 ${mY + 5}`} stroke={look.face} strokeWidth={5} fill="none" strokeLinecap="round" />,
    cool: <path d={`M -12 ${mY + 3} Q 4 ${mY + 9} 16 ${mY - 5}`} stroke={look.face} strokeWidth={5} fill="none" strokeLinecap="round" />,
    smug: <path d={`M -12 ${mY + 3} Q 4 ${mY + 9} 16 ${mY - 5}`} stroke={look.face} strokeWidth={5} fill="none" strokeLinecap="round" />,
    dizzy: <path d={`M -14 ${mY + 5} Q -7 ${mY - 3} 0 ${mY + 5} Q 7 ${mY + 13} 14 ${mY + 5}`} stroke={look.face} strokeWidth={5} fill="none" />,
  };
  return (
    <g transform={`translate(${yaw * 22} 0) scale(${1 - 0.2 * ay} 1)`}>
      {eye(-21)}{eye(21)}
      {brows[pose.expr] ? <path d={brows[pose.expr]} stroke={look.face} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.92} /> : null}
      {mouth[pose.expr]}
      {pose.expr === 'shock' || pose.expr === 'oops' ? <path d={`M 49 ${HEAD.y - 36} q 7 11 0 18 q -7 -7 0 -18 Z`} fill="#A9DEFF" opacity={0.9} /> : null}
    </g>
  );
};

export const CineActor: React.FC<{ pose: Pose; look: CineLook; shadow?: number; rim?: number; breath?: number }> = ({ pose, look, shadow = 0, rim = 1, breath = 1 }) => {
  const j = joints(pose);
  const ink = '#0A0C14';
  const limb = (o: { root: any; mid: any; end: any }, w: number, shade: string) => {
    const d = `M ${o.root.x.toFixed(1)} ${o.root.y.toFixed(1)} L ${o.mid.x.toFixed(1)} ${o.mid.y.toFixed(1)} L ${o.end.x.toFixed(1)} ${o.end.y.toFixed(1)}`;
    return (
      <g>
        <path d={d} stroke={look.rim} strokeWidth={w + 3} opacity={0.34 * rim} fill="none" strokeLinecap="round" strokeLinejoin="round" transform="translate(-3 -3)" />
        <path d={d} stroke={ink} strokeWidth={w + 9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={d} stroke={shade} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    );
  };
  const hand = (o: { mid: any; end: any }, side: 1 | -1, kind: string) => {
    const ang = (Math.atan2(o.end.x - o.mid.x, o.end.y - o.mid.y) * 180) / Math.PI;
    return (
      <g transform={`translate(${o.end.x.toFixed(1)} ${o.end.y.toFixed(1)}) rotate(${-ang})`}>
        <ellipse cx={side * 9} cy={3} rx={6} ry={10} transform={`rotate(${side * -30} ${side * 9} 3)`} fill={look.hand} stroke={ink} strokeWidth={4} />
        {kind === 'point' ? (
          <g>
            <rect x={-4} y={8} width={9} height={24} rx={4.5} fill={look.hand} stroke={ink} strokeWidth={4} />
            <ellipse cx={0} cy={8} rx={12} ry={13} fill={look.hand} stroke={ink} strokeWidth={4} />
          </g>
        ) : (
          <ellipse cx={0} cy={10} rx={12} ry={15} fill={look.hand} stroke={ink} strokeWidth={4} />
        )}
        <path d={`M -5 16 L -5 23 M 3 17 L 3 24`} stroke={ink} strokeWidth={2.2} opacity={0.5} strokeLinecap="round" />
      </g>
    );
  };
  const boot = (o: { end: any }) => (
    <g transform={`translate(${o.end.x.toFixed(1)} ${o.end.y.toFixed(1)})`}>
      <path d={`M -17 -5 Q 0 -12 17 -5 L ${19 + pose.facing * 5} 11 Q 0 17 -19 11 Z`} fill={look.shoe} stroke={ink} strokeWidth={4.5} strokeLinejoin="round" />
      <path d={`M -16 8 Q 0 13 18 8`} stroke="#0B0E16" strokeWidth={4} opacity={0.6} fill="none" />
    </g>
  );
  const kw = turnWidth(pose.yaw);
  const sp = limbSpread(pose.yaw);
  const torso = (
    <g transform={`rotate(${pose.tilt}) translate(${pose.yaw * 5} 0) scale(${kw} ${1 / (1 + 0.012 * breath)})`}>
      {/* the parka: a broad, slightly asymmetric silhouette with a fur-lined hood and visible seams */}
      <path d="M -50 -116 Q 0 -130 50 -116 L 47 0 Q 20 14 0 13 Q -20 14 -47 0 Z" fill={look.rim} opacity={0.26 * rim} transform="translate(-4 -4)" />
      <path d="M -50 -116 Q 0 -130 50 -116 L 47 0 Q 20 14 0 13 Q -20 14 -47 0 Z" fill={look.jacket} stroke={ink} strokeWidth={6} strokeLinejoin="round" />
      <path d="M 12 -124 Q 34 -122 50 -116 L 47 0 Q 32 9 16 11 Z" fill={look.jacketShade} opacity={0.75} />
      <path d="M 0 -118 L 0 9" stroke={ink} strokeWidth={4} opacity={0.75} />
      <path d="M -40 -72 Q -18 -79 -4 -72 M 8 -72 Q 28 -78 42 -72" stroke={look.jacketShade} strokeWidth={4} fill="none" opacity={0.9} />
      <path d="M -38 -70 L -38 -36 M 38 -70 L 38 -36" stroke={ink} strokeWidth={3} opacity={0.55} />
      <path d={`M -35 -110 Q 0 -95 35 -110`} stroke={look.accent} strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.85} />
      {/* the loose scarf tail swings a beat behind the body */}
      {look.scarf ? (
        <g transform={`rotate(${pose.sway * 0.45} 14 -100)`}>
          <path d="M 14 -100 Q 34 -74 ${22 + pose.sway * 0.3} -34 L ${8 + pose.sway * 0.3} -40 Q 16 -72 4 -98 Z" fill={look.accent} stroke={ink} strokeWidth={4} strokeLinejoin="round" />
        </g>
      ) : null}
    </g>
  );
  const head = (
    <g transform={`rotate(${pose.tilt}) rotate(${pose.headTilt} 0 ${HEAD.y + 42})`}>
      {look.hood ? (
        <g>
          <path d={`M -76 ${HEAD.y + 20} Q -86 ${HEAD.y - 80} 0 ${HEAD.y - 86} Q 86 ${HEAD.y - 80} 76 ${HEAD.y + 20} Q 52 -104 0 -112 Q -52 -104 -76 ${HEAD.y + 20} Z`}
            fill={look.jacketShade} stroke={ink} strokeWidth={6} strokeLinejoin="round" />
          <path d={`M -68 ${HEAD.y + 8} Q -74 ${HEAD.y - 70} 0 ${HEAD.y - 76} Q 74 ${HEAD.y - 70} 68 ${HEAD.y + 8}`}
            fill="none" stroke={look.rim} strokeWidth={10} opacity={0.42 * rim} />
        </g>
      ) : null}
      <ellipse cx={0} cy={HEAD.y} rx={61} ry={66} fill={look.rim} opacity={0.28 * rim} transform="translate(-4 -4)" />
      <ellipse cx={0} cy={HEAD.y} rx={61} ry={66} fill={look.skin} stroke={ink} strokeWidth={6} />
      <path d={`M 12 ${HEAD.y - 58} Q 60 ${HEAD.y - 34} 59 ${HEAD.y + 16} Q 44 ${HEAD.y + 50} 18 ${HEAD.y + 60} Q 38 ${HEAD.y + 12} 24 ${HEAD.y - 20} Z`} fill={look.skinShade} opacity={0.7} />
      {!look.hood && !look.beanie ? <path d={`M -58 ${HEAD.y - 18} Q -62 ${HEAD.y - 74} 0 ${HEAD.y - 74} Q 60 ${HEAD.y - 74} 58 ${HEAD.y - 18} Q 40 ${HEAD.y - 48} 10 ${HEAD.y - 47} Q -30 ${HEAD.y - 45} -58 ${HEAD.y - 18} Z`} fill={look.hair} stroke={ink} strokeWidth={3} /> : null}
      {look.beanie ? <path d={`M -60 ${HEAD.y - 14} Q -64 ${HEAD.y - 78} 0 ${HEAD.y - 78} Q 64 ${HEAD.y - 78} 60 ${HEAD.y - 14} Z`} fill={look.jacket} stroke={ink} strokeWidth={5} /> : null}
      <Face pose={pose} look={look} yaw={pose.yaw} />
    </g>
  );
  const farFirst = pose.yaw < 0;
  return (
    <g>
      {shadow > 0 ? <ellipse cx={pose.x} cy={pose.y + LEG_LEN * pose.scale + 8} rx={78 * pose.scale} ry={13 * pose.scale} fill="#05080F" opacity={0.32 * shadow} /> : null}
      <g transform={`translate(${pose.x.toFixed(1)} ${pose.y.toFixed(1)}) scale(${pose.scale}) rotate(${pose.spin} 0 -90)`}>
        <g transform={`translate(0 ${LEG_LEN}) scale(1 ${1 - pose.squash}) translate(0 ${-LEG_LEN})`}>
          {farFirst ? <>{limb(j.legR, 15, look.limb)}{boot(j.legR)}{limb(j.legL, 15, look.limb)}{boot(j.legL)}</> : <>{limb(j.legL, 15, look.limb)}{boot(j.legL)}{limb(j.legR, 15, look.limb)}{boot(j.legR)}</>}
          {farFirst ? <>{limb(j.armR, 17, look.jacketShade)}{hand(j.armR, -1, pose.handR)}</> : <>{limb(j.armL, 17, look.jacketShade)}{hand(j.armL, 1, pose.handL)}</>}
          {torso}
          {farFirst ? <>{limb(j.armL, 17, look.jacketShade)}{hand(j.armL, 1, pose.handL)}</> : <>{limb(j.armR, 17, look.jacketShade)}{hand(j.armR, -1, pose.handR)}</>}
          {head}
          {/* drawstrings over the parka, swinging with the pose's secondary motion */}
          {look.hood ? (
            <g transform={`rotate(${pose.tilt})`}>
              <path d={`M -13 -108 Q ${-15 + pose.sway * 0.25} -87 ${-17 + pose.sway * 0.5} -65 M 13 -108 Q ${15 + pose.sway * 0.25} -87 ${17 + pose.sway * 0.5} -65`}
                stroke={look.accent} strokeWidth={5} fill="none" strokeLinecap="round" />
              <circle cx={-17 + pose.sway * 0.5} cy={-64} r={5} fill={look.accent} stroke={ink} strokeWidth={2.5} />
              <circle cx={17 + pose.sway * 0.5} cy={-64} r={5} fill={look.accent} stroke={ink} strokeWidth={2.5} />
            </g>
          ) : null}
        </g>
      </g>
    </g>
  );
};

/** Hand-only insert: a bruised hand (or a gloved rescuer's) at a given point, with finger poses. */
export const CineHand: React.FC<{ x: number; y: number; a: number; s?: number; glove?: string; open?: number }> = ({ x, y, a, s = 1, glove, open = 0.5 }) => {
  const ink = '#0A0C14';
  const fill = glove ?? '#4A3A42';
  return (
    <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
      <path d="M -32 46 Q -45 4 -28 -22 L 22 -22 Q 38 6 28 46 Z" fill={fill} stroke={ink} strokeWidth={6} strokeLinejoin="round" />
      {[-1, 0, 1].map((i) => (
        <path key={i} d={`M ${i * 16 - 5} -20 Q ${i * 16 - 5 + open * 5} -52 ${i * 16 + 3} -${54 + open * 14} Q ${i * 16 + 11} -50 ${i * 16 + 6} -20 Z`}
          fill={fill} stroke={ink} strokeWidth={5} strokeLinejoin="round" />
      ))}
      <path d={`M -34 0 Q -52 -12 -56 -32 Q -44 -36 -32 -22`} fill={fill} stroke={ink} strokeWidth={5} strokeLinejoin="round" />
      {glove ? <path d="M -26 30 Q 0 36 26 30" stroke={CINE.gold} strokeWidth={5} opacity={0.8} fill="none" /> : null}
    </g>
  );
};

/** A simple dog silhouette for the hill/rescue beat. */
export const CineDog: React.FC<{ x: number; y: number; s?: number; facing?: 1 | -1; t: number }> = ({ x, y, s = 1, facing = 1, t }) => {
  const step = Math.sin(t * 0.16) * 5;
  return (
    <g transform={`translate(${x} ${y}) scale(${facing * s} ${s})`}>
      <ellipse cx={0} cy={-45} rx={56} ry={29} fill="#1A1B24" stroke="#080A11" strokeWidth={5} />
      <path d="M -48 -52 Q -70 -78 -58 -86 Q -44 -82 -38 -64 Z" fill="#1A1B24" stroke="#080A11" strokeWidth={4} />
      <ellipse cx={-61} cy={-87} rx={20} ry={17} fill="#1A1B24" stroke="#080A11" strokeWidth={4} />
      <path d="M -74 -96 L -79 -118 L -64 -101 Z M -52 -99 L -46 -120 L -43 -98 Z" fill="#1A1B24" stroke="#080A11" strokeWidth={4} />
      <circle cx={-68} cy={-90} r={3.5} fill="#F5E9C9" />
      <path d={`M 30 -50 Q 58 -74 50 -92`} stroke="#1A1B24" strokeWidth={12} fill="none" strokeLinecap="round" />
      <path d={`M -30 -28 L ${-34 + step} 0 M 22 -28 L ${18 - step} 0`} stroke="#1A1B24" strokeWidth={11} strokeLinecap="round" />
    </g>
  );
};
