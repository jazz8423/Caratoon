import React from 'react';
import { defineEpisode, Timeline, ShotMap, ShotProps } from '../../engine';
import timeline from './timeline.json';
import defs from './shotdefs.json';
import { PilotScene } from './scenes';

// The cinematic pilot: four real scenes from the episode, rebuilt in the reference's visual/motion grammar.
const DEFS = (defs as unknown as { shots: Record<string, { scene: string; p: any }> }).shots;

const SHOTS: ShotMap = Object.fromEntries(
  Object.keys(DEFS).map((id) => {
    const Shot: React.FC<ShotProps> = ({ t, len }) => <PilotScene def={DEFS[id]} t={t} len={len} />;
    return [id, Shot];
  }),
);

export const snowPilot = defineEpisode('SnowPilot', {
  timeline: timeline as unknown as Timeline,
  shots: SHOTS,
  grain: false,
  vignette: false,
  bg: '#000000',
});
