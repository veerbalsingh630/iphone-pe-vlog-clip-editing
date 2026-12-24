/**
 * Earth cross-section: strata with coal seams, the shaft down to the workings, a gallery along the worked seam and
 * a gassy seam below it. Methane can seep or burst up into the gallery and ignite; the blast front then runs along
 * the gallery and up the shaft. All labelled in Hindi. A depth scale compares the shaft with stacked towers.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {clamp, easeInOut, mixColor, noise, rng} from '../../ww3doc/lib/math';
import {F} from '../lib/fonts';
import {H, W} from '../lib/time';
import {AMBER, Glow} from './Atmos';
import {Headframe} from './Surface';

export type SectionProps = {
  t: number;
  /** 0..1: how far the cut has been revealed from the top */
  reveal?: number;
  /** shaft depth reveal 0..1 (draws the shaft down) */
  shaft?: number;
  /** cage position 0 (surface) .. 1 (bottom) */
  cage?: number;
  /** gas seeping from the lower seam, 0..1 */
  gas?: number;
  /** sudden outburst 0..1 */
  outburst?: number;
  /** blast front travelling along gallery and up the shaft 0..1 */
  blast?: number;
  /** after-blast smoke filling the workings */
  smoke?: number;
  /** water level in the workings 0..1 (sealed and flooded) */
  flood?: number;
  /** sealed stoppings drawn */
  sealed?: number;
  /** depth ruler with towers 0..1 */
  ruler?: number;
  labels?: number;
  /** camera */
  zoom?: number;
  fx?: number;
  fy?: number;
  /** tiny miners in the gallery */
  miners?: number;
  era?: '1958' | '2026';
  /** fires burning along the gallery 0..1 */
  fire?: number;
};

const GROUND = 300;
const SEAM_Y = 820; // worked seam (gallery)
const LOW_Y = 905; // gassy seam below
const SHAFT_X = 520;

