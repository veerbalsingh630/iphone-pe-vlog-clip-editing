/**
 * Animated world map (Natural Earth): coastlines, borders that draw themselves, flowing
 * rivers, illustrated mountain ranges, highlights, pulsing markers, arcs and networks.
 * Styles: illustrated (painted atlas), digital (intelligence UI), alert (red), hopeful (blue-gold).
 */
import {geoGraticule10, geoInterpolate, geoNaturalEarth1, geoPath, GeoProjection} from 'd3-geo';
import React, {useMemo} from 'react';
import {H, W} from '../lib/time';
import {clamp, easeOut, mixColor, rng} from '../lib/math';
import {CITIES, RANGES, useWorld} from './geo';

export type MapStyle = 'illustrated' | 'digital' | 'alert' | 'hopeful' | 'night';

type Pal = {sea0: string; sea1: string; land: string; landEdge: string; border: string; river: string; grid: string; mtn: string; snow: string; glow: string};
const PAL: Record<MapStyle, Pal> = {
  illustrated: {sea0: '#2a6fb0', sea1: '#163f74', land: '#a9c97a', landEdge: '#3d5a2a', border: '#fff7dc', river: '#6ec8ff', grid: '#ffffff', mtn: '#8a7458', snow: '#f7f3ea', glow: '#bfe6ff'},
  digital: {sea0: '#071a2b', sea1: '#030c16', land: '#0e3247', landEdge: '#46e2ff', border: '#2fb8d8', river: '#36d0ff', grid: '#1c5a78', mtn: '#2a7a96', snow: '#8ef0ff', glow: '#46e2ff'},
  alert: {sea0: '#1f0710', sea1: '#0c0306', land: '#3a0e16', landEdge: '#ff5a4a', border: '#ff7a5a', river: '#ff8a6a', grid: '#5a1a22', mtn: '#8a3a32', snow: '#ffc8b0', glow: '#ff4a3a'},
  hopeful: {sea0: '#2f78c4', sea1: '#1b4f91', land: '#ecd9a0', landEdge: '#8a6a2a', border: '#fffaf0', river: '#8fe0ff', grid: '#ffe7a8', mtn: '#b08a52', snow: '#ffffff', glow: '#ffe7a8'},
  night: {sea0: '#0a1730', sea1: '#040a18', land: '#16243a', landEdge: '#4a6a9a', border: '#3a5a8a', river: '#3a7ab8', grid: '#1a2a48', mtn: '#2a3a5a', snow: '#9ab8e8', glow: '#ffd27a'},
};

export type Marker = {lon: number; lat: number; color?: string; r?: number; at?: number; ring?: boolean};
export type Arc = {from: [number, number]; to: [number, number]; p: number; color?: string; width?: number; lift?: number};
export type Region = {name: string; color: string; a: number};

export type WorldMapProps = {
  t: number;
  style?: MapStyle;
  /** blend to a second style, 0..1 (e.g. digital → alert) */
  to?: MapStyle;
  mix?: number;
  center?: [number, number];
  zoom?: number; // 1 = whole world fits the width
  borders?: number; // reveal 0..1
  rivers?: number;
  mountains?: number;
  graticule?: number;
  regions?: Region[];
  markers?: Marker[];
  arcs?: Arc[];
  network?: {nodes: [number, number][]; p: number; color?: string};
  cityLights?: number;
  detail?: '50m' | '110m';
};

const projFor = (center: [number, number], zoom: number): GeoProjection => {
  const p = geoNaturalEarth1();
  // natural earth 1 is ~5.44 * scale wide
  p.scale((W / 5.44) * zoom * 1.04).center([0, 0]).rotate([-center[0], 0]).translate([W / 2, H / 2]);
  const c = p([center[0], center[1]]);
  if (c) p.translate([W / 2 + (W / 2 - c[0]), H / 2 + (H / 2 - c[1])]);
  p.clipExtent([
    [-200, -200],
    [W + 200, H + 200],
  ]);
  return p;
};

export const useProjection = (center: [number, number], zoom: number) => useMemo(() => projFor(center, zoom), [center[0], center[1], zoom]);

