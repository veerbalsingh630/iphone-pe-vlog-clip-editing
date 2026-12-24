import React from 'react';
import {AbsoluteFill, random, Sequence, useCurrentFrame} from 'remotion';
import {Camera, Layer, Stage} from '../components/CameraMovement';
import {Dust, Flash, GlitchBurst, LensStreak, LightRays} from '../components/Effects';
import {RobotBody} from '../components/characters/Robot';
import {RobotHand} from '../components/characters/Hands';
import {HumanFace, RobotFace} from '../components/characters/Faces';
import {Walker} from '../components/characters/Walker';
import {armTip, Conveyor, FactoryHall, RobotArm, Sparks} from '../components/environment/Factory';
import {ChipBlueprint} from '../components/environment/Tech';
import {Globe} from '../components/environment/Globe';
import {NeuralNetwork} from '../components/environment/Networks';
import {Hud, SceneTitle, ScenarioTag} from '../components/Typography';
import {DataNoise} from '../components/Transitions';
import {blink, ease, kf, shake} from '../lib/anim';
import {project} from '../lib/shapes';
import {COLORS, rajdhani} from '../lib/fonts';
import {SHOTS} from '../timeline';

const S = SHOTS.s3;
const T0 = 18;

/* 3A — "machines designing new technology": a chip lays itself out while an arm places parts. */
const Design: React.FC = () => {
  const f = useCurrentFrame();
  const t = T0 + f / 30;
  const prog = kf(f, [0, 78], [0.08, 1], ease.soft);
  const lift = kf(f, [58, 86], [0, 1], ease.out); // "...new technology"
  const sk = shake('3a', f, 2);
  // the arm hops between pads
  const hop = Math.floor(f / 18);
  const ph = (f % 18) / 18;
  const tgt = (k: number) => ({a1: -0.25 - random(`3a-a1-${k}`) * 0.45, a2: -1.2 - random(`3a-a2-${k}`) * 0.5, a3: -1.0 - random(`3a-a3-${k}`) * 0.3});
  const A = tgt(hop);
  const B = tgt(hop + 1);
  const e = ease.inOut(Math.min(1, ph * 1.6));
  const a1 = A.a1 + (B.a1 - A.a1) * e;
  const a2 = A.a2 + (B.a2 - A.a2) * e;
  const a3 = A.a3 + (B.a3 - A.a3) * e;
  const tip = armTip(1120, 1960, 1.25, a1, a2, a3, true);
  return (
    <Camera x={kf(f, [0, 92], [-60, 50]) + sk.x} y={kf(f, [0, 92], [-90, 40], ease.inOut) + sk.y} zoom={kf(f, [0, 92], [1.28, 1.04], ease.soft)} rot={kf(f, [0, 92], [-2.5, 1])} background="#01040a">
      <Layer depth={0.2}>
        <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 45% at 50% 60%, #0b2a3c 0%, #030812 60%, #010205 100%)'}} />
        <Dust count={40} seed="3a-d" color="#8df0ff" opacity={0.4} size={2} />
      </Layer>
      {/* holo table: the blueprint lies on a plane, tilted away from camera */}
      <Layer depth={0.85}>
        <AbsoluteFill style={{perspective: 1500, perspectiveOrigin: '50% 30%'}}>
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 620,
              width: 1080,
              height: 1080,
              transform: `rotateX(56deg) rotateZ(${kf(f, [0, 92], [-14, 8])}deg) scale(1.25)`,
              transformOrigin: '50% 50%',
            }}
          >
            <svg viewBox="0 0 1080 1080" width={1080} height={1080} style={{overflow: 'visible'}}>
              <rect x={0} y={0} width={1080} height={1080} fill="#02111a" opacity={0.85} />
              <ChipBlueprint id="3a-chip" progress={prog} t={t} />
              <rect x={0} y={0} width={1080} height={1080} fill="none" stroke="#3fe3ff" strokeWidth={4} opacity={0.6} />
            </svg>
          </div>
        </AbsoluteFill>
      </Layer>
      {/* hologram of the finished chip rising off the table */}
      <Layer depth={0.95}>
        <Stage>
          <defs>
            <linearGradient id="3a-holo" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0" stopColor="#3fe3ff" stopOpacity={0.5} />
              <stop offset="1" stopColor="#3fe3ff" stopOpacity={0} />
            </linearGradient>
          </defs>
          <g opacity={lift} transform={`translate(540 ${1130 - lift * 330})`}>
            {/* isometric chip */}
            <polygon points="0,-110 190,0 0,110 -190,0" fill="#0a2a3a" stroke="#8df0ff" strokeWidth={4} />
            <polygon points="-190,0 0,110 0,150 -190,40" fill="#06202d" stroke="#3fe3ff" strokeWidth={3} />
            <polygon points="190,0 0,110 0,150 190,40" fill="#041821" stroke="#3fe3ff" strokeWidth={3} />
            <polygon points="0,-60 104,0 0,60 -104,0" fill="#3fe3ff" opacity={0.25 + 0.15 * Math.sin(t * 8)} />
            {new Array(9).fill(0).map((_, i) => (
              <line key={i} x1={-150 + i * 20} y1={-28 - (i * 11)} x2={-150 + i * 20 + 44} y2={-28 - i * 11 + 25} stroke="#bff6ff" strokeWidth={2} opacity={0.6} />
            ))}
          </g>
        </Stage>
      </Layer>
      <Layer depth={1.1}>
        <Stage>
          <RobotArm id="3a-arm" x={1120} y={1960} scale={1.25} a1={a1} a2={a2} a3={a3} tool="gripper" grip={0.3 + 0.4 * Math.sin(f * 0.35)} accent="#3fe3ff" flip />
          <circle cx={tip.x} cy={tip.y} r={16} fill="#bff6ff" opacity={0.5 + 0.5 * Math.sin(f)} />
          <circle cx={tip.x} cy={tip.y} r={60} fill="#3fe3ff" opacity={0.15} />
        </Stage>
      </Layer>
      <Hud x={80} y={262} text={`AI DESIGN LOOP  ·  LAYOUT ${Math.round(prog * 100)}%`} color={COLORS.cyan} size={26} opacity={kf(f, [4, 12], [0, 0.9])} />
      <LensStreak x={540} y={800} width={1200} opacity={lift * 0.7} />
    </Camera>
  );
};