export const Section: React.FC<SectionProps> = ({
  t,
  reveal = 1,
  shaft = 1,
  cage = 0,
  gas = 0,
  outburst = 0,
  blast = 0,
  smoke = 0,
  flood = 0,
  sealed = 0,
  ruler = 0,
  labels = 1,
  zoom = 1,
  fx = W / 2,
  fy = H / 2,
  miners = 1,
  era = '1958',
  fire = 0,
}) => {
  const r = rng(12);
  const strata = [
    {y: GROUND, c: '#4a3a28'},
    {y: 360, c: '#5a4630'},
    {y: 450, c: '#4c4236'},
    {y: 540, c: '#3a3530'},
    {y: 610, c: '#2e2a26'},
    {y: 700, c: '#3a342c'},
    {y: 790, c: '#121010', seam: true},
    {y: 850, c: '#2c2824'},
    {y: 885, c: '#0e0c0c', seam: true},
    {y: 935, c: '#26221e'},
    {y: 1080, c: '#000'},
  ];
  const revealY = GROUND + (H - GROUND) * clamp(reveal);
  const shaftBottom = GROUND + (SEAM_Y + 40 - GROUND) * clamp(shaft);
  const cageY = GROUND + (SEAM_Y + 10 - GROUND) * clamp(cage);
  const galleryL = SHAFT_X - 60;
  const galleryR = 1760;
  const blastX = galleryL + (galleryR - galleryL) * clamp(1 - blast * 1.3 + 0.3); // explosion starts deep (right) and runs left
  const blastShaftY = SEAM_Y - (SEAM_Y - GROUND) * clamp((blast - 0.55) / 0.45);
  const burstX = 1380;
  const label = (x: number, y: number, txt: string, o: number, size = 30, col = '#f2e6d0', anchor: 'start' | 'middle' | 'end' = 'start') =>
    o > 0 ? (
      <text x={x} y={y} fill={col} fontFamily={F.sans} fontWeight={700} fontSize={size} textAnchor={anchor} opacity={o} style={{paintOrder: 'stroke', stroke: 'rgba(0,0,0,0.7)', strokeWidth: 6}}>
        {txt}
      </text>
    ) : null;
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${zoom})`, transformOrigin: `${fx}px ${fy}px`}}>
        {/* sky */}
        <AbsoluteFill style={{background: era === '1958' ? 'linear-gradient(180deg,#141a2a 0%,#4a3434 60%,#9a5a32 100%)' : 'linear-gradient(180deg,#04060c 0%,#0e1422 70%,#1c2434 100%)', height: GROUND}} />
        <svg width={W} height={H} style={{position: 'absolute'}}>
          <defs>
            <clipPath id="sec-reveal">
              <rect x={0} y={0} width={W} height={revealY} />
            </clipPath>
            <radialGradient id="sec-gas">
              <stop offset="0" stopColor="#9ad4a0" stopOpacity={0.55} />
              <stop offset="1" stopColor="#9ad4a0" stopOpacity={0} />
            </radialGradient>
            <radialGradient id="sec-fire">
              <stop offset="0" stopColor="#fff3c0" stopOpacity={1} />
              <stop offset="0.3" stopColor="#ffb040" stopOpacity={0.9} />
              <stop offset="0.7" stopColor="#ff4a10" stopOpacity={0.5} />
              <stop offset="1" stopColor="#ff2a00" stopOpacity={0} />
            </radialGradient>
          </defs>
          {/* surface buildings */}
          <Headframe x={SHAFT_X} y={GROUND} h={190} t={t} spin={cage > 0 && cage < 1 ? 1 : 0.2} ink="#0a0a0c" />
          <rect x={SHAFT_X + 110} y={GROUND - 70} width={160} height={70} fill="#0a0a0c" />
          <rect x={1500} y={GROUND - 220} width={22} height={220} fill="#0a0a0c" />
          <g clipPath="url(#sec-reveal)">
            {strata.slice(0, -1).map((s, i) => {
              const next = strata[i + 1].y;
              const wob = (x: number, k: number) => s.y + noise(x * 0.004 + i * 3, k) * (s.seam ? 6 : 14);
              const wobN = (x: number, k: number) => next + noise(x * 0.004 + (i + 1) * 3, k) * (strata[i + 1].seam ? 6 : 14);
              const pts: string[] = [];
              for (let x = 0; x <= W; x += 60) pts.push(`${x},${wob(x, 1)}`);
              for (let x = W; x >= 0; x -= 60) pts.push(`${x},${wobN(x, 1)}`);
              return <polygon key={i} points={pts.join(' ')} fill={s.c} />;
            })}
            {/* specks */}
            {Array.from({length: 260}).map((_, i) => (
              <circle key={i} cx={r() * W} cy={GROUND + 10 + r() * (H - GROUND)} r={r() * 2 + 0.5} fill="#000" opacity={0.25} />
            ))}
            {/* shaft */}
            <rect x={SHAFT_X - 26} y={GROUND} width={52} height={shaftBottom - GROUND} fill="#050505" />
            <line x1={SHAFT_X - 8} y1={GROUND} x2={SHAFT_X - 8} y2={shaftBottom} stroke="#3a3a3a" strokeWidth={2} />
            <line x1={SHAFT_X + 8} y1={GROUND} x2={SHAFT_X + 8} y2={shaftBottom} stroke="#3a3a3a" strokeWidth={2} />
            {shaft > 0.05 ? <rect x={SHAFT_X - 18} y={cageY - 30} width={36} height={30} fill="#6a5a44" stroke="#c9a46a" strokeWidth={2} /> : null}
            {/* gallery along the worked seam */}
            {shaft >= 1 ? (
              <g>
                <rect x={galleryL} y={SEAM_Y - 22} width={(galleryR - galleryL) * clamp(reveal * 1.2)} height={44} fill="#060505" />
                {Array.from({length: 22}).map((_, i) => {
                  const x = galleryL + 40 + i * 58;
                  if (x > galleryR) return null;
                  const on = blast <= 0 || x > blastX + 200 ? 1 : 0.15;
                  return (
                    <g key={i}>
                      <line x1={x} y1={SEAM_Y - 22} x2={x} y2={SEAM_Y + 22} stroke="#5a4028" strokeWidth={4} />
                      {i % 3 === 0 ? <circle cx={x + 20} cy={SEAM_Y - 12} r={3} fill={AMBER} opacity={on} /> : null}
                    </g>
                  );
                })}
                {/* tiny miners */}
                {miners > 0
                  ? Array.from({length: 9}).map((_, i) => {
                      const x = galleryL + 160 + i * 140 + Math.sin(t * 0.02 + i) * 20;
                      const fade = blast > 0 && x > blastX - 40 ? 0.25 : 1;
                      return (
                        <g key={i} opacity={miners * fade}>
                          <rect x={x - 4} y={SEAM_Y - 6} width={8} height={24} rx={3} fill="#0a0a0a" stroke="#ffb85c" strokeWidth={0.8} strokeOpacity={0.5} />
                          <circle cx={x} cy={SEAM_Y - 11} r={5} fill="#0a0a0a" />
                          <circle cx={x + 4} cy={SEAM_Y - 13} r={2} fill="#ffe6b0" />
                        </g>
                      );
                    })
                  : null}
                {/* gas seeping up from the lower seam */}
                {gas > 0
                  ? Array.from({length: 28}).map((_, i) => {
                      const x = 900 + r() * 800;
                      const ph = r();
                      const k = (t * 0.008 + ph) % 1;
                      const y = LOW_Y - k * (LOW_Y - SEAM_Y + 10);
                      return <circle key={`g${i}`} cx={x + Math.sin(t * 0.05 + i) * 6} cy={y} r={10 + k * 16} fill="url(#sec-gas)" opacity={gas * (1 - k * 0.6)} />;
                    })
                  : null}
                {outburst > 0 ? (
                  <g>
                    <path d={`M${burstX - 40},${LOW_Y} L${burstX - 10},${SEAM_Y + 18} L${burstX + 22},${LOW_Y - 6} L${burstX + 4},${SEAM_Y + 20}`} stroke="#c9d6c0" strokeWidth={3} fill="none" opacity={clamp(outburst * 3)} />
                    <ellipse cx={burstX} cy={SEAM_Y + 10} rx={60 + outburst * 360} ry={20 + outburst * 40} fill="url(#sec-gas)" opacity={clamp(outburst * 2) * (blast > 0 ? 1 - clamp(blast * 3) : 1)} />
                  </g>
                ) : null}
                {/* blast front */}
                {blast > 0 ? (
                  <g style={{mixBlendMode: 'screen'}}>
                    <rect x={blastX} y={SEAM_Y - 26} width={galleryR - blastX + 40} height={52} fill="#ff6a20" opacity={0.55 * (1 - clamp((blast - 0.6) / 0.4))} />
                    <ellipse cx={blastX} cy={SEAM_Y} rx={120} ry={46} fill="url(#sec-fire)" opacity={1 - clamp((blast - 0.85) / 0.15)} />
                    {blast > 0.55 ? <ellipse cx={SHAFT_X} cy={blastShaftY} rx={50} ry={110} fill="url(#sec-fire)" opacity={1 - clamp((blast - 0.92) / 0.08)} /> : null}
                    {blast > 0.55 ? <rect x={SHAFT_X - 26} y={blastShaftY} width={52} height={SEAM_Y - blastShaftY} fill="#ff6a20" opacity={0.4} /> : null}
                  </g>
                ) : null}
                {fire > 0
                  ? [760, 980, 1240, 1500, 1680].map((fx2, i) => (
                      <ellipse key={`fi${i}`} cx={fx2} cy={SEAM_Y + 4} rx={40 + 12 * Math.sin(t * 0.3 + i)} ry={20 + 6 * Math.sin(t * 0.4 + i * 2)} fill="url(#sec-fire)" opacity={fire * (0.6 + 0.4 * Math.sin(t * 0.25 + i * 1.7))} />
                    ))
                  : null}
                {smoke > 0 ? <rect x={galleryL} y={SEAM_Y - 22} width={galleryR - galleryL} height={44} fill="#4a4642" opacity={0.75 * smoke} /> : null}
                {flood > 0 ? <rect x={galleryL} y={SEAM_Y + 22 - 44 * flood} width={galleryR - galleryL} height={44 * flood} fill="#2a4a66" opacity={0.85} /> : null}
                {sealed > 0
                  ? [SHAFT_X + 120, 1100].map((sx, i) => <rect key={i} x={sx} y={SEAM_Y - 24} width={18} height={48 * clamp(sealed * 2 - i * 0.5)} fill="#8a7a66" stroke="#2a221a" strokeWidth={2} />)
                  : null}
              </g>
            ) : null}
          </g>
          {/* ground line */}
          <line x1={0} y1={GROUND} x2={W} y2={GROUND} stroke="#1a140e" strokeWidth={4} />
          {/* depth ruler with towers */}
          {ruler > 0 ? (
            <g opacity={clamp(ruler * 2)}>
              <line x1={SHAFT_X - 90} y1={GROUND} x2={SHAFT_X - 90} y2={GROUND + (SEAM_Y - GROUND) * easeInOut(clamp(ruler))} stroke="#f2e6d0" strokeWidth={3} />
              {Array.from({length: 7}).map((_, i) => {
                const y = GROUND + ((SEAM_Y - GROUND) * i) / 6;
                return i / 6 <= ruler ? <line key={i} x1={SHAFT_X - 104} y1={y} x2={SHAFT_X - 76} y2={y} stroke="#f2e6d0" strokeWidth={3} /> : null;
              })}
              {label(SHAFT_X - 120, GROUND + (SEAM_Y - GROUND) * 0.5, '~600 मीटर', clamp((ruler - 0.6) * 3), 40, '#ffd28a', 'end')}
              {/* two stacked towers of ~300 m beside the shaft */}
              {[0, 1].map((i) => {
                const k = clamp((ruler - 0.3 - i * 0.25) * 3);
                const h = ((SEAM_Y - GROUND) / 2) * k;
                const by = SEAM_Y - i * ((SEAM_Y - GROUND) / 2);
                const tx = 230;
                const full = (SEAM_Y - GROUND) / 2;
                return k > 0 ? (
                  <g key={i} opacity={0.9}>
                    <defs>
                      <clipPath id={`twr${i}`}>
                        <rect x={tx - 80} y={by - h} width={160} height={h + 2} />
                      </clipPath>
                    </defs>
                    <g clipPath={`url(#twr${i})`} fill="none" stroke="#ffd28a" strokeWidth={3}>
                      {/* curved legs narrowing to a needle, with two platforms and a base arch */}
                      <path d={`M${tx - 58},${by} Q${tx - 18},${by - full * 0.45} ${tx - 3},${by - full}`} />
                      <path d={`M${tx + 58},${by} Q${tx + 18},${by - full * 0.45} ${tx + 3},${by - full}`} />
                      <path d={`M${tx - 40},${by} Q${tx},${by - full * 0.16} ${tx + 40},${by}`} />
                      <line x1={tx - 30} y1={by - full * 0.22} x2={tx + 30} y2={by - full * 0.22} />
                      <line x1={tx - 14} y1={by - full * 0.5} x2={tx + 14} y2={by - full * 0.5} />
                      <line x1={tx} y1={by - full * 0.92} x2={tx} y2={by - full} />
                    </g>
                  </g>
                ) : null;
              })}
              {label(230, SEAM_Y + 50, '≈ 2 एफ़िल टावर', clamp((ruler - 0.85) * 6), 26, '#ffd28a', 'middle')}
            </g>
          ) : null}
          {/* labels */}
          {label(SHAFT_X + 50, GROUND + 80, 'शाफ़्ट', labels * clamp(shaft * 2), 30)}
          {label(1240, SEAM_Y - 40, 'काम चल रही कोयला परत', labels * clamp(reveal * 2 - 1) * (blast > 0 ? 0 : 1), 28)}
          {label(1240, LOW_Y + 56, 'नीचे की परत · फँसी हुई मीथेन', labels * clamp(gas * 3 + outburst * 3) * (blast > 0 ? 0 : 1), 28, '#b8e8bc')}
          {label(burstX - 20, SEAM_Y - 110, 'अचानक गैस का उभार', labels * clamp(outburst * 4) * (blast > 0.2 ? 0 : 1), 32, '#ffffff', 'end')}
        </svg>
        {blast > 0 ? <Glow x={blastX} y={SEAM_Y} r={260 + 200 * Math.sin(blast * 3)} color="#ff8a30" o={0.7 * (1 - clamp((blast - 0.8) / 0.2))} /> : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const sectionPts = {GROUND, SEAM_Y, LOW_Y, SHAFT_X};
export {mixColor};