export const WorldMap: React.FC<WorldMapProps> = ({
  t,
  style = 'illustrated',
  to,
  mix = 0,
  center = [10, 20],
  zoom = 1,
  borders = 1,
  rivers = 1,
  mountains = 1,
  graticule = 0.5,
  regions = [],
  markers = [],
  arcs = [],
  network,
  cityLights = 0,
  detail = '50m',
}) => {
  const world = useWorld();
  const proj = projFor(center, zoom);
  const path = geoPath(proj);
  const A = PAL[style];
  const B = PAL[to ?? style];
  const c = (k: keyof Pal) => (to ? mixColor(A[k], B[k], mix) : A[k]);
  const id = `wm${Math.round(center[0] * 10)}${Math.round(zoom * 100)}`;
  const isDigital = style !== 'illustrated' && style !== 'hopeful';
  const geo = useMemo(() => {
    if (!world) return null;
    return {
      land: detail === '50m' ? world.land : world.land110,
      borders: detail === '50m' ? world.borders : world.borders110,
    };
  }, [world, detail]);
  if (!world || !geo) return null;
  const landD = path(geo.land) ?? '';
  const bordersD = path(geo.borders) ?? '';
  const sw = Math.max(1, Math.min(3, zoom * 1.1));
  const rr = rng(5);

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <defs>
        <radialGradient id={`${id}-sea`} cx="50%" cy="45%" r="75%">
          <stop offset="0" stopColor={c('sea0')} />
          <stop offset="1" stopColor={c('sea1')} />
        </radialGradient>
        <clipPath id={`${id}-land`}>
          <path d={landD} />
        </clipPath>
      </defs>
      <rect x={-50} y={-50} width={W + 100} height={H + 100} fill={`url(#${id}-sea)`} />
      {/* ocean texture: drifting wave strokes (illustrated) or grid (digital) */}
      {!isDigital
        ? Array.from({length: 40}).map((_, i) => {
            const y = (i / 40) * H + ((t * 0.4) % (H / 40));
            const x = (rr() * W * 1.2 - 100 + t * 0.6) % (W + 200);
            return <path key={i} d={`M ${x} ${y} q 12 -6 24 0 t 24 0`} stroke={c('grid')} strokeOpacity={0.14} strokeWidth={2} fill="none" />;
          })
        : null}
      {graticule > 0 ? <path d={path(geoGraticule10()) ?? ''} fill="none" stroke={c('grid')} strokeOpacity={(isDigital ? 0.55 : 0.18) * graticule} strokeWidth={1} /> : null}
      {/* coastline glow + land */}
      <path d={landD} fill="none" stroke={c('glow')} strokeOpacity={isDigital ? 0.22 : 0.25} strokeWidth={sw * (isDigital ? 7 : 5)} strokeLinejoin="round" />
      <path d={landD} fill={c('land')} />
      {/* painted relief inside land: soft inner shading bands */}
      {!isDigital ? (
        <g clipPath={`url(#${id}-land)`}>
          <path d={landD} fill="none" stroke="#000" strokeOpacity={0.12} strokeWidth={sw * 10} transform="translate(4 6)" />
          <path d={landD} fill="none" stroke="#ffffff" strokeOpacity={0.18} strokeWidth={sw * 6} transform="translate(-3 -4)" />
        </g>
      ) : (
        <g clipPath={`url(#${id}-land)`}>
          {Array.from({length: 60}).map((_, i) => (
            <line key={i} x1={0} x2={W} y1={i * 18 + ((t * 0.6) % 18)} y2={i * 18 + ((t * 0.6) % 18)} stroke={c('glow')} strokeOpacity={0.06} strokeWidth={2} />
          ))}
        </g>
      )}
      {regions.map((r) => {
        const f = world.countries.features.find((x) => x.properties.name === r.name);
        if (!f) return null;
        const d = path(f) ?? '';
        return (
          <g key={r.name}>
            <path d={d} fill={r.color} fillOpacity={r.a * 0.55} />
            <path d={d} fill="none" stroke={r.color} strokeOpacity={r.a} strokeWidth={sw * 2.2} strokeLinejoin="round" />
          </g>
        );
      })}
      <path d={landD} fill="none" stroke={c('landEdge')} strokeWidth={sw * (isDigital ? 1.4 : 1.8)} strokeLinejoin="round" />
      {/* lakes */}
      <path d={path(world.lakes) ?? ''} fill={c('sea0')} stroke={c('landEdge')} strokeWidth={sw * 0.8} />
      {/* rivers: base + flowing dashes */}
      {rivers > 0 ? (
        <g opacity={rivers}>
          <path d={path(world.rivers) ?? ''} fill="none" stroke={c('river')} strokeWidth={sw * 1.3} strokeLinecap="round" strokeOpacity={0.85} />
          <path d={path(world.rivers) ?? ''} fill="none" stroke="#ffffff" strokeWidth={sw * 0.9} strokeLinecap="round" strokeDasharray="4 22" strokeDashoffset={-t * 1.4} strokeOpacity={0.7} />
        </g>
      ) : null}
      {/* mountains */}
      {mountains > 0
        ? RANGES.map((line, li) => {
            const pts = line.map((p) => proj(p)).filter(Boolean) as [number, number][];
            const peaks: React.ReactNode[] = [];
            for (let i = 0; i < pts.length - 1; i++) {
              const [x0, y0] = pts[i];
              const [x1, y1] = pts[i + 1];
              const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / (14 * sw)));
              for (let k = 0; k < n; k++) {
                const f = k / n;
                const x = x0 + (x1 - x0) * f + (((li * 7 + k * 13) % 5) - 2) * sw * 1.5;
                const y = y0 + (y1 - y0) * f + (((li * 3 + k * 11) % 5) - 2) * sw * 1.5;
                const h = sw * (7 + ((li + k * 5) % 4) * 2) * (isDigital ? 0.8 : 1);
                const w = h * 0.8;
                peaks.push(
                  <g key={`${li}-${i}-${k}`}>
                    <path d={`M ${x - w} ${y + h * 0.4} L ${x} ${y - h} L ${x + w} ${y + h * 0.4} Z`} fill={c('mtn')} stroke={c('landEdge')} strokeWidth={sw * 0.6} strokeLinejoin="round" />
                    <path d={`M ${x - w * 0.32} ${y - h * 0.55} L ${x} ${y - h} L ${x + w * 0.32} ${y - h * 0.55} L ${x + w * 0.1} ${y - h * 0.45} L ${x - w * 0.1} ${y - h * 0.6} Z`} fill={c('snow')} />
                  </g>,
                );
              }
            }
            return (
              <g key={li} opacity={mountains}>
                {peaks}
              </g>
            );
          })
        : null}
      {/* borders draw themselves */}
      {borders > 0 ? (
        <path
          d={bordersD}
          fill="none"
          stroke={c('border')}
          strokeWidth={sw * (isDigital ? 0.9 : 1.1)}
          strokeOpacity={isDigital ? 0.8 : 0.75}
          strokeDasharray={borders < 1 ? `${borders * 3000} 3000` : isDigital ? undefined : '5 4'}
          pathLength={borders < 1 ? 3000 : undefined}
          strokeLinejoin="round"
        />
      ) : null}
      {/* city lights */}
      {cityLights > 0
        ? CITIES.map(([lon, lat], i) => {
            const p = proj([lon, lat]);
            if (!p) return null;
            const tw = 0.75 + 0.25 * Math.sin(t * 0.2 + i);
            return (
              <g key={i} opacity={cityLights * tw}>
                <circle cx={p[0]} cy={p[1]} r={sw * 7} fill={c('glow')} opacity={0.18} />
                <circle cx={p[0]} cy={p[1]} r={sw * 2.2} fill="#fff6d8" />
              </g>
            );
          })
        : null}
      {/* network */}
      {network ? <Network proj={proj} t={t} {...network} sw={sw} /> : null}
      {/* arcs */}
      {arcs.map((a, i) => (
        <ArcLine key={i} proj={proj} arc={a} sw={sw} />
      ))}
      {/* markers */}
      {markers.map((m, i) => {
        const p = proj([m.lon, m.lat]);
        if (!p) return null;
        const age = m.at !== undefined ? t - m.at : 999;
        if (age < 0) return null;
        const pop = easeOut(clamp(age / 10));
        const ring = (age % 36) / 36;
        const r = (m.r ?? 9) * sw * 0.7;
        const col = m.color ?? '#ff4a3a';
        return (
          <g key={i}>
            {m.ring !== false ? <circle cx={p[0]} cy={p[1]} r={r + ring * r * 4} fill="none" stroke={col} strokeWidth={3} opacity={(1 - ring) * pop} /> : null}
            <circle cx={p[0]} cy={p[1]} r={r * 2.4 * pop} fill={col} opacity={0.25} />
            <circle cx={p[0]} cy={p[1]} r={r * pop} fill={col} stroke="#1b1620" strokeWidth={2} />
          </g>
        );
      })}
    </svg>
  );
};

