/**
 * Illustrated rotating Earth (orthographic): ocean sphere with shading, land, borders,
 * clouds, atmosphere, night side with city lights, and great-circle lines on the surface.
 */
import {geoCircle, geoDistance, geoGraticule10, geoInterpolate, geoOrthographic, geoPath} from 'd3-geo';
import React from 'react';
import {clamp, mixColor, rng} from '../lib/math';
import {CITIES, useWorld} from './geo';

export type GlobeLine = {from: [number, number]; to: [number, number]; p: number; color?: string; width?: number; alt?: number};

export type GlobeProps = {
  t: number;
  cx: number;
  cy: number;
  r: number;
  lon: number; // centre longitude
  lat?: number;
  mood?: 'day' | 'night' | 'alert' | 'hopeful' | 'digital';
  sun?: [number, number]; // sub-solar point (lon, lat)
  lines?: GlobeLine[];
  borders?: number;
  clouds?: number;
  cityLights?: number;
  graticule?: number;
  glowColor?: string;
  redness?: number;
  /** glowing sites on the visible hemisphere (k = 0..1 reveal) */
  points?: {lon: number; lat: number; k: number; color?: string; ring?: boolean}[];
};

const MOOD = {
  day: {sea0: '#2f7fd0', sea1: '#0d3166', land: '#8fbf6a', edge: '#2d4a24', atmo: '#8fd2ff'},
  night: {sea0: '#14305e', sea1: '#050d22', land: '#1f3550', edge: '#5a7ab0', atmo: '#3a7ad8'},
  alert: {sea0: '#3a0f1c', sea1: '#12040a', land: '#4a1820', edge: '#ff5a4a', atmo: '#ff4a3a'},
  hopeful: {sea0: '#3a8ade', sea1: '#14427e', land: '#e8d49a', edge: '#7a5a22', atmo: '#ffe2a0'},
  digital: {sea0: '#0a2a40', sea1: '#020a14', land: '#0f3a50', edge: '#46e2ff', atmo: '#46e2ff'},
};