/* 3B — "running entire industries": tracking shot down a robotic production line. */
const Factory: React.FC = () => {
  const f = useCurrentFrame();
  const t = T0 + (S[1] + f) / 30;
  const g = S[1] + f;
  const sk = shake('3b', f, 3, 0.08);
  const arms = [-260, 160, 580, 1000, 1420];
  return (
    <Camera x={kf(f, [0, 54], [-300, 300], ease.linear) + sk.x} y={sk.y} zoom={1.08} background="#05080d">
      <Layer depth={0.35}>
        <Stage margin={600}>
          <FactoryHall id="3b-hall" t={t} />
        </Stage>
      </Layer>
      <Layer depth={0.6} opacity={0.75}>
        <Stage margin={600}>
          {/* second line in the background */}
          <Conveyor x={-900} y={1250} w={2900} frame={g} speed={6} item="torso" spacing={260} />
          {[-700, -300, 100, 500, 900, 1300, 1700].map((x, i) => {
            const a1 = 0.35 + Math.sin(g * 0.12 + i) * 0.25;
            const a2 = 1.4 + Math.sin(g * 0.1 + i * 2) * 0.25;
            return <RobotArm key={i} id={`3b-bga${i}`} x={x} y={1250} scale={0.6} a1={a1} a2={a2} a3={0.8} dark accent="#ffb347" />;
          })}
        </Stage>
      </Layer>
      <Layer depth={1}>
        <Stage margin={700}>
          <Conveyor x={-1100} y={1560} w={3300} frame={g} speed={9} item="torso" spacing={420} />
          {arms.map((x, i) => {
            const a1 = 0.55 + Math.sin(g * 0.16 + i * 1.3) * 0.22;
            const a2 = 1.25 + Math.sin(g * 0.13 + i * 0.7) * 0.2;
            const a3 = 0.9 + Math.sin(g * 0.2 + i) * 0.2;
            const tp = armTip(x, 1560, 1.05, a1, a2, a3);
            return (
              <g key={i}>
                <RobotArm id={`3b-a${i}`} x={x} y={1560} scale={1.05} a1={a1} a2={a2} a3={a3} accent="#ffb347" />
                <Sparks x={tp.x} y={tp.y} frame={g} seed={`3b-s${i}`} rate={3} on={Math.sin(g * 0.3 + i * 2) > -0.4} />
              </g>
            );
          })}
          <rect x={-1100} y={1680} width={3300} height={900} fill="#05080c" />
          <rect x={-1100} y={1682} width={3300} height={4} fill="#ffb347" opacity={0.4} />
        </Stage>
      </Layer>
      {/* foreground arm rushing past */}
      <Layer depth={1.9} blur={6}>
        <Stage margin={900}>
          <RobotArm id="3b-fg" x={760} y={2300} scale={2.4} a1={-0.4 + Math.sin(g * 0.05) * 0.1} a2={-1.1} a3={-0.6} dark accent="#ffb347" />
        </Stage>
      </Layer>
      <LightRays x={300} y={0} color="255,190,120" count={6} spread={60} length={2000} opacity={0.12} seed="3b-r" angle={18} />
      <Hud x={80} y={262} text="◉ PRODUCTION  ·  AUTONOMOUS MODE" color={COLORS.amber} size={26} opacity={kf(f, [2, 8], [0, 0.9])} />
    </Camera>
  );
};

