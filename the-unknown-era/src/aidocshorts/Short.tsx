/** The five Shorts cut from "Jensen Huang, Elon Musk & Trump: The Battle for AI Supremacy" (scripts/build-aidoc-shorts.py) */
import React from 'react';
import {ShortData, VerticalShort} from '../shorts/VerticalShort';
import data from './shorts.json';

export const AIDOC_SHORTS = data.shorts as ShortData[];

export const AIDocShort: React.FC<{id: string}> = ({id}) => (
  <VerticalShort s={AIDOC_SHORTS.find((x) => x.id === id) ?? AIDOC_SHORTS[0]} outro={['THE BATTLE FOR', 'AI SUPREMACY']} />
);
