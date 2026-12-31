import React from 'react';
import { defineEpisode, Timeline, ShotMap, ShotProps } from '../../engine';
import timeline from './timeline.json';
import defs from './shotdefs.json';
import {
  ShotPass, ShotCab, ShotSeat, ShotTag, ShotPocket, ShotDiagram, ShotCrystals, ShotLayers,
  ShotBrace, ShotMirror, ShotHoldMirror, ShotAim, ShotPole, ShotShovels, ShotVoice, ShotHole, ShotPull,
} from '../snow-pilot/scenes';
import { ShotIce, ShotWarmth, ShotWater25, ShotVessels, ShotBody, ShotMelt } from './sci';
import { ShotSlide, ShotFall, ShotBury, ShotPlow, ShotMorning, ShotAvalanche, ShotSurface, ShotFlash } from './road';
import { ShotCrack, ShotPhone, ShotClose, ShotCave, ShotGap, ShotList } from './buried';
import { ShotKitchen, ShotLiving, ShotMemory } from './home';

// The full cinematic episode: the same 638.23 s story and the same real voiceover clock (words.json) as the
// original edit, re-cut into 103 longer shots and drawn in the pilot's language — 2.00:1, navy night grade,
// gold cards, HUD, all-caps captions, lit diagrams and held-pose acting.

const MAP: Record<string, React.FC<any>> = {
  // pilot sets reused as-is
  pass: ShotPass, cab: ShotCab, seat: ShotSeat, tag: ShotTag,
  pound: ShotPocket, diagram: ShotDiagram, crystals: ShotCrystals, layers: ShotLayers,
  brace: ShotBrace, mirror: ShotMirror, hold: ShotHoldMirror, aim: ShotAim,
  pole: ShotPole, shovels: ShotShovels, voice: ShotVoice, hole: ShotHole, pull: ShotPull,
  // science diagrams
  ice: ShotIce, warmth: ShotWarmth, water25: ShotWater25, vessels: ShotVessels, body: ShotBody, melt: ShotMelt,
  // road / exterior
  slide: ShotSlide, fall: ShotFall, bury: ShotBury, plow: ShotPlow, morning: ShotMorning,
  avalanche: ShotAvalanche, surface: ShotSurface, flash: ShotFlash,
  // buried / interior
  crack: ShotCrack, phone: ShotPhone, close: ShotClose, cave: ShotCave, gap: ShotGap, list: ShotList,
  // home and memories
  kitchen: ShotKitchen, living: ShotLiving, memory: ShotMemory,
};

const DEFS = (defs as unknown as { shots: Record<string, { scene: string; p: any }> }).shots;

const SHOTS: ShotMap = Object.fromEntries(
  Object.keys(DEFS).map((id) => {
    const Shot: React.FC<ShotProps> = ({ t, len }) => {
      const def = DEFS[id];
      const C = MAP[def.scene] ?? ShotPass;
      return <C t={t} len={len} p={def.p ?? {}} />;
    };
    return [id, Shot];
  }),
);

export const snowCine = defineEpisode('SnowCine', {
  timeline: timeline as unknown as Timeline,
  shots: SHOTS,
  grain: false,
  vignette: false,
  bg: '#000000',
});