/** Holographic system panel orbiting the globe. */
const Panel: React.FC<{x: number; y: number; w: number; h: number; label: string; t: number; solveAt: number; f: number; kind: number}> = ({x, y, w, h, label, t, solveAt, f, kind}) => {
  const solved = kf(f, [solveAt, solveAt + 8], [0, 1], ease.out);
  const col = solved > 0.5 ? '#3fe3ff' : '#ff5a4a';
  const pts = new Array(28).fill(0).map((_, n) => {
    const u = n / 27;
    const noisy = Math.sin(u * 40 + t * 9 + kind) * 0.35 + (random(`pn-${kind}-${n}-${Math.floor(t * 8)}`) - 0.5) * 0.6;
    const smooth = kind % 2 ? Math.sin(u * Math.PI) * 0.7 : -0.6 + u * 1.2;
    const v = noisy * (1 - solved) + smooth * solved;
    return `${x + 20 + u * (w - 40)},${y + h * 0.6 - v * h * 0.25}`;
  });
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={10} fill="#031520" fillOpacity={0.78} stroke={col} strokeWidth={2.5} />
      <rect x={x} y={y} width={w} height={40} rx={10} fill={col} opacity={0.18} />
      <text x={x + 16} y={y + 28} fill={col} fontFamily={rajdhani} fontWeight={700} fontSize={22} letterSpacing={3}>
        {label}
      </text>
      <text x={x + w - 16} y={y + 28} fill={col} fontFamily={rajdhani} fontWeight={700} fontSize={20} letterSpacing={2} textAnchor="end">
        {solved > 0.5 ? 'OPTIMIZED' : 'COMPLEX'}
      </text>
      <polyline points={pts.join(' ')} fill="none" stroke={col} strokeWidth={3.5} />
    </g>
  );
};

