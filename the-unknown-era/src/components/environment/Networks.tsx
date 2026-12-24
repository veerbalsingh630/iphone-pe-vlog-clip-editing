import React, {useMemo} from 'react';
import {random} from 'remotion';
import {rot3} from '../../lib/shapes';

/**
 * Organic neural network: nodes scattered in a region, linked to nearest
 * neighbours; it grows outward from an origin (reveal 0..1) and carries
 * travelling signal pulses.
 */
type Node = {x: number; y: number; d: number};

export const NeuralNetwork: React.FC<{
  seed: string;
  count: number;
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  t: number;
  reveal?: number;
  color?: string;
  pulseColor?: string;
  links?: number;
  nodeSize?: number;
  lineWidth?: number;
  opacity?: number;
  exclude?: {cx: number; cy: number; rx: number; ry: number};
  origin?: [number, number];
}> = ({seed, count, cx, cy, rx, ry, t, reveal = 1, color = '#3fe3ff', pulseColor = '#ffffff', links = 3, nodeSize = 4, lineWidth = 1.4, opacity = 1, exclude, origin}) => {
  const memoKey = JSON.stringify({seed, count, cx, cy, rx, ry, links, exclude, origin});
  const {nodes, edges, maxD} = useMemo(() => {
    const ns: Node[] = [];
    let tries = 0;
    while (ns.length < count && tries < count * 20) {
      tries++;
      const a = random(`${seed}-a-${tries}`) * Math.PI * 2;
      const rr = Math.sqrt(random(`${seed}-r-${tries}`));
      const x = cx + Math.cos(a) * rr * rx;
      const y = cy + Math.sin(a) * rr * ry;
      if (exclude) {
        const ex = (x - exclude.cx) / exclude.rx;
        const ey = (y - exclude.cy) / exclude.ry;
        if (ex * ex + ey * ey < 1) continue;
      }
      const o = origin ?? [cx, cy];
      ns.push({x, y, d: Math.hypot(x - o[0], y - o[1])});
    }
    const es: [number, number][] = [];
    ns.forEach((n, i) => {
      const near = ns
        .map((m, j) => ({j, d: (m.x - n.x) ** 2 + (m.y - n.y) ** 2}))
        .filter((m) => m.j !== i)
        .sort((p, q) => p.d - q.d)
        .slice(0, links);
      near.forEach(({j}) => {
        if (i < j) es.push([i, j]);
      });
    });
    return {nodes: ns, edges: es, maxD: Math.max(...ns.map((n) => n.d))};
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [memoKey]);

  const front = reveal * maxD * 1.05;
  return (
    <g opacity={opacity}>
      {edges.map(([a, b], i) => {
        const na = nodes[a];
        const nb = nodes[b];
        const d = Math.max(na.d, nb.d);
        if (d > front) return null;
        const fresh = Math.max(0, 1 - (front - d) / 140);
        return <line key={i} x1={na.x} y1={na.y} x2={nb.x} y2={nb.y} stroke={fresh > 0.05 ? pulseColor : color} strokeOpacity={0.28 + fresh * 0.6} strokeWidth={lineWidth} />;
      })}
      {edges.map(([a, b], i) => {
        if (random(`${seed}-pe-${i}`) > 0.35) return null;
        const na = nodes[a];
        const nb = nodes[b];
        if (Math.max(na.d, nb.d) > front) return null;
        const p = (t * (0.6 + random(`${seed}-ps-${i}`)) + random(`${seed}-po-${i}`)) % 1;
        return <circle key={'p' + i} cx={na.x + (nb.x - na.x) * p} cy={na.y + (nb.y - na.y) * p} r={nodeSize * 0.8} fill={pulseColor} opacity={0.9} />;
      })}
      {nodes.map((n, i) => {
        if (n.d > front) return null;
        const pulse = 0.6 + 0.4 * Math.sin(t * 3 + i);
        return (
          <g key={'n' + i}>
            <circle cx={n.x} cy={n.y} r={nodeSize * 3} fill={color} opacity={0.12 * pulse} />
            <circle cx={n.x} cy={n.y} r={nodeSize * (0.6 + random(`${seed}-ns-${i}`) * 0.8)} fill={color} opacity={0.9} />
          </g>
        );
      })}
    </g>
  );
};

/** Rotating 3D point-cloud brain with neighbour links and firing synapses. */
export const DigitalBrain: React.FC<{seed?: string; t: number; cx: number; cy: number; size: number; rotY: number; rotX?: number; color?: string; fire?: number; build?: number}> = ({
  seed = 'brain',
  t,
  cx,
  cy,
  size,
  rotY,
  rotX = 0.15,
  color = '#3fe3ff',
  fire = 1,
  build = 1,
}) => {
  const {pts, edges} = useMemo(() => {
    const N = 460;
    const p: {x: number; y: number; z: number}[] = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const th = golden * i;
      let x = Math.cos(th) * r;
      let z = Math.sin(th) * r;
      let yy = y;
      // brain-like deformation: elongated, flattened base, two hemispheres, gyri
      const gyri = 1 + 0.07 * Math.sin(x * 9) * Math.sin(yy * 8) * Math.sin(z * 9);
      x *= 1.28 * gyri;
      yy *= (yy > 0.25 ? 0.72 : 0.86) * gyri;
      z *= 1.02 * gyri;
      z += Math.sign(z) * 0.09;
      if (yy > 0.45 && x < -0.2) yy -= 0.18; // cerebellum/temporal bulge
      p.push({x, y: yy, z});
    }
    const e: [number, number][] = [];
    p.forEach((a, i) => {
      p.map((b, j) => ({j, d: (a.x - b.x) ** 2 + (a.y - b.y) ** 2 + (a.z - b.z) ** 2}))
        .filter((m) => m.j > i && Math.sign(p[m.j].z) === Math.sign(a.z))
        .sort((m, n) => m.d - n.d)
        .slice(0, 3)
        .forEach((m) => e.push([i, m.j]));
    });
    return {pts: p, edges: e};
  }, []);

  const proj = pts.map((p) => {
    const r = rot3(p.x, p.y, p.z, rotY, rotX);
    const persp = 1 / (1 + r.z * 0.25);
    return {x: cx + r.x * size * persp, y: cy + r.y * size * persp, z: r.z};
  });
  return (
    <g>
      {edges.map(([a, b], i) => {
        if (random(`${seed}-b-${i}`) > build) return null;
        const pa = proj[a];
        const pb = proj[b];
        const depth = (2 - (pa.z + pb.z) / 2) / 3;
        return <line key={i} x1={pa.x} y1={pa.y} x2={pb.x} y2={pb.y} stroke={color} strokeOpacity={0.12 + depth * 0.45} strokeWidth={1.2} />;
      })}
      {proj.map((p, i) => {
        if (random(`${seed}-b-${i}`) > build) return null;
        const depth = (2 - p.z) / 3;
        const firing = fire > 0 && Math.sin(t * 5 + i * 1.7) > 0.93;
        return <circle key={i} cx={p.x} cy={p.y} r={firing ? 4.5 : 1.6 + depth * 1.8} fill={firing ? '#ffffff' : color} opacity={firing ? fire : 0.3 + depth * 0.6} />;
      })}
    </g>
  );
};
