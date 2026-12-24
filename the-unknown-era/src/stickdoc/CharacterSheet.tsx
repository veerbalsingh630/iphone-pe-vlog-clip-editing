/**
 * Dev sheet: turnaround, expressions, visemes and the motion library on one frame.
 * Animated, so scrubbing it in Studio also tests walk/run/punch timing.
 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {HOST, OPERATOR, PETROV} from './characters';
import {VISEMES, Viseme} from './lipsync';
import {
  EXPR,
  autoBlink,
  block,
  hitReact,
  idle,
  locomotion,
  pointAt,
  punch,
  reachTo,
  seated,
  standPose,
} from './rig';
import {Outfit, Stickman} from './Stickman';

const BG = '#efe6d2';

const Label: React.FC<{x: number; y: number; children: React.ReactNode}> = ({x, y, children}) => (
  <text x={x} y={y} fontFamily="Inter, Arial, sans-serif" fontSize={18} fill="#6b5f55" textAnchor="middle">
    {children}
  </text>
);

export const StickCharacterSheet: React.FC = () => {
  const f = useCurrentFrame();
  const S = 230;
  const row1 = 300;
  const row2 = 560;
  const row3 = 1010;

  const turnaround: {o: Outfit; turn: number; back?: boolean; label: string}[] = [
    {o: HOST, turn: 0, label: 'host · front'},
    {o: HOST, turn: 0.55, label: 'host · 3/4'},
    {o: PETROV, turn: 0, label: 'Petrov · front'},
    {o: PETROV, turn: 0.6, label: 'Petrov · 3/4'},
    {o: PETROV, turn: 0.4, back: true, label: 'Petrov · back'},
    {o: OPERATOR, turn: 0.5, label: 'operator · 3/4'},
  ];

  const exprs: {label: string; apply: (p: ReturnType<typeof standPose>) => void}[] = [
    {label: 'neutral', apply: () => {}},
    {label: 'talk (AI)', apply: (p) => (p.face.mouth = VISEMES.AI)},
    {label: 'shock', apply: (p) => EXPR.shock(p.face, 1)},
    {label: 'worry + sweat', apply: (p) => {
      EXPR.worry(p.face, 1);
      p.face.sweat = 1;
      p.face.look = [-0.8, 0.2];
    }},
    {label: 'focus', apply: (p) => EXPR.focus(p.face, 1)},
    {label: 'smile', apply: (p) => {
      EXPR.smile(p.face, 1);
      p.face.eyes = 'happy';
    }},
    {label: 'angry', apply: (p) => {
      p.face.browAng = 0.9;
      p.face.mouth = {open: 0.3, wide: 0.8, round: 0, teeth: 1, smile: -0.5, lipIn: 0};
    }},
    {label: 'blink', apply: (p) => (p.face.blink = 0.6)},
  ];

  const visemes = Object.keys(VISEMES) as Viseme[];

  // motion library (row 3)
  const walk = locomotion(f * 0.016, {stride: 0.17}).pose;
  const run = locomotion(f * 0.04, {stride: 0.26, run: true}).pose;
  const pt = pointAt(idle(f), [0.7, 0.75], 1);
  pt.face.turn = 0.5;
  const jab = punch(standPose(), (f % 30) / 30);
  const blk = block(standPose(), 1);
  const hit = hitReact(standPose(), (f % 30) / 30);
  const sit = seated(standPose(), 1);
  const grab = reachTo(standPose(), [0.33, 0.52], 1);
  grab.lean = 0.2;

  const lib: {p: ReturnType<typeof standPose>; o: Outfit; label: string}[] = [
    {p: walk, o: HOST, label: 'walk'},
    {p: run, o: OPERATOR, label: 'run'},
    {p: pt, o: HOST, label: 'point'},
    {p: jab, o: PETROV, label: 'punch'},
    {p: blk, o: OPERATOR, label: 'block'},
    {p: hit, o: OPERATOR, label: 'hit react'},
    {p: sit, o: PETROV, label: 'sit'},
    {p: grab, o: HOST, label: 'reach / grab'},
  ];

  return (
    <AbsoluteFill style={{background: BG}}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        {turnaround.map((c, i) => {
          const p = idle(f, i);
          p.face.turn = c.turn;
          p.face.back = c.back;
          p.face.blink = autoBlink(f, i);
          const x = 170 + i * 300;
          return (
            <g key={i}>
              <Stickman id={`ta${i}`} pose={p} outfit={c.o} x={x} y={row1} scale={S} facing={1} t={f} />
              <Label x={x} y={row1 + 34}>
                {c.label}
              </Label>
            </g>
          );
        })}
        {exprs.map((e, i) => {
          const p = standPose();
          p.face.turn = 0.2;
          e.apply(p);
          const x = 130 + i * 236;
          return (
            <g key={i}>
              <svg x={x - 110} y={row2 - 190} width={220} height={190} viewBox={`${x - 110} ${row2 - 190} 220 190`}>
                <Stickman id={`ex${i}`} pose={p} outfit={i % 3 === 1 ? PETROV : i % 3 === 2 ? OPERATOR : HOST} x={x} y={row2 + 168} scale={340} t={f + i * 9} shadow={0} />
              </svg>
              <Label x={x} y={row2 + 22}>
                {e.label}
              </Label>
            </g>
          );
        })}
        {visemes.map((v, i) => {
          const p = standPose();
          p.face.turn = 0;
          p.face.mouth = VISEMES[v];
          const x = 100 + i * 143;
          return (
            <g key={v}>
              <svg x={x - 60} y={630} width={120} height={110} viewBox={`${x - 60} 630 120 110`}>
                <Stickman id={`vi${i}`} pose={p} outfit={HOST} x={x} y={630 + 340} scale={360} shadow={0} />
              </svg>
              <Label x={x} y={765}>
                {v}
              </Label>
            </g>
          );
        })}
        {lib.map((m, i) => {
          const x = 130 + i * 236;
          return (
            <g key={i}>
              <Stickman id={`lib${i}`} pose={m.p} outfit={m.o} x={x} y={row3} scale={200} t={f} />
              <Label x={x} y={row3 + 32}>
                {m.label}
              </Label>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