/* 3C — "solving complex problems": an AI routes the planet's systems; a robot hand conducts. */
const Systems: React.FC = () => {
  const f = useCurrentFrame();
  const t = T0 + (S[2] + f) / 30;
  const sk = shake('3c', f, 2);
  return (
    <Camera x={sk.x + kf(f, [0, 54], [30, -30])} y={sk.y} zoom={kf(f, [0, 54], [1.0, 1.08], ease.soft)} rot={kf(f, [0, 54], [1.5, -1.5])} background="#010309">
      <Layer depth={0.2}>
        <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, #0d2c40 0%, #020610 55%, #000 100%)'}} />
        <Stage>
          <NeuralNetwork seed="3c-bg" count={70} cx={540} cy={900} rx={900} ry={1100} t={t} links={2} nodeSize={3} lineWidth={1} opacity={0.35} />
        </Stage>
      </Layer>
      <Layer depth={0.6}>
        <Stage>
          <Globe id="3c-globe" cx={540} cy={860} R={330} rot={1.45 + f * 0.03} tilt={-0.36} t={t} arcs={22} arcProgress={kf(f, [0, 40], [0.2, 1])} lights={0.8} seed="3c" />
        </Stage>
      </Layer>
      <Layer depth={0.9}>
        <Stage>
          <Panel x={70} y={330} w={380} h={190} label="POWER GRID" t={t} solveAt={8} f={f} kind={0} />
          <Panel x={630} y={300} w={380} h={190} label="LOGISTICS" t={t} solveAt={18} f={f} kind={1} />
          <Panel x={50} y={1400} w={380} h={190} label="MATERIALS" t={t} solveAt={28} f={f} kind={2} />
          <Panel x={650} y={1420} w={380} h={190} label="MEDICINE" t={t} solveAt={38} f={f} kind={3} />
          {/* control ring the hand is touching */}
          <ellipse cx={540} cy={1260} rx={260} ry={46} fill="none" stroke="#3fe3ff" strokeWidth={3} opacity={0.7} strokeDasharray="18 10" strokeDashoffset={-f * 3} />
          <ellipse cx={540} cy={1260} rx={kf(f, [30, 54], [0, 300])} ry={kf(f, [30, 54], [0, 54])} fill="none" stroke="#bff6ff" strokeWidth={3} opacity={kf(f, [30, 54], [0.9, 0])} />
        </Stage>
      </Layer>
      <Layer depth={1.25}>
        <Stage>
          <g transform={`translate(${kf(f, [0, 30], [600, 560], ease.out)} ${kf(f, [0, 30], [2200, 1560], ease.out)}) rotate(-84) scale(1.1)`}>
            <RobotHand id="3c-hand" reach={kf(f, [10, 40], [0, 1])} />
          </g>
        </Stage>
      </Layer>
      <DataNoise from={0} dur={7} seed="3c-n" />
    </Camera>
  );
};

