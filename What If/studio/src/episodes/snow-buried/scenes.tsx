import React from 'react';
import { SnowDefs } from './art';
import { RoadScene } from './road';
import { CabScene, SideWindowScene, PhoneScene } from './car';
import { CutawayScene, DadCloseScene } from './under';
import { HomeScene } from './home';
import { ScienceScene } from './science';
import { RescueScene } from './rescue';

// Every shot in the episode is one scene family plus a params object (shotdefs.json, written by tools/build_plan.py).
// SnowDefs (gradients + blur filters the snow art uses) is mounted once per shot, inside the shot's own <svg>.
export type SceneDef = { scene: string; p: Record<string, any> };

export const Scene: React.FC<{ def: SceneDef; t: number; len: number }> = ({ def, t, len }) => {
  const p = def.p ?? {};
  let el: React.ReactNode = null;
  switch (def.scene) {
    case 'road': el = <RoadScene t={t} len={len} p={p} />; break;
    case 'cab': el = <CabScene t={t} len={len} p={p} />; break;
    case 'side': el = <SideWindowScene t={t} len={len} p={p} />; break;
    case 'phone': el = <PhoneScene t={t} len={len} p={p} />; break;
    case 'under': el = <CutawayScene t={t} len={len} p={p} />; break;
    case 'close': el = <DadCloseScene t={t} len={len} p={p} />; break;
    case 'home': el = <HomeScene t={t} len={len} p={p} />; break;
    case 'sci': el = <ScienceScene t={t} len={len} p={p} />; break;
    case 'res': el = <RescueScene t={t} len={len} p={p} />; break;
    default: el = null;
  }
  return (
    <g>
      <SnowDefs />
      {el}
    </g>
  );
};
