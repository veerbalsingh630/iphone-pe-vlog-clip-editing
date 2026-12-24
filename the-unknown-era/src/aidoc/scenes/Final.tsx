/**
 * ENDING (6:30 – 7:00). Chips, code and power braid together; the night Earth; dawn over the three;
 * the closing question; the channel logo.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Stage, SvgLayer, camMove} from '../../ww3doc/components/Camera';
import {Logo, Motes, Rays} from '../../ww3doc/components/FX';
import {Globe, Stars} from '../../ww3doc/components/Globe';
import {Shot} from '../../ww3doc/components/Shots';
import {easeIn, easeInOut, easeOut, mixColor, prog} from '../../ww3doc/lib/math';
import {AP, JENSEN, MUSK, TRUMP} from '../cast';
import {BLUE, FONT, GOLD, NV} from '../components/Kit';
import {fAt, fEnd} from '../lib/time';
import {BigTitle, Lead, kk} from './common';

const STRANDS: [string, string, string][] = [
  ['CHIPS', NV, 'chips'],
  ['CODE', BLUE, 'code'],
  ['POLITICAL POWER', GOLD, 'political'],
];

/** three glowing strands braid into one rope */
export const Braid: React.FC<{t: number; d: number; at: number[]}> = ({t, d, at}) => {
  const tie = easeInOut(prog(t, at[2] + 20, d - 10));
  return (
    <AbsoluteFill style={{background: '#030408', transform: `scale(${1 + 0.08 * (t / d)})`}}>
      <svg width={1920} height={1080}>
        {STRANDS.map(([label, c], i) => {
          const k = kk(t, at[i] - 4, at[i] + 16);
          const off = (i - 1) * 2.1;
          const amp = 220 * (1 - tie) + 46 * tie;
          let dpath = '';
          for (let x = 0; x <= 1920; x += 20) {
            const y = 540 + Math.sin(x * 0.006 + off + t * 0.04) * amp * Math.min(1, x / 500 + tie);
            dpath += `${x === 0 ? 'M' : 'L'} ${x} ${y} `;
          }
          return (
            <g key={label} opacity={k}>
              <path d={dpath} stroke={c} strokeWidth={22} fill="none" strokeLinecap="round" opacity={0.25} style={{filter: 'blur(8px)'}} />
              <path d={dpath} stroke={c} strokeWidth={10} fill="none" strokeLinecap="round" strokeDasharray={`${1920 * 1.5 * k} 99999`} />
              <text x={200 + i * 120} y={200 + i * 70} fontFamily={FONT} fontWeight={900} fontSize={40} letterSpacing={8} fill={c} opacity={1 - tie}>
                {label}
              </text>
            </g>
          );
        })}
        <circle cx={1700} cy={540} r={40 + 20 * tie} fill="#fff" opacity={0.3 * tie} style={{filter: 'blur(14px)'}} />
      </svg>
    </AbsoluteFill>
  );
};

/** the night Earth turns; lines of light spread between cities */
export const NightEarth: React.FC<{t: number; d: number}> = ({t, d}) => {
  const links: [[number, number], [number, number]][] = [
    [[-122, 37], [121, 25]],
    [[-122, 37], [-0.1, 51.5]],
    [[-74, 40.7], [8.7, 50.1]],
    [[116, 40], [139.7, 35.7]],
    [[-97, 32.8], [-90, 35]],
    [[77, 28.6], [55, 25]],
  ];
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <svg width={1920} height={1080}>
        <Stars t={t} n={260} />
        <Globe
          t={t}
          cx={960}
          cy={600 + 120 * (1 - easeOut(t / d))}
          r={470}
          lon={-60 + t * 0.25}
          lat={25}
          mood="night"
          cityLights={1}
          graticule={0}
          lines={links.map(([a, b], i) => ({from: a, to: b, p: kk(t, 10 + i * 12, 60 + i * 12), color: [NV, BLUE, GOLD][i % 3], width: 3}))}
        />
      </svg>
    </AbsoluteFill>
  );
};