/* 3D1 — macro: robotic fingers place a processor with sub-millimetre precision. */
const Precision: React.FC = () => {
  const f = useCurrentFrame();
  const t = T0 + (S[3] + f) / 30;
  const down = kf(f, [6, 34], [0, 1], ease.inOut);
  const sk = shake('3d1', f, 1.5);
  const VX = 540;
  const VY = 640;
  const FL = 900;
  const P = (X: number, Y: number, Z: number) => project(X, Y, Z, VX, VY, FL);
  const poly = (pts: {x: number; y: number}[]) => pts.map((p) => `${p.x},${p.y}`).join(' ');
  // board plane at Y = 1 (below the lens), from Z = 0.6 to 7
  const board = [P(-3, 1, 0.6), P(3, 1, 0.6), P(3, 1, 7), P(-3, 1, 7)];
  const traces = new Array(44).fill(0).map((_, i) => {
    const x0 = (random(`pt-x${i}`) - 0.5) * 5;
    const z0 = 0.8 + random(`pt-z${i}`) * 5.5;
    const z1 = z0 + 0.4 + random(`pt-l${i}`) * 1.6;
    const x1 = x0 + (random(`pt-d${i}`) - 0.5) * 1.4;
    const a = P(x0, 1, z0);
    const b = P(x0, 1, z1);
    const c = P(x1, 1, z1);
    return <polyline key={i} points={poly([a, b, c])} fill="none" stroke="#c8a24a" strokeWidth={Math.max(1, 2.6 * (2.5 / z0))} opacity={0.5} />;
  });
  const pad = [P(-0.36, 1, 2.2), P(0.36, 1, 2.2), P(0.36, 1, 2.9), P(-0.36, 1, 2.9)];
  const yTop = kf(down, [0, 1], [-0.25, 0.9]);
  const cz0 = 2.24;
  const cz1 = 2.86;
  const top = [P(-0.32, yTop, cz0), P(0.32, yTop, cz0), P(0.32, yTop, cz1), P(-0.32, yTop, cz1)];
  const front = [P(-0.32, yTop, cz0), P(0.32, yTop, cz0), P(0.32, yTop + 0.09, cz0), P(-0.32, yTop + 0.09, cz0)];
  const core = [P(-0.14, yTop, 2.42), P(0.14, yTop, 2.42), P(0.14, yTop, 2.68), P(-0.14, yTop, 2.68)];
  const L = P(-0.33, yTop + 0.04, 2.5);
  const R = P(0.33, yTop + 0.04, 2.5);
  const hs = 1.05;
  const placed = f > 34;
  return (
    <Camera x={kf(f, [0, 58], [-60, 40], ease.soft) + sk.x} y={sk.y + kf(f, [0, 58], [-30, 10])} zoom={kf(f, [0, 58], [1.0, 1.1])} background="#02060b">
      <Layer depth={0.3} blur={7}>
        <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 40% at 50% 34%, #0c3346 0%, #030a12 60%, #000 100%)'}} />
        <Stage>
          {new Array(16).fill(0).map((_, i) => (
            <circle key={i} cx={random(`3d1-b${i}`) * 1300 - 110} cy={80 + random(`3d1-by${i}`) * 640} r={24 + random(`3d1-br${i}`) * 46} fill={i % 4 ? '#3fe3ff' : '#ffb347'} opacity={0.22} />
          ))}
        </Stage>
      </Layer>
      {/* overhead gantry with alignment laser (soft, out of focus) */}
      <Layer depth={0.55} blur={2.5}>
        <Stage>
          <rect x={-420} y={250} width={1920} height={46} fill="#141b24" />
          <rect x={-420} y={292} width={1920} height={6} fill="#3fe3ff" opacity={0.6} />
          <g transform={`translate(${540 + Math.sin(f * 0.08) * 6} 0)`}>
            <rect x={-90} y={220} width={180} height={150} rx={12} fill="#1d2631" stroke="#3c4858" strokeWidth={3} />
            <rect x={-26} y={370} width={52} height={110} fill="#141b24" />
            <circle cx={0} cy={486} r={14} fill="#ff2a3a" />
          </g>
        </Stage>
      </Layer>
      <Layer depth={1}>
        <Stage>
          <polygon points={poly(board)} fill="#04251f" />
          {traces}
          <polygon points={poly(pad)} fill="#0b1016" stroke="#d9b55a" strokeWidth={4} />
          {new Array(14).fill(0).map((_, i) => {
            const x = -0.33 + (i / 13) * 0.66;
            const a = P(x, 1, 2.16);
            return <circle key={i} cx={a.x} cy={a.y} r={4} fill="#e7c46a" />;
          })}
          {/* laser to the target */}
          <line x1={540} y1={500} x2={(pad[0].x + pad[2].x) / 2} y2={(pad[0].y + pad[2].y) / 2} stroke="#ff2a3a" strokeWidth={3} opacity={0.75 * (1 - down)} />
          <circle cx={(pad[0].x + pad[2].x) / 2} cy={(pad[0].y + pad[2].y) / 2} r={10} fill="#ff2a3a" opacity={0.9 * (1 - down)} />
          {/* the processor */}
          <polygon points={poly(front)} fill="#06090d" stroke="#3fe3ff" strokeWidth={2} />
          <polygon points={poly(top)} fill="#121a23" stroke="#3fe3ff" strokeWidth={3} />
          <polygon points={poly(core)} fill="#3fe3ff" opacity={0.45 + 0.3 * Math.sin(t * 10)} />
          {/* two robotic hands holding it from the sides */}
          <g transform={`translate(${L.x - 205 * hs} ${L.y + 20}) scale(${hs}) rotate(-6)`}>
            <RobotHand id="3d1-l" reach={0.55} />
          </g>
          <g transform={`translate(${R.x + 205 * hs} ${R.y + 20}) scale(${-hs} ${hs}) rotate(-6)`}>
            <RobotHand id="3d1-r" reach={0.55} />
          </g>
          {placed ? <Sparks x={front[3].x + 20} y={front[3].y + 8} frame={f} seed="3d1-sp" rate={2} scale={0.5} spread={1.1} /> : null}
          {placed ? <Sparks x={front[2].x - 20} y={front[2].y + 8} frame={f + 7} seed="3d1-sp2" rate={2} scale={0.5} spread={1.1} /> : null}
        </Stage>
      </Layer>
      <Hud x={80} y={262} text={`PLACEMENT ACCURACY  ${(99.2 + down * 0.79).toFixed(2)}%`} color={COLORS.cyan} size={26} opacity={kf(f, [2, 8], [0, 0.9])} />
      <Hud x={80} y={300} text="ILLUSTRATIVE" color="rgba(255,255,255,0.6)" size={18} opacity={kf(f, [2, 8], [0, 0.8])} />
    </Camera>
  );
};

