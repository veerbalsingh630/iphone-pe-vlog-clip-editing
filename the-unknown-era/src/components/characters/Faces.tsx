import React from 'react';
import {smoothPath, Pt} from '../../lib/shapes';

/**
 * Front-view faces sharing ONE geometry, so the human protagonist
 * ("the Human", 30s, dark-brown hair, navy jacket) can morph into the
 * robotic digital face ("the Machine") seamlessly.
 * Local box: 600 x 800, face centre x = 300.
 */
export const FACE_OUTLINE =
  'M 300 150 C 392 150 434 212 434 300 C 434 362 430 412 420 452 C 407 512 372 566 332 592 Q 300 610 268 592 C 228 566 193 512 180 452 C 170 412 166 362 166 300 C 166 212 208 150 300 150 Z';

const EYES = [
  {x: 242, y: 342},
  {x: 358, y: 342},
];
const ALMOND = 'M -32 0 C -20 -17 18 -18 32 -1 C 18 12 -18 13 -32 0 Z';

export type FaceExpr = {
  blink?: number;
  lookX?: number;
  lookY?: number;
  browInner?: number; // + raises inner brow (worry/confusion)
  browOuter?: number;
  browKnit?: number; // pulls brows together
  mouthOpen?: number;
};

export const HumanFace: React.FC<
  FaceExpr & {
    id: string;
    rim?: string;
    screenLight?: string;
    screenAmount?: number;
    sweat?: number;
  }