export const Globe: React.FC<GlobeProps> = ({
  t,
  cx,
  cy,
  r,
  lon,
  lat = 15,
  mood = 'day',
  sun = [lon - 55, 10],
  lines = [],
  borders = 0.6,
  clouds = 0.8,
  cityLights = 0.8,
  graticule = 0.15,
  glowColor,
  redness = 0,
  points = [],
}) => {
  const world = useWorld();
  if (!world) return null;
  const M = MOOD[mood];
  const col = (c: string) => (redness > 0 ? mixColor(c, '#ff3a2a', redness * 0.55) : c);
  const proj = geoOrthographic().scale(r).translate([cx, cy]).rotate([-lon, -lat]).clipAngle(90);
  const path = geoPath(proj);
  const id = `gl${Math.round(cx)}${Math.round(r)}`;
  const night = geoCircle().center([sun[0] + 180, -sun[1]]).radius(90)();
  const atmo = glowColor ?? M.atmo;
  const rr = rng(11);
  return (
    <g>
      <defs>
        <radialGradient id={`${id}-sea`} cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor={col(M.sea0)} />
          <stop offset="1" stopColor={col(M.sea1)} />
        </radialGradient>
        <radialGradient id={`${id}-atmo`} cx="50%" cy="50%" r="50%">
          <stop offset="0.82" stopColor={atmo} stopOpacity={0} />
          <stop offset="0.9" stopColor={atmo} stopOpacity={0.55} />
          <stop offset="1" stopColor={atmo} stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`${id}-shade`} cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor="#ffffff" stopOpacity={0.18} />
          <stop offset="0.55" stopColor="#ffffff" stopOpacity={0} />
          <stop offset="1" stopColor="#000000" stopOpacity={0.45} />
        </radialGradient>
        <clipPath id={`${id}-clip`}>
          <circle cx={cx} cy={cy} r={r} />
        </clipPath>
      </defs>
      <circle cx={cx} cy={cy} r={r * 1.22} fill={`url(#${id}-atmo)`} />
      <circle cx={cx} cy={cy} r={r} fill={`url(#${id}-sea)`} />
      {graticule > 0 ? <path d={path(geoGraticule10()) ?? ''} fill="none" stroke="#ffffff" strokeOpacity={graticule} strokeWidth={1} /> : null}
      <path d={path(world.land110) ?? ''} fill={col(M.land)} stroke={col(M.edge)} strokeWidth={Math.max(1, r / 260)} strokeLinejoin="round" />
      {borders > 0 ? <path d={path(world.borders110) ?? ''} fill="none" stroke="#ffffff" strokeOpacity={borders * 0.5} strokeWidth={Math.max(0.6, r / 500)} /> : null}
      {/* clouds: soft drifting puffs on the sphere */}
      {clouds > 0 ? (
        <g clipPath={`url(#${id}-clip)`} opacity={clouds}>
          {Array.from({length: 34}).map((_, i) => {
            const clon = rr() * 360 - 180 + t * 0.15;
            const clat = (rr() * 2 - 1) * 62;
            const size = 0.035 + rr() * 0.05;
            const dist = geoDistance([clon, clat], [lon, lat]);
            if (dist > Math.PI / 2 - 0.05) return null;
            const p = proj([clon, clat]);
            if (!p) return null;
            const fore = Math.cos(dist); // foreshortening toward the limb
            const s = size * r;
            let ang = (Math.atan2(p[1] - cy, p[0] - cx) * 180) / Math.PI + 90;
            ang = ((ang + 90) % 180 + 180) % 180 - 90; // ellipses are symmetric: keep within ±90°
            const k = clamp((dist - 0.4) / 0.8);
            return (
              <g key={i} transform={`translate(${p[0]} ${p[1]}) rotate(${ang * k * k * (3 - 2 * k)})`} opacity={0.28 + 0.12 * fore}>
                <ellipse rx={s * 1.6} ry={s * 0.42 * (0.5 + 0.5 * fore)} fill="#ffffff" />
                <ellipse cx={s * 0.9} cy={-s * 0.15} rx={s * 0.9} ry={s * 0.32 * (0.5 + 0.5 * fore)} fill="#ffffff" />
                <ellipse cx={-s * 1.0} cy={s * 0.12} rx={s * 0.8} ry={s * 0.28 * (0.5 + 0.5 * fore)} fill="#ffffff" />
              </g>
            );
          })}
        </g>
      ) : null}
      {/* night side + lights */}
      <g clipPath={`url(#${id}-clip)`}>
        <path d={path(night) ?? ''} fill="#020614" opacity={0.55} />
        {cityLights > 0
          ? CITIES.map(([lo, la], i) => {
              const p = proj([lo, la]);
              if (!p) return null;
              return <circle key={i} cx={p[0]} cy={p[1]} r={Math.max(1.5, r / 160)} fill="#ffd98a" opacity={cityLights * (0.6 + 0.4 * Math.sin(t * 0.3 + i))} />;
            })
          : null}
      </g>
      <circle cx={cx} cy={cy} r={r} fill={`url(#${id}-shade)`} />
      {/* surface lines */}
      {lines.map((ln, i) => {
        if (ln.p <= 0) return null;
        const interp = geoInterpolate(ln.from, ln.to);
        const n = 48;
        const coords: [number, number][] = [];
        for (let k = 0; k <= n * clamp(ln.p); k++) coords.push(interp(k / n));
        if (coords.length < 2) return null;
        const d = path({type: 'LineString', coordinates: coords}) ?? '';
        const c = ln.color ?? '#ff3a2a';
        const head = proj(coords[coords.length - 1]);
        const w = ln.width ?? Math.max(2, r / 120);
        return (
          <g key={i}>
            <path d={d} fill="none" stroke={c} strokeWidth={w * 4} strokeOpacity={0.18} strokeLinecap="round" />
            <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" />
            {head && ln.p < 1 ? <circle cx={head[0]} cy={head[1]} r={w * 1.6} fill="#fff4e0" /> : null}
          </g>
        );
      })}
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={atmo} strokeOpacity={0.6} strokeWidth={Math.max(2, r / 90)} />
      {points.map((pt, i) => {
        if (pt.k <= 0 || geoDistance([pt.lon, pt.lat], [lon, lat]) > Math.PI / 2 - 0.02) return null;
        const q = proj([pt.lon, pt.lat]);
        if (!q) return null;
        const c = pt.color ?? '#ffd98a';
        const rr0 = Math.max(4, r / 70);
        return (
          <g key={`pt${i}`} opacity={clamp(pt.k)}>
            <circle cx={q[0]} cy={q[1]} r={rr0 * 3.2} fill={c} opacity={0.18} />
            <circle cx={q[0]} cy={q[1]} r={rr0} fill={c} />
            {pt.ring ? <circle cx={q[0]} cy={q[1]} r={rr0 * (1.5 + 3 * ((t * 0.02 + i * 0.13) % 1))} fill="none" stroke={c} strokeWidth={2} opacity={1 - ((t * 0.02 + i * 0.13) % 1)} /> : null}
          </g>
        );
      })}
    </g>
  );
};

/** a field of twinkling stars (deterministic) */
export const Stars: React.FC<{t: number; n?: number; seed?: number; drift?: number; opacity?: number}> = ({t, n = 260, seed = 3, drift = 0.05, opacity = 1}) => {
  const r = rng(seed);
  return (
    <g opacity={opacity}>
      {Array.from({length: n}).map((_, i) => {
        const x = (r() * 2200 - 140 + t * drift * (0.3 + r())) % 2200;
        const y = r() * 1200 - 60;
        const s = r() < 0.08 ? 2.4 : 0.6 + r() * 1.2;
        const tw = 0.55 + 0.45 * Math.sin(t * (0.05 + r() * 0.12) + i);
        return <circle key={i} cx={x} cy={y} r={s} fill="#eaf2ff" opacity={tw} />;
      })}
    </g>
  );
};
