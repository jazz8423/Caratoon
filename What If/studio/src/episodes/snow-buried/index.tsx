import React from 'react';
import { defineEpisode, LookDef, Timeline } from '../../engine';
import timeline from './timeline.json';
import { SHOTS } from './shots';

// MEMORY: the warm, faded grade that holds while Dad remembers Leo (the bike, the thumb, the dinner table).
const memoryLook: LookDef = {
  grade: (lv) => `saturate(${1 - 0.22 * lv}) sepia(${0.3 * lv}) brightness(${1 + 0.07 * lv}) contrast(${1 - 0.06 * lv})`,
  Overlay: ({ lv }) => (
    <g opacity={lv}>
      <defs>
        <radialGradient id="sbMemVig" cx="50%" cy="48%" r="72%">
          <stop offset="52%" stopColor="#FFE2B0" stopOpacity="0" />
          <stop offset="100%" stopColor="#3A1E10" stopOpacity="0.62" />
        </radialGradient>
      </defs>
      <rect width={1920} height={1080} fill="url(#sbMemVig)" />
    </g>
  ),
};

export const snowBuried = defineEpisode('SnowBuried', {
  timeline: timeline as Timeline,
  shots: SHOTS,
  looks: { memory: memoryLook },
  grain: true,
  vignette: true,
  bg: '#060A18',
});
