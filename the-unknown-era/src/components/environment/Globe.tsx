import React from 'react';
import {random} from 'remotion';
import {CITIES, LAND_POINTS} from '../../lib/geo';

const toVec = (lon: number, lat: number) => ({
  x: Math.cos(lat) * Math.sin(lon),
  y: -Math.sin(lat),
  z: Math.cos(lat) * Math.cos(lon),
});

/**
 * Dot-matrix Earth with glowing data arcs between world cities.
 * rot = longitude rotation (rad), tilt = axial tilt towards camera (rad).
 */
export const Globe: React.FC<{
  id: string;
  cx: number;
  cy: number;
  R: number;
  rot: number;
  tilt?: number;
  t: number;
  arcs?: number;
  arcProgress?: number;
  dot?: string;
  arcColor?: string;
  lights?: number;
  seed?: string;
}> = ({id, cx, cy, R, rot, tilt = 0.35, t, arcs = 14, arcProgress = 1, dot = '#3fe3ff', arcColor = '#ffd21f', lights = 0, seed = 'globe'}) => {
  const ct = Math.cos(tilt);
  const st = Math.sin(tilt);
  const P = (v: {x: number; y: number; z: number}, scale = 1) => {
    const y = v.y * ct - v.z * st;
    const z = v.y * st + v.z * ct;
    return {x: cx + v.x * R * scale, y: cy + y * R * scale, z};
  };
  const names = Object.keys(CITIES);
  const arcEls: React.ReactNode[] = [];
  for (let i = 0; i < arcs; i++) {
    const a = names[Math.floor(random(`${seed}-a-${i}`) * names.length)];
    let b = names[Math.floor(random(`${seed}-b-${i}`) * names.length)];
    if (a === b) b = names[(names.indexOf(a) + 5) % names.length];
    const [lo1, la1] = CITIES[a];
    const [lo2, la2] = CITIES[b];
    const v1 = toVec((lo1 * Math.PI) / 180 + rot, (la1 * Math.PI) / 180);
    const v2 = toVec((lo2 * Math.PI) / 180 + rot, (la2 * Math.PI) / 180);
    const dot12 = Math.max(-1, Math.min(1, v1.x * v2.x + v1.y * v2.y + v1.z * v2.z));
    const om = Math.acos(dot12);
    const start = random(`${seed}-s-${i}`) * 0.6;
    const prog = Math.max(0, Math.min(1, (arcProgress - start) / 0.4));
    if (prog <= 0 || om < 0.05) continue;
    const steps = 28;
    const pts: {x: number; y: number; z: number}[] = [];
    for (let k = 0; k <= steps * prog; k++) {
      const u = k / steps;
      const s1 = Math.sin((1 - u) * om) / Math.sin(om);
      const s2 = Math.sin(u * om) / Math.sin(om);
      const v = {x: v1.x * s1 + v2.x * s2, y: v1.y * s1 + v2.y * s2, z: v1.z * s1 + v2.z * s2};
      const lift = 1 + Math.sin(Math.PI * u) * (0.08 + om * 0.12);
      pts.push(P(v, lift));
    }
    const vis = pts.filter((p) => p.z > -0.05);
    if (vis.length < 2) continue;
    const d = vis.map((p, k) => `${k ? 'L' : 'M'} ${p.x} ${p.y}`).join(' ');
    const head = pts[pts.length - 1];
    arcEls.push(
      <g key={i}>
        <path d={d} fill="none" stroke={arcColor} strokeWidth={6} strokeOpacity={0.18} />
        <path d={d} fill="none" stroke={arcColor} strokeWidth={2.2} strokeOpacity={0.9} />
        {head.z > 0 ? <circle cx={head.x} cy={head.y} r={5} fill="#fff" /> : null}
      </g>,
    );
  }
  return (
    <g>
      <defs>
        <radialGradient id={`${id}-sea`} cx="0.4" cy="0.35" r="0.75">
          <stop offset="0" stopColor="#0d2d45" />
          <stop offset="0.7" stopColor="#061525" />
          <stop offset="1" stopColor="#02060c" />
        </radialGradient>
        <radialGradient id={`${id}-atmo`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0.78" stopColor={dot} stopOpacity="0" />
          <stop offset="0.86" stopColor={dot} stopOpacity="0.45" />
          <stop offset="1" stopColor={dot} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx={cx} cy={cy} r={R * 1.28} fill={`url(#${id}-atmo)`} />
      <circle cx={cx} cy={cy} r={R} fill={`url(#${id}-sea)`} />
      {LAND_POINTS.map((p, i) => {
        const v = P(toVec(p.lon + rot, p.lat));
        if (v.z < 0.02) return null;
        const lit = lights > 0 && random(`${seed}-l-${i}`) < 0.18 * lights;
        return <circle key={i} cx={v.x} cy={v.y} r={(lit ? 5.4 : 4.1) * (0.55 + 0.45 * v.z) * (R / 400)} fill={lit ? '#ffe7a6' : dot} opacity={0.25 + 0.7 * v.z} />;
      })}
      <circle cx={cx} cy={cy} r={R} fill="none" stroke={dot} strokeOpacity={0.55} strokeWidth={2} />
      {arcEls}
      {Object.values(CITIES).map(([lo, la], i) => {
        const v = P(toVec((lo * Math.PI) / 180 + rot, (la * Math.PI) / 180));
        if (v.z < 0.05) return null;
        const pulse = (t * 0.8 + i * 0.13) % 1;
        return (
          <g key={'c' + i}>
            <circle cx={v.x} cy={v.y} r={4 + pulse * 22} fill="none" stroke={arcColor} strokeOpacity={(1 - pulse) * 0.8} strokeWidth={2} />
            <circle cx={v.x} cy={v.y} r={4} fill="#fff" />
          </g>
        );
      })}
    </g>
  );
};
