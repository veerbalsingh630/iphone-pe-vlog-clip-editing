/** The three Shorts cut from "What If Your College Degree Becomes WORTHLESS Tomorrow?" (scripts/build-degree-shorts.py) */
import React from 'react';
import {ShortData, VerticalShort} from '../shorts/VerticalShort';
import data from './shorts.json';

export const DEGREE_SHORTS = data.shorts as ShortData[];

export const DegreeShort: React.FC<{id: string}> = ({id}) => (
  <VerticalShort s={DEGREE_SHORTS.find((x) => x.id === id) ?? DEGREE_SHORTS[0]} outro={['WHAT IF YOUR DEGREE', 'BECOMES WORTHLESS?']} />
);