const ArcLine: React.FC<{proj: GeoProjection; arc: Arc; sw: number}> = ({proj, arc, sw}) => {
  if (arc.p <= 0) return null;
  const interp = geoInterpolate(arc.from, arc.to);
  const n = 64;
  const pts: [number, number][] = [];
  const a0 = proj(arc.from);
  const a1 = proj(arc.to);
  if (!a0 || !a1) return null;
  const dist = Math.hypot(a1[0] - a0[0], a1[1] - a0[1]);
  for (let i = 0; i <= n * Math.min(1, arc.p); i++) {
    const f = i / n;
    const p = proj(interp(f));
    if (!p) continue;
    const lift = Math.sin(f * Math.PI) * dist * (arc.lift ?? 0.22);
    pts.push([p[0], p[1] - lift]);
  }
  if (pts.length < 2) return null;
  const d = 'M ' + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L ');
  const col = arc.color ?? '#ff4a3a';
  const head = pts[pts.length - 1];
  const w = (arc.width ?? 3) * sw * 0.8;
  return (
    <g>
      <path d={d} fill="none" stroke={col} strokeWidth={w * 4} strokeOpacity={0.2} strokeLinecap="round" />
      <path d={d} fill="none" stroke={col} strokeWidth={w} strokeLinecap="round" />
      {arc.p < 1 ? <circle cx={head[0]} cy={head[1]} r={w * 1.8} fill="#fff6e8" /> : null}
    </g>
  );
};