/** dawn on the horizon; three silhouettes watch it rise; then the light cools at "or will the race" */
export const Dawn: React.FC<{t: number; d: number; turn: number}> = ({t, d, turn}) => {
  const cam = camMove(easeInOut(t / d), {z: 1.25, y: 60}, {z: 1.0, y: 0});
  const rise = easeOut(prog(t, 0, turn + 40));
  const cool = kk(t, turn, turn + 50);
  const sky0 = mixColor('#ffb85a', '#5a6aa8', cool);
  const sky1 = mixColor('#3a1a2a', '#0a0c1a', cool);
  const people = [JENSEN, MUSK, TRUMP];
  return (
    <Stage cam={cam} background="#000">
      <SvgLayer depth={0.3}>
        <defs>
          <linearGradient id="dawnSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={sky1} />
            <stop offset="1" stopColor={sky0} />
          </linearGradient>
        </defs>
        <rect x={-400} y={-300} width={2720} height={1300} fill="url(#dawnSky)" />
        <circle cx={960} cy={860 - 260 * rise} r={150} fill={mixColor('#fff2c8', '#cfe0ff', cool)} opacity={0.95} style={{filter: 'blur(4px)'}} />
        <Rays t={t} x={960} y={860 - 260 * rise} color={mixColor(GOLD, BLUE, cool)} opacity={0.25} />
      </SvgLayer>
      <SvgLayer depth={1}>
        <ellipse cx={960} cy={2700} rx={2600} ry={1880} fill="#06070c" />
        {people.map((o, i) => {
          const p = AP.stand(t, i * 3, 0.1, [0, 0.3]);
          p.face.back = true;
          return <Lead key={i} id={`dw${i}`} pose={p} outfit={o} x={640 + i * 320} y={830} s={300} t={t} tint="#000" amount={0.85} rim={mixColor(GOLD, BLUE, cool)} shadow={0} />;
        })}
        <Motes t={t} n={30} color="#ffe2a0" opacity={0.3 * (1 - cool)} />
      </SvgLayer>
    </Stage>
  );
};

/** the closing question, assembled letter by letter */
export const Question: React.FC<{t: number; d: number}> = ({t, d}) => {
  const fade = 1 - easeIn(prog(t, d - 16, d));
  return (
    <AbsoluteFill style={{background: '#020306', opacity: fade}}>
      <svg width={1920} height={1080}>
        <Stars t={t} n={160} />
        <circle cx={960} cy={540} r={600} fill={GOLD} opacity={0.05} />
      </svg>
      <BigTitle t={t} y={360} size={86} lines={[["HUMANITY'S GREATEST INVENTION", '#ffffff'], ['— OR A NEW KIND OF', '#9fb0c8'], ['GLOBAL POWER?', GOLD]]} />
    </AbsoluteFill>
  );
};

export const LogoEnd: React.FC<{t: number; d: number}> = ({t, d}) => {
  const fade = 1 - easeIn(prog(t, d - 40, d - 4));
  return (
    <AbsoluteFill style={{background: '#000', opacity: fade}}>
      <svg width={1920} height={1080}>
        <Stars t={t} n={200} />
        <circle cx={960} cy={540} r={700} fill={GOLD} opacity={0.05} />
      </svg>
      <Logo t={t} />
    </AbsoluteFill>
  );
};

export const finalShots = (): Shot[] => {
  const braidAt = STRANDS.map(([, , w]) => fAt('e1', w) - fAt('e1'));
  const qAt = fEnd('e3') + 6;
  return [
    {at: fAt('e1') - 6, tr: 'dip', amb: 'space', hits: [[braidAt[0], 'ping'], [braidAt[1], 'ping'], [braidAt[2], 'ping']], render: (t, d) => <Braid t={t} d={d} at={braidAt} />},
    {at: fAt('e2'), tr: 'dip', amb: 'space', hits: [[0, 'riser']], render: (t, d) => <NightEarth t={t} d={d} />},
    {at: fAt('e3') - 4, tr: 'dip', amb: 'wind', hits: [[0, 'heartbeat']], render: (t, d) => <Dawn t={t} d={d} turn={fAt('e3', 'or') - fAt('e3') + 4} />},
    {at: qAt, tr: 'flash', amb: 'black', hits: [[0, 'impact']], render: (t, d) => <Question t={t} d={d} />},
    {at: qAt + 140, tr: 'dip', amb: 'black', hits: [[0, 'title']], render: (t, d) => <LogoEnd t={t} d={d} />},
  ];
};