/* 3D2 — "thousands of human workers": endless rows of humanoid robots; a few people watch. */
const Line: React.FC = () => {
  const f = useCurrentFrame();
  const t = T0 + (S[4] + f) / 30;
  const g = S[4] + f;
  const sk = shake('3d2', f, 2);
  const rows = [
    {y: 1060, s: 0.34, n: 10, dx: 128, x0: -90, d: 0.45},
    {y: 1270, s: 0.5, n: 7, dx: 190, x0: -110, d: 0.65},
    {y: 1560, s: 0.74, n: 5, dx: 290, x0: -130, d: 0.85},
  ];
  return (
    <Camera x={sk.x + kf(f, [0, 63], [-40, 40])} y={kf(f, [0, 63], [-160, 20], ease.inOut) + sk.y} zoom={kf(f, [0, 63], [1.22, 1.02], ease.soft)} background="#05080d">
      <Layer depth={0.3}>
        <Stage margin={600}>
          <FactoryHall id="3d2-hall" t={t} warm="#3fe3ff" />
        </Stage>
      </Layer>
      {rows.map((r, ri) => (
        <Layer key={ri} depth={r.d}>
          <Stage margin={600}>
            <rect x={-700} y={r.y - 4} width={2500} height={14} fill="#1c2633" />
            {new Array(r.n).fill(0).map((_, i) => {
              const x = r.x0 + i * r.dx + (ri % 2) * r.dx * 0.5;
              const ph = g * 0.22 + i * 0.9 + ri;
              return (
                <g key={i} transform={`translate(${x} ${r.y}) scale(${r.s})`}>
                  <rect x={-110} y={-260} width={220} height={30} fill="#1a2029" />
                  <RobotBody
                    id={`3d2-r${ri}-${i}`}
                    dark={ri === 0}
                    pose={{armL: [0.9 + Math.sin(ph) * 0.25, 2.0 + Math.sin(ph) * 0.3], armR: [-0.9 - Math.sin(ph + 1) * 0.25, -2.0 - Math.sin(ph + 1) * 0.3], headTilt: 10 + Math.sin(ph * 0.5) * 3}}
                    eye="#3fe3ff"
                  />
                </g>
              );
            })}
            <Conveyor x={-700} y={r.y - 240 * r.s - 30} w={2500} frame={g} speed={4 + ri * 2} item={ri === 2 ? 'chip' : 'box'} spacing={180 + ri * 60} />
          </Stage>
        </Layer>
      ))}
      {/* people on the catwalk, watching */}
      <Layer depth={1.25}>
        <Stage margin={600}>
          <rect x={-700} y={1820} width={2500} height={600} fill="#030508" />
          <rect x={-700} y={1816} width={2500} height={6} fill="#3fe3ff" opacity={0.5} />
          {new Array(12).fill(0).map((_, i) => (
            <rect key={i} x={-600 + i * 220} y={1690} width={8} height={130} fill="#0c1219" />
          ))}
          <rect x={-700} y={1700} width={2500} height={8} fill="#0c1219" />
          <Walker t={t} x={120 + (t - T0 - 8.6) * 120} y={1820} scale={1.55} seed="watch1" dir={1} cadence={0.42} rim="#8df0ff" umbrella={false} />
          <Walker t={t + 0.4} x={760 - (t - T0 - 8.6) * 95} y={1820} scale={1.45} seed="watch2" dir={-1} cadence={0.36} rim="#8df0ff" umbrella={false} />
        </Stage>
      </Layer>
      <Hud x={80} y={262} text="◉ 24 / 7  ·  NO SHIFT CHANGE" color={COLORS.cyan} size={26} opacity={kf(f, [2, 8], [0, 0.9])} />
    </Camera>
  );
};