const Network: React.FC<{proj: GeoProjection; t: number; nodes: [number, number][]; p: number; color?: string; sw: number}> = ({proj, t, nodes, p, color = '#46e2ff', sw}) => {
  const pts = nodes.map((n) => proj(n)).filter(Boolean) as [number, number][];
  const links: [number, number][] = [];
  for (let i = 0; i < pts.length; i++) {
    for (let j = i + 1; j < pts.length; j++) {
      const d = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]);
      if (d < 520 * sw * 0.5 + 200) links.push([i, j]);
    }
  }
  return (
    <g>
      {links.map(([i, j], k) => {
        const f = clamp(p * links.length * 0.08 - k * 0.08);
        if (f <= 0) return null;
        const [x0, y0] = pts[i];
        const [x1, y1] = pts[j];
        const mx = (x0 + x1) / 2;
        const my = (y0 + y1) / 2 - Math.hypot(x1 - x0, y1 - y0) * 0.18;
        const pulse = ((t * 0.02 + k * 0.37) % 1);
        const qx = (1 - pulse) * (1 - pulse) * x0 + 2 * (1 - pulse) * pulse * mx + pulse * pulse * x1;
        const qy = (1 - pulse) * (1 - pulse) * y0 + 2 * (1 - pulse) * pulse * my + pulse * pulse * y1;
        return (
          <g key={k} opacity={f}>
            <path d={`M ${x0} ${y0} Q ${mx} ${my} ${x1} ${y1}`} fill="none" stroke={color} strokeWidth={1.6} strokeOpacity={0.55} />
            <circle cx={qx} cy={qy} r={3.2} fill="#ffffff" />
          </g>
        );
      })}
      {pts.map(([x, y], i) => (
        <g key={i} opacity={clamp(p * 3 - i * 0.05)}>
          <circle cx={x} cy={y} r={14} fill={color} opacity={0.18} />
          <circle cx={x} cy={y} r={5} fill={color} stroke="#ffffff" strokeWidth={1.5} />
        </g>
      ))}
    </g>
  );
};
