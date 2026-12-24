/**
 * Dark map of eastern India that flies from the whole country down to the Raniganj coalfield.
 * Country shapes come from Natural Earth (public/ww3doc/geo/world.json). The Damodar and Hooghly are drawn as
 * approximate polylines (not in the dataset); places are approximate markers.
 */
import {geoMercator, geoPath} from 'd3-geo';
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {useWorld} from '../../ww3doc/components/geo';
import {clamp, easeInOut, lerp} from '../../ww3doc/lib/math';
import {F} from '../lib/fonts';
import {H, W} from '../lib/time';
import {AMBER, EMBER, Glow} from './Atmos';

type LL = [number, number];
export const PLACES: Record<string, {ll: LL; name: string}> = {
  kolkata: {ll: [88.36, 22.57], name: 'कोलकाता'},
  asansol: {ll: [86.98, 23.68], name: 'आसनसोल'},
  raniganj: {ll: [87.12, 23.61], name: 'रानीगंज'},
  chinakuri: {ll: [86.93, 23.64], name: 'चिनाकुरी'},
  durgapur: {ll: [87.32, 23.52], name: 'दुर्गापुर'},
  delhi: {ll: [77.21, 28.61], name: 'दिल्ली'},
};
const DAMODAR: LL[] = [
  [85.2, 23.78], [85.8, 23.72], [86.3, 23.68], [86.75, 23.62], [87.05, 23.56], [87.35, 23.47], [87.7, 23.3], [87.95, 23.18], [88.0, 22.9], [88.05, 22.6], [88.1, 22.25],
];
const HOOGHLY: LL[] = [
  [88.0, 24.75], [88.15, 24.2], [88.3, 23.7], [88.4, 23.2], [88.38, 22.85], [88.33, 22.55], [88.2, 22.2], [88.1, 21.8],
];

export type MapViewProps = {
  t: number;
  /** 0 = India, 1 = Raniganj close-up */
  zoom: number;
  rivers?: number;
  /** names of PLACES to show, each with appearance progress */
  marks?: {id: keyof typeof PLACES | string; k: number; hot?: boolean; label?: string; left?: boolean; ll?: LL}[];
  /** coalfield highlight 0..1 */
  field?: number;
  /** 1958 ↔ 2026 distance arc between two points */
  link?: {a: LL; b: LL; k: number; label?: string};
  tint?: string;
};