/* 3E — HUMANS VS MACHINES: split frame, a human and a machine face off. */
const Versus: React.FC = () => {
  const f = useCurrentFrame();
  const t = T0 + (S[5] + f) / 30;
  const push = kf(f, [0, 99], [0, 1], ease.soft);
  const sk = shake('3e', f, 3);
  const split = (y: number) => 540 + (y - 960) * 0.12 + Math.sin(f * 0.9 + y * 0.02) * (f < 10 ? 18 : 3);
  const pts = new Array(21).fill(0).map((_, i) => i * 96);
  const leftClip = `M -500 -500 L ${split(-500)} -500 ${pts.map((y) => `L ${split(y)} ${y}`).join(' ')} L ${split(2420)} 2420 L -500 2420 Z`;
  const rightClip = `M 1580 -500 L ${split(-500)} -500 ${pts.map((y) => `L ${split(y)} ${y}`).join(' ')} L ${split(2420)} 2420 L 1580 2420 Z`;
  return (
    <Camera x={sk.x} y={sk.y} zoom={1 + push * 0.12} background="#000">
      <Layer depth={1}>
        <Stage>
          <defs>
            <clipPath id="3e-left">
              <path d={leftClip} />
            </clipPath>
            <clipPath id="3e-right">
              <path d={rightClip} />
            </clipPath>
            <radialGradient id="3e-warm" cx="0.3" cy="0.5" r="0.7">
              <stop offset="0" stopColor="#4a2414" />
              <stop offset="1" stopColor="#0a0503" />
            </radialGradient>
            <radialGradient id="3e-cold" cx="0.7" cy="0.5" r="0.7">
              <stop offset="0" stopColor="#0c3a52" />
              <stop offset="1" stopColor="#01060a" />
            </radialGradient>
          </defs>
          <g clipPath="url(#3e-left)">
            <rect x={-500} y={-500} width={2100} height={2900} fill="url(#3e-warm)" />
            <g transform={`translate(${-60 + push * 30} ${560}) scale(1.45)`}>
              <HumanFace id="3e-h" blink={blink(f, '3e', 50)} lookX={4} browKnit={0.6} browInner={2} rim="#ffb347" />
            </g>
          </g>
          <g clipPath="url(#3e-right)">
            <rect x={-500} y={-500} width={2100} height={2900} fill="url(#3e-cold)" />
            <g transform={`translate(${270 - push * 30} ${560}) scale(1.45)`}>
              <RobotFace id="3e-r" t={t} glow={1.2} mesh={0.5} />
            </g>
          </g>
          {/* the fault line */}
          <path d={`M ${split(-500)} -500 ${pts.map((y) => `L ${split(y)} ${y}`).join(' ')} L ${split(2420)} 2420`} stroke="#ffffff" strokeWidth={6} fill="none" />
          <path d={`M ${split(-500)} -500 ${pts.map((y) => `L ${split(y)} ${y}`).join(' ')} L ${split(2420)} 2420`} stroke="#ffd21f" strokeWidth={26} fill="none" opacity={0.35} />
        </Stage>
      </Layer>
      <Hud x={250} y={1530} text="HUMAN" align="center" color={COLORS.amber} size={34} opacity={kf(f, [12, 20], [0, 0.95])} />
      <Hud x={830} y={1530} text="MACHINE" align="center" color={COLORS.cyan} size={34} opacity={kf(f, [16, 24], [0, 0.95])} />
      <Flash at={0} color="#ffffff" dur={8} peak={0.7} />
      <GlitchBurst from={0} dur={8} seed="3e-g" intensity={1} />
    </Camera>
  );
};

export const Scene03: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Sequence name="3A Chip designs itself" from={S[0]} durationInFrames={S[1] - S[0]}>
      <Design />
    </Sequence>
    <Sequence name="3B Factory tracking shot" from={S[1]} durationInFrames={S[2] - S[1]}>
      <Factory />
    </Sequence>
    <Sequence name="3C Global systems" from={S[2]} durationInFrames={S[3] - S[2]}>
      <Systems />
    </Sequence>
    <Sequence name="3D Precision assembly" from={S[3]} durationInFrames={S[4] - S[3]}>
      <Precision />
    </Sequence>
    <Sequence name="3D Robot workforce" from={S[4]} durationInFrames={S[5] - S[4]}>
      <Line />
    </Sequence>
    <Sequence name="3E Humans vs machines" from={S[5]} durationInFrames={S[6] - S[5]}>
      <Versus />
    </Sequence>
    <Sequence name="Tag · speculative scenario" from={6} durationInFrames={S[5] - 6}>
      <ScenarioTag text="IMAGINE · A POSSIBLE FUTURE" dur={S[5] - 6} />
    </Sequence>
    <Sequence name="Title · HUMANS VS MACHINES" from={S[5]} durationInFrames={S[6] - S[5]}>
      <SceneTitle
        dur={S[6] - S[5]}
        top={200}
        size={128}
        stagger={4}
        lines={[[{text: 'HUMANS', hl: true}, {text: 'VS'}], [{text: 'MACHINES'}]]}
      />
    </Sequence>
  </AbsoluteFill>
);
