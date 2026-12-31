import React from 'react';
import { ShotMap, ShotProps } from '../../engine';
import defs from './shotdefs.json';
import { Scene, SceneDef } from './scenes';

// The shot map is generated from shotdefs.json by tools/build_plan.py: each shot id is its scene + params.
const DEFS = (defs as unknown as { shots: Record<string, SceneDef> }).shots;

export const SHOT_IDS = Object.keys(DEFS);

const makeShot = (def: SceneDef): React.FC<ShotProps> => {
  const Shot: React.FC<ShotProps> = ({ t, len }) => <Scene def={def} t={t} len={len} />;
  return Shot;
};

export const SHOTS: ShotMap = Object.fromEntries(SHOT_IDS.map((id) => [id, makeShot(DEFS[id])]));