export const MapView: React.FC<MapViewProps> = ({t, zoom, rivers = 1, marks = [], field = 0, link, tint = '#c9a46a'}) => {
  const world = useWorld();
  const z = easeInOut(clamp(zoom));
  const extra = Math.max(0, zoom - 1); // beyond the coalfield: keep zooming on Chinakuri
  const center: LL = [lerp(82.5, 87.05, z) + (86.937 - 87.05) * clamp(extra * 1.5), lerp(22.5, 23.6, z) + (23.64 - 23.6) * clamp(extra * 1.5)];
  const scale = Math.exp(lerp(Math.log(1650), Math.log(42000), z) + extra * Math.log(42000 / 1650) * 0.9);
  const proj = useMemo(() => geoMercator().center(center).scale(scale).translate([W / 2, H / 2 + 20 * Math.sin(t * 0.004)]), [center[0], center[1], scale, t]);
  const path = useMemo(() => geoPath(proj), [proj]);
  if (!world) return <AbsoluteFill style={{background: '#06070a'}} />;
  const india = world.countries.features.find((f) => f.properties.name === 'India');
  const others = world.countries.features.filter((f) => f.properties.name !== 'India');
  const line = (pts: LL[], k: number) => {
    const n = Math.max(2, Math.ceil(pts.length * k));
    return pts
      .slice(0, n)
      .map((p, i) => {
        const q = proj(p) as [number, number];
        return `${i ? 'L' : 'M'}${q[0].toFixed(1)},${q[1].toFixed(1)}`;
      })
      .join(' ');
  };
  const fieldC = proj([87.0, 23.62]) as [number, number];
  const kmPx = scale / 6371 / 1; // ≈ px per km at this latitude (mercator ~ scale/R * 1/cos)
  const fieldR = 32 * kmPx * 1.1;
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #10131a 0%, #040507 80%)'}}>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs>
          <radialGradient id="mv-field">
            <stop offset="0" stopColor={EMBER} stopOpacity={0.55} />
            <stop offset="1" stopColor={EMBER} stopOpacity={0} />
          </radialGradient>
        </defs>
        {/* graticule-like faint grid */}
        {Array.from({length: 24}).map((_, i) => (
          <line key={`g${i}`} x1={i * 90} y1={0} x2={i * 90} y2={H} stroke="rgba(150,170,200,0.04)" />
        ))}
        {others.map((f, i) => (
          <path key={i} d={path(f) ?? ''} fill="#0f1116" stroke="rgba(160,170,190,0.18)" strokeWidth={1} />
        ))}
        {india ? <path d={path(india) ?? ''} fill="#1c1a17" stroke={tint} strokeWidth={2} strokeOpacity={0.8} /> : null}
        {rivers > 0 ? (
          <g fill="none" strokeLinecap="round">
            <path d={line(HOOGHLY, clamp(rivers))} stroke="#4a7aa8" strokeWidth={2 + z * 4} opacity={0.75} />
            <path d={line(DAMODAR, clamp(rivers))} stroke="#5a8ec0" strokeWidth={2 + z * 5} opacity={0.9} />
          </g>
        ) : null}
        {field > 0 ? <circle cx={fieldC[0]} cy={fieldC[1]} r={Math.max(30, fieldR) * (0.8 + 0.2 * Math.sin(t * 0.06))} fill="url(#mv-field)" opacity={field} /> : null}
        {link && link.k > 0
          ? (() => {
              const a = proj(link.a) as [number, number];
              const b = proj(link.b) as [number, number];
              const k = easeInOut(clamp(link.k));
              return (
                <g>
                  <line x1={a[0]} y1={a[1]} x2={lerp(a[0], b[0], k)} y2={lerp(a[1], b[1], k)} stroke="#ffd9a0" strokeWidth={4} strokeDasharray="10 8" />
                  {link.label && k > 0.9 ? (
                    <text x={(a[0] + b[0]) / 2} y={(a[1] + b[1]) / 2 - 24} fill="#ffd9a0" fontFamily={F.sans} fontWeight={700} fontSize={34} textAnchor="middle" style={{paintOrder: 'stroke', stroke: '#000', strokeWidth: 6}}>
                      {link.label}
                    </text>
                  ) : null}
                </g>
              );
            })()
          : null}
        {marks.map((m, i) => {
          const pl = m.ll ? {ll: m.ll, name: m.label ?? ''} : PLACES[m.id as string];
          if (!pl || m.k <= 0) return null;
          const p = proj(pl.ll) as [number, number];
          const k = clamp(m.k);
          const col = m.hot ? EMBER : AMBER;
          return (
            <g key={i} opacity={k}>
              <circle cx={p[0]} cy={p[1]} r={9} fill={col} />
              <circle cx={p[0]} cy={p[1]} r={9 + ((t * 0.6 + i * 20) % 40)} fill="none" stroke={col} strokeWidth={2} opacity={1 - ((t * 0.6 + i * 20) % 40) / 40} />
              <text x={p[0] + (m.left ? -18 : 18)} y={p[1] + (m.left ? 44 : -14)} textAnchor={m.left ? 'end' : 'start'} fill="#f6e6c8" fontFamily={F.sans} fontWeight={700} fontSize={36} style={{paintOrder: 'stroke', stroke: 'rgba(0,0,0,0.85)', strokeWidth: 6}}>
                {m.label ?? pl.name}
              </text>
            </g>
          );
        })}
      </svg>
      {field > 0 ? <Glow x={fieldC[0]} y={fieldC[1]} r={Math.max(80, fieldR * 2)} color={EMBER} o={0.25 * field} /> : null}
      <div style={{position: 'absolute', right: 70, bottom: 80, fontFamily: F.sans, fontWeight: 500, fontSize: 20, color: 'rgba(220,210,190,0.45)'}}>नक्शा प्रतीकात्मक · नदियाँ और स्थान लगभग</div>
    </AbsoluteFill>
  );
};