> = ({id, blink = 0, lookX = 0, lookY = 0, browInner = 0, browOuter = 0, browKnit = 0, mouthOpen = 0, rim = '#62e8ff', screenLight = '#ff2a3a', screenAmount = 0, sweat = 0}) => {
  const lid = (b: number) => `M -36 -1 C -20 ${-20 + b * 32} 20 ${-21 + b * 32} 36 -2 L 36 -30 L -36 -30 Z`;
  const lash = (b: number) => `M -33 0 C -20 ${-18 + b * 31} 19 ${-19 + b * 31} 33 -1`;
  return (
    <g>
      <defs>
        <radialGradient id={`${id}-skin`} cx="0.58" cy="0.42" r="0.68">
          <stop offset="0" stopColor="#e3ad8b" />
          <stop offset="0.5" stopColor="#c58b69" />
          <stop offset="1" stopColor="#7d4b37" />
        </radialGradient>
        <linearGradient id={`${id}-side`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#1a0d0a" stopOpacity="0.78" />
          <stop offset="0.42" stopColor="#1a0d0a" stopOpacity="0" />
          <stop offset="0.85" stopColor="#1a0d0a" stopOpacity="0" />
          <stop offset="1" stopColor="#1a0d0a" stopOpacity="0.35" />
        </linearGradient>
        <linearGradient id={`${id}-rim`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0.55" stopColor={rim} stopOpacity="0" />
          <stop offset="1" stopColor={rim} stopOpacity="1" />
        </linearGradient>
        <linearGradient id={`${id}-hair`} x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor="#3a2a20" />
          <stop offset="1" stopColor="#0f0a08" />
        </linearGradient>
        <linearGradient id={`${id}-jacket`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1d2836" />
          <stop offset="1" stopColor="#090d13" />
        </linearGradient>
        <radialGradient id={`${id}-iris`}>
          <stop offset="0" stopColor="#1b120c" />
          <stop offset="0.35" stopColor="#5a3c25" />
          <stop offset="0.85" stopColor="#7b5534" />
          <stop offset="1" stopColor="#2a1a10" />
        </radialGradient>
        <clipPath id={`${id}-clip`}>
          <path d={FACE_OUTLINE} />
        </clipPath>
        <clipPath id={`${id}-eye`}>
          <path d={ALMOND} />
        </clipPath>
      </defs>
      {/* jacket & collar */}
      <path d="M 10 800 C 40 700 140 655 222 636 L 300 700 L 378 636 C 460 655 560 700 590 800 Z" fill={`url(#${id}-jacket)`} />
      <path d="M 222 636 L 300 700 L 378 636 L 360 628 L 300 676 L 240 628 Z" fill="#2c3644" />
      {/* neck */}
      <path d="M 238 520 C 236 580 232 615 226 648 Q 300 700 374 648 C 368 615 364 580 362 520 Z" fill="#a8704f" />
      <path d="M 238 540 C 270 600 330 600 362 540 L 362 600 Q 300 640 238 600 Z" fill="#3b1f15" opacity="0.55" />
      {/* ears */}
      <ellipse cx="170" cy="368" rx="21" ry="42" fill="#b07454" />
      <ellipse cx="430" cy="368" rx="21" ry="42" fill="#c8906d" />
      <path d="M 166 344 Q 158 368 170 394" stroke="#6e3f2c" strokeWidth="4" fill="none" />
      <path d="M 434 344 Q 442 368 430 394" stroke="#7d4b37" strokeWidth="4" fill="none" />
      {/* face */}
      <path d={FACE_OUTLINE} fill={`url(#${id}-skin)`} />
      <g clipPath={`url(#${id}-clip)`}>
        <path d={FACE_OUTLINE} fill={`url(#${id}-side)`} />
        {/* stubble & jaw shadow */}
        <path d="M 182 455 C 200 520 240 575 300 600 C 360 575 400 520 418 455 C 400 500 370 520 340 525 C 320 560 280 560 260 525 C 230 520 200 500 182 455 Z" fill="#2b1a14" opacity="0.28" />
        {/* cheekbone light & under-cheek hollow */}
        <ellipse cx="378" cy="410" rx="44" ry="26" fill="#f3c3a1" opacity="0.28" />
        <ellipse cx="222" cy="410" rx="40" ry="24" fill="#f3c3a1" opacity="0.1" />
        <path d="M 196 440 Q 222 470 240 500" stroke="#5a3322" strokeWidth="18" opacity="0.18" fill="none" />
        <path d="M 404 440 Q 378 470 360 500" stroke="#5a3322" strokeWidth="14" opacity="0.12" fill="none" />
        {/* forehead highlight */}
        <ellipse cx="320" cy="225" rx="70" ry="30" fill="#f6d0b2" opacity="0.22" />
        {/* brow-ridge shadow */}
        <ellipse cx="242" cy="330" rx="50" ry="26" fill="#3a1d12" opacity="0.32" />
        <ellipse cx="358" cy="330" rx="50" ry="26" fill="#3a1d12" opacity="0.26" />
        {/* screen light spill */}
        <rect x="0" y="0" width="600" height="800" fill={screenLight} opacity={screenAmount} style={{mixBlendMode: 'screen'}} />
      </g>
      {/* eyes */}
      {EYES.map((e, i) => (
        <g key={i} transform={`translate(${e.x} ${e.y})`}>
          <path d={ALMOND} fill="#efe4dc" />
          <g clipPath={`url(#${id}-eye)`}>
            <path d="M -32 -16 L 32 -16 L 32 -4 Q 0 -10 -32 -4 Z" fill="#7a5a4c" opacity="0.35" />
            <circle cx={lookX} cy={lookY + 1} r="12" fill={`url(#${id}-iris)`} />
            <circle cx={lookX} cy={lookY + 1} r="5.2" fill="#070403" />
            <circle cx={lookX + 4} cy={lookY - 3} r="2.6" fill="#fff" opacity="0.9" />
            <path d={lid(blink)} fill="#b77d5c" />
          </g>
          <path d={lash(blink)} stroke="#1c100b" strokeWidth="3.4" fill="none" strokeLinecap="round" />
          <path d="M -28 -20 C -12 -30 14 -30 30 -19" stroke="#7a4632" strokeWidth="2" fill="none" opacity="0.6" />
          <path d="M -24 12 C -8 19 10 19 24 11" stroke="#8a5540" strokeWidth="2" fill="none" opacity="0.5" />
        </g>
      ))}
      {/* brows */}
      <path
        d={`M ${204} ${300 - browOuter} C 228 ${284 - browOuter} 252 ${282 - browInner} ${282 + browKnit} ${292 - browInner * 1.3} L ${280 + browKnit} ${300 - browInner * 1.3} C 252 ${292 - browInner} 228 ${294 - browOuter} 206 ${308 - browOuter} Z`}
        fill="#1f140e"
      />
      <path
        d={`M ${396} ${300 - browOuter} C 372 ${284 - browOuter} 348 ${282 - browInner} ${318 - browKnit} ${292 - browInner * 1.3} L ${320 - browKnit} ${300 - browInner * 1.3} C 348 ${292 - browInner} 372 ${294 - browOuter} 394 ${308 - browOuter} Z`}
        fill="#1f140e"
      />
      {browKnit > 2 ? <path d="M 290 300 L 292 322 M 310 300 L 308 322" stroke="#6b3b28" strokeWidth="2" opacity={Math.min(0.6, browKnit / 10)} /> : null}
      {/* nose */}
      <path d="M 288 348 C 284 392 276 428 270 452" stroke="#6b3b28" strokeWidth="7" opacity="0.32" fill="none" strokeLinecap="round" />
      <path d="M 310 352 C 312 392 316 420 318 440" stroke="#f3c7a7" strokeWidth="5" opacity="0.35" fill="none" strokeLinecap="round" />
      <path d="M 268 458 C 262 476 280 486 292 478 C 296 488 304 488 308 478 C 320 486 338 476 332 458 C 326 446 314 446 300 452 C 286 446 274 446 268 458 Z" fill="#b97a5a" />
      <ellipse cx="303" cy="458" rx="16" ry="9" fill="#e0a787" opacity="0.6" />
      <ellipse cx="286" cy="474" rx="7" ry="3.6" fill="#3a1c12" />
      <ellipse cx="314" cy="474" rx="7" ry="3.6" fill="#3a1c12" />
      {/* nasolabial folds */}
      <path d="M 264 470 C 248 492 244 514 250 534" stroke="#6b3b28" strokeWidth="3" opacity="0.35" fill="none" />
      <path d="M 336 470 C 352 492 356 514 350 534" stroke="#6b3b28" strokeWidth="3" opacity="0.28" fill="none" />
      {/* mouth */}
      <path d="M 300 500 L 300 516" stroke="#8a5540" strokeWidth="6" opacity="0.25" />
      <g transform={`translate(0 ${mouthOpen * 4})`}>
        {mouthOpen > 0.05 ? <ellipse cx="300" cy={530 + mouthOpen * 6} rx={34 + mouthOpen * 4} ry={2 + mouthOpen * 12} fill="#1a0707" /> : null}
      </g>
      <path d="M 256 528 C 274 516 290 518 300 522 C 310 518 326 516 344 528 C 320 532 280 532 256 528 Z" fill="#8f4c3d" />
      <path d={`M 260 ${530 + mouthOpen * 14} C 280 ${552 + mouthOpen * 16} 320 ${552 + mouthOpen * 16} 340 ${530 + mouthOpen * 14} C 320 ${538 + mouthOpen * 14} 280 ${538 + mouthOpen * 14} 260 ${530 + mouthOpen * 14} Z`} fill="#a85f4b" />
      <path d={`M 256 528 C 280 ${533 + mouthOpen * 6} 320 ${533 + mouthOpen * 6} 344 528`} stroke="#3d1610" strokeWidth="2.6" fill="none" />
      <ellipse cx="300" cy={545 + mouthOpen * 14} rx="16" ry="4" fill="#e7a990" opacity="0.4" />
      {/* hair */}
      <path
        d="M 166 312 C 156 220 196 130 300 118 C 404 112 448 196 434 312 C 430 262 414 226 392 212 C 352 192 252 190 214 210 C 190 226 172 262 166 312 Z"
        fill={`url(#${id}-hair)`}
      />
      <path d="M 214 210 C 240 170 300 150 360 160 M 230 200 C 260 176 320 168 380 182 M 250 196 C 290 176 350 176 400 200" stroke="#5a4030" strokeWidth="3" opacity="0.5" fill="none" />
      {/* sweat */}
      {sweat > 0 ? (
        <g opacity={sweat}>
          <path d="M 394 262 C 390 272 390 280 396 282 C 402 280 402 272 394 262 Z" fill="#dff6ff" opacity="0.8" />
          <path d="M 206 286 C 203 294 203 300 208 302 C 213 300 212 294 206 286 Z" fill="#dff6ff" opacity="0.6" />
        </g>
      ) : null}
      {/* rim light */}
      <path d={FACE_OUTLINE} fill="none" stroke={`url(#${id}-rim)`} strokeWidth="6" />
      <path d="M 434 300 C 445 360 450 400 438 420" stroke={rim} strokeWidth="3" opacity="0.6" fill="none" />
    </g>
  );
};

/* ------------------------------------------------------------------ */
/* Robot face (same geometry) */

const MESH: {p: Pt[]; e: [number, number][]} = (() => {
  // concentric contours sampled along the face outline -> wireframe mesh
  const outline: Pt[] = [];
  const N = 22;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2 - Math.PI / 2;
    const lower = Math.max(0, Math.sin(a));
    const rx = 128 * (1 - 0.28 * lower * lower);
    const ry = Math.sin(a) > 0 ? 222 : 160;
    outline.push({x: 300 + Math.cos(a) * rx, y: 375 + Math.sin(a) * ry});
  }
  const rings = [1, 0.74, 0.5, 0.26];
  const p: Pt[] = [];
  rings.forEach((k) => outline.forEach((o) => p.push({x: 300 + (o.x - 300) * k, y: 375 + (o.y - 375) * k})));
  p.push({x: 300, y: 375});
  const e: [number, number][] = [];
  rings.forEach((_, r) => {
    for (let i = 0; i < N; i++) {
      const a = r * N + i;
      const b = r * N + ((i + 1) % N);
      e.push([a, b]);
      if (r < rings.length - 1) {
        e.push([a, (r + 1) * N + i]);
        e.push([a, (r + 1) * N + ((i + 1) % N)]);
      } else {
        e.push([a, p.length - 1]);
      }
    }
  });
  return {p, e};
})();

export const RobotFace: React.FC<{id: string; eyeColor?: string; glow?: number; mesh?: number; t?: number}> = ({id, eyeColor = '#3fe3ff', glow = 1, mesh = 0.35, t = 0}) => (
  <g>
    <defs>
      <linearGradient id={`${id}-metal`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#e9eef4" />
        <stop offset="0.45" stopColor="#9aa6b4" />
        <stop offset="1" stopColor="#2a323d" />
      </linearGradient>
      <linearGradient id={`${id}-dark`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#273140" />
        <stop offset="1" stopColor="#0a0e14" />
      </linearGradient>
      <radialGradient id={`${id}-eyeglow`}>
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="0.3" stopColor={eyeColor} />
        <stop offset="1" stopColor={eyeColor} stopOpacity="0" />
      </radialGradient>
      <clipPath id={`${id}-clip`}>
        <path d={FACE_OUTLINE} />
      </clipPath>
    </defs>
    {/* collar + neck cables */}
    <path d="M 10 800 C 40 700 140 655 222 636 L 378 636 C 460 655 560 700 590 800 Z" fill={`url(#${id}-dark)`} />
    <path d="M 150 700 C 220 660 380 660 450 700" stroke="#3c4858" strokeWidth="6" fill="none" />
    {[250, 280, 320, 350].map((x, i) => (
      <rect key={i} x={x - 9} y={520} width={18} height={140} rx={9} fill={i % 2 ? '#1b222c' : '#56616f'} />
    ))}
    {[262, 338].map((x, i) => (
      <rect key={i} x={x - 4} y={530} width={8} height={120} fill={eyeColor} opacity={0.35 * glow} />
    ))}
    {/* audio receptors */}
    {[170, 430].map((x, i) => (
      <g key={i}>
        <circle cx={x} cy={368} r={32} fill="#1a212b" stroke="#7d8896" strokeWidth={4} />
        <circle cx={x} cy={368} r={18} fill="none" stroke={eyeColor} strokeWidth={3} opacity={0.7 * glow} />
      </g>
    ))}
    {/* head shell */}
    <path d={FACE_OUTLINE} fill={`url(#${id}-metal)`} />
    <g clipPath={`url(#${id}-clip)`}>
      <rect x="150" y="140" width="150" height="480" fill="#0b1018" opacity="0.38" />
      <path d="M 186 258 Q 300 226 414 258" stroke="#3b4552" strokeWidth="3" fill="none" />
      <path d="M 300 150 L 300 300 M 300 480 L 300 610" stroke="#3b4552" strokeWidth="3" />
      <path d="M 186 400 Q 240 430 262 500 L 246 570 M 414 400 Q 360 430 338 500 L 354 570" stroke="#3b4552" strokeWidth="3" fill="none" />
      <path d="M 200 220 L 240 200 L 300 196" stroke={eyeColor} strokeWidth="2" opacity={0.5 * glow} fill="none" />
      <path d="M 400 440 L 372 470 L 372 520 L 352 540" stroke={eyeColor} strokeWidth="2" opacity={0.5 * glow} fill="none" />
      <path d="M 200 440 L 228 470 L 228 512" stroke={eyeColor} strokeWidth="2" opacity={0.45 * glow} fill="none" />
    </g>
    {/* visor */}
    <path d="M 190 316 Q 300 296 410 316 L 405 372 Q 300 388 195 372 Z" fill="#04060a" stroke="#56616f" strokeWidth="3" />
    {EYES.map((e, i) => (
      <g key={i}>
        <circle cx={e.x} cy={e.y} r={58} fill={`url(#${id}-eyeglow)`} opacity={0.55 * glow} />
        <circle cx={e.x} cy={e.y} r={21} fill="none" stroke={eyeColor} strokeWidth={4} opacity={glow} />
        <circle cx={e.x} cy={e.y} r={9} fill="#ffffff" opacity={glow} />
        <circle cx={e.x} cy={e.y} r={30} fill="none" stroke={eyeColor} strokeWidth={1.5} strokeDasharray="6 8" opacity={0.7 * glow} transform={`rotate(${t * 90 * (i ? -1 : 1)} ${e.x} ${e.y})`} />
      </g>
    ))}
    {/* nose vent */}
    <path d="M 284 412 L 316 412 L 324 472 L 276 472 Z" fill="#1d242e" stroke="#7d8896" strokeWidth="2" />
    {[428, 442, 456].map((y) => (
      <line key={y} x1={284} y1={y} x2={316} y2={y} stroke="#4c5765" strokeWidth={3} />
    ))}
    {/* mouth grille */}
    <rect x="248" y="516" width="104" height="34" rx="8" fill="#0c1016" stroke="#7d8896" strokeWidth="2" />
    {[262, 280, 300, 320, 338].map((x) => (
      <rect key={x} x={x - 3} y={522} width={6} height={22} rx={3} fill={eyeColor} opacity={0.45 * glow} />
    ))}
    {/* jaw bolts */}
    {[
      [194, 470],
      [406, 470],
      [214, 240],
      [386, 240],
    ].map(([x, y], i) => (
      <circle key={i} cx={x} cy={y} r={6} fill="#2a323d" stroke="#b8c2ce" strokeWidth={2} />
    ))}
    {/* digital wireframe */}
    <g opacity={mesh} stroke={eyeColor} strokeWidth={1.2}>
      {MESH.e.map(([a, b], i) => (
        <line key={i} x1={MESH.p[a].x} y1={MESH.p[a].y} x2={MESH.p[b].x} y2={MESH.p[b].y} />
      ))}
    </g>
    <path d={FACE_OUTLINE} fill="none" stroke={eyeColor} strokeWidth={3} opacity={0.6 * glow} />
  </g>
);

/** Human -> Machine transformation driven by a scanning line (progress 0..1). */
export const FaceMorph: React.FC<{id: string; progress: number; t: number; expr?: FaceExpr; eyeColor?: string}> = ({id, progress, t, expr, eyeColor = '#3fe3ff'}) => {
  const scanY = 90 + progress * 640;
  return (
    <g>
      <defs>
        <clipPath id={`${id}-above`}>
          <rect x="-50" y="-50" width="700" height={Math.max(0, scanY + 50)} />
        </clipPath>
        <clipPath id={`${id}-below`}>
          <rect x="-50" y={scanY} width="700" height="900" />
        </clipPath>
        <linearGradient id={`${id}-scan`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={eyeColor} stopOpacity="0" />
          <stop offset="0.85" stopColor={eyeColor} stopOpacity="0.45" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="1" />
        </linearGradient>
      </defs>
      <g clipPath={`url(#${id}-below)`}>
        <HumanFace id={`${id}-h`} {...expr} />
      </g>
      <g clipPath={`url(#${id}-above)`}>
        <RobotFace id={`${id}-r`} t={t} eyeColor={eyeColor} mesh={0.45} />
      </g>
      {progress > 0 && progress < 1 ? (
        <g>
          <rect x="60" y={scanY - 90} width="480" height="90" fill={`url(#${id}-scan)`} />
          <rect x="40" y={scanY - 2} width="520" height="4" fill="#ffffff" />
          {new Array(16).fill(0).map((_, i) => (
            <rect key={i} x={120 + ((i * 97 + Math.floor(t * 40) * 31) % 360)} y={scanY + 4 + ((i * 13) % 18)} width={6 + (i % 3) * 6} height={4} fill={eyeColor} opacity={0.8} />
          ))}
        </g>
      ) : null}
    </g>
  );
};

export const facePathPoints = smoothPath;
