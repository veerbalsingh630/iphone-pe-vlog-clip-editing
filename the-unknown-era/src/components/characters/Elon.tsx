import React from 'react';

/**
 * Illustrated documentary portrait of Elon Musk (editorial style, not a
 * photo): long face with strong angular jaw, short dark-brown hair swept up
 * and back, thick straight brows, deep-set light eyes, straight nose,
 * thin upper lip; black tee under a charcoal blazer.
 * Split lighting: warm key from the right, cyan neural-network rim from the
 * left. Local box 600 x 820, face centre x = 300.
 */
export const ELON_FACE =
  'M 300 138 C 386 138 442 200 442 300 C 442 362 439 420 430 470 C 421 516 409 550 381 582 C 356 608 330 620 300 622 C 270 620 244 608 219 582 C 191 550 179 516 170 470 C 161 420 158 362 158 300 C 158 200 214 138 300 138 Z';

const EYE = 'M -31 0 C -19 -13 17 -14 31 -2 C 17 9 -17 10 -31 0 Z';

export const ElonPortrait: React.FC<{
  id: string;
  blink?: number;
  lookX?: number;
  lookY?: number;
  turn?: number; // -1..1, small head turn
  rim?: string;
  rimAmount?: number;
  keyAmount?: number;
  smile?: number;
}> = ({id, blink = 0, lookX = 0, lookY = 0, turn = 0, rim = '#3fe3ff', rimAmount = 1, keyAmount = 1, smile = 0.25}) => {
  const fx = turn * 10;
  const lid = (b: number) => `M -35 -2 C -20 ${-19 + b * 30} 20 ${-20 + b * 30} 35 -3 L 35 -30 L -35 -30 Z`;
  return (
    <g>
      <defs>
        <radialGradient id={`${id}-skin`} cx="0.6" cy="0.42" r="0.7">
          <stop offset="0" stopColor="#efc4a6" />
          <stop offset="0.48" stopColor="#d39f80" />
          <stop offset="1" stopColor="#7e5140" />
        </radialGradient>
        <linearGradient id={`${id}-side`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#0d0a10" stopOpacity="0.8" />
          <stop offset="0.38" stopColor="#0d0a10" stopOpacity="0.05" />
          <stop offset="1" stopColor="#0d0a10" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}-rim`} x1="1" y1="0" x2="0" y2="0">
          <stop offset="0.6" stopColor={rim} stopOpacity="0" />
          <stop offset="1" stopColor={rim} stopOpacity="1" />
        </linearGradient>
        <linearGradient id={`${id}-key`} x1="1" y1="0" x2="0" y2="0">
          <stop offset="0" stopColor="#ffb878" stopOpacity="0.45" />
          <stop offset="0.45" stopColor="#ffb878" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}-hair`} x1="0" y1="0" x2="0.2" y2="1">
          <stop offset="0" stopColor="#4a372a" />
          <stop offset="0.6" stopColor="#2a1e16" />
          <stop offset="1" stopColor="#140e0a" />
        </linearGradient>
        <linearGradient id={`${id}-blazer`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#262c35" />
          <stop offset="1" stopColor="#0b0e12" />
        </linearGradient>
        <radialGradient id={`${id}-iris`}>
          <stop offset="0" stopColor="#141a1b" />
          <stop offset="0.38" stopColor="#4d6a6c" />
          <stop offset="0.8" stopColor="#7f9b9b" />
          <stop offset="1" stopColor="#2c3a3b" />
        </radialGradient>
        <clipPath id={`${id}-clip`}>
          <path d={ELON_FACE} />
        </clipPath>
        <clipPath id={`${id}-eye`}>
          <path d={EYE} />
        </clipPath>
      </defs>

      {/* blazer, tee, shoulders */}
      <path d="M -40 820 C -10 742 110 704 214 690 L 300 720 L 386 690 C 490 704 610 742 640 820 Z" fill={`url(#${id}-blazer)`} />
      <path d="M 214 690 C 236 720 268 736 300 738 C 332 736 364 720 386 690 L 372 686 C 352 712 326 722 300 722 C 274 722 248 712 228 686 Z" fill="#050608" />
      <path d="M 214 690 L 150 820 L 196 820 L 248 724 Z" fill="#1a1f27" stroke="#3a4250" strokeWidth="2" />
      <path d="M 386 690 L 450 820 L 404 820 L 352 724 Z" fill="#1d232c" stroke="#4a5262" strokeWidth="2" />
      <path d="M 248 724 C 270 744 330 744 352 724 L 352 820 L 248 820 Z" fill="#07080a" />
      {/* neck */}
      <path d="M 222 532 C 222 600 216 646 208 688 Q 300 742 392 688 C 384 646 378 600 378 532 Z" fill="#b98466" />
      <path d="M 222 548 C 262 612 338 612 378 548 L 380 620 Q 300 660 220 620 Z" fill="#3a2118" opacity="0.6" />
      <path d="M 330 610 C 334 640 338 664 344 690" stroke="#8a5a45" strokeWidth="5" opacity="0.4" fill="none" />
      {/* ears */}
      <ellipse cx="152" cy="370" rx="19" ry="43" fill="#a8735a" />
      <ellipse cx="448" cy="370" rx="19" ry="43" fill="#d7a487" />
      <path d="M 150 344 Q 141 370 152 398" stroke="#6b4030" strokeWidth="4" fill="none" />
      <path d="M 450 344 Q 459 370 448 398" stroke="#8a5a45" strokeWidth="4" fill="none" />

      {/* head */}
      <path d={ELON_FACE} fill={`url(#${id}-skin)`} />
      <g clipPath={`url(#${id}-clip)`}>
        <path d={ELON_FACE} fill={`url(#${id}-side)`} />
        <rect x="0" y="0" width="600" height="800" fill={`url(#${id}-key)`} opacity={keyAmount} style={{mixBlendMode: 'screen'}} />
        {/* stubble shadow (jaw, chin, upper lip) */}
        <path d="M 172 468 C 190 540 236 600 300 624 C 364 600 410 540 428 468 C 408 516 380 536 350 540 C 330 580 270 580 250 540 C 220 536 192 516 172 468 Z" fill="#3a2a24" opacity="0.26" />
        <path d="M 262 500 C 280 512 320 512 338 500 L 344 532 C 320 526 280 526 256 532 Z" fill="#3a2a24" opacity="0.18" />
        {/* deep-set sockets */}
        <ellipse cx={240 + fx} cy="328" rx="54" ry="31" fill="#2a140d" opacity="0.42" />
        <ellipse cx={360 + fx} cy="328" rx="54" ry="31" fill="#2a140d" opacity="0.34" />
        {/* cheekbones & hollows */}
        <ellipse cx="384" cy="408" rx="46" ry="24" fill="#f7cfb1" opacity="0.3" />
        <path d="M 190 446 Q 214 484 236 512" stroke="#5a3322" strokeWidth="20" opacity="0.16" fill="none" />
        <path d="M 410 446 Q 386 484 364 512" stroke="#5a3322" strokeWidth="16" opacity="0.12" fill="none" />
        {/* broad forehead highlight */}
        <ellipse cx="322" cy="238" rx="84" ry="30" fill="#fde0c8" opacity="0.25" />
        {/* chin highlight */}
        <ellipse cx="306" cy="596" rx="32" ry="14" fill="#f4c9ab" opacity="0.3" />
      </g>

      <g transform={`translate(${fx} 0)`}>
        {/* eyes */}
        {[240, 360].map((x, i) => (
          <g key={i} transform={`translate(${x} 336)`}>
            <path d={EYE} fill="#ece2da" />
            <g clipPath={`url(#${id}-eye)`}>
              <path d="M -32 -16 L 32 -16 L 32 -3 Q 0 -9 -32 -3 Z" fill="#6d4a3c" opacity="0.45" />
              <circle cx={lookX} cy={lookY + 1} r="10.8" fill={`url(#${id}-iris)`} />
              <circle cx={lookX} cy={lookY + 1} r="4.6" fill="#060404" />
              <circle cx={lookX + 3.5} cy={lookY - 2.5} r="2.3" fill="#fff" opacity="0.9" />
              <path d={lid(blink)} fill="#c08a6c" />
            </g>
            <path d={`M -32 0 C -19 ${-15 + blink * 28} 18 ${-16 + blink * 28} 32 -2`} stroke="#1b100b" strokeWidth="3.6" fill="none" strokeLinecap="round" />
            <path d="M -30 -15 C -14 -22 14 -22 31 -13" stroke="#6a3f2e" strokeWidth="2.4" fill="none" opacity="0.7" />
            <path d="M -24 11 C -8 21 12 21 26 9" stroke="#7a4a38" strokeWidth="2.4" fill="none" opacity="0.55" />
            <path d="M -20 19 C -6 26 10 26 22 18" stroke="#7a4a38" strokeWidth="1.6" fill="none" opacity="0.35" />
          </g>
        ))}
        {/* thick, straight brows */}
        <path d="M 194 300 C 218 284 254 280 284 288 L 283 300 C 254 293 222 296 196 310 Z" fill="#20150f" />
        <path d="M 406 300 C 382 284 346 280 316 288 L 317 300 C 346 293 378 296 404 310 Z" fill="#20150f" />
        <path d="M 200 298 C 226 288 250 286 276 290" stroke="#3a2a20" strokeWidth="2" opacity="0.6" fill="none" />
        {/* nose: straight, broad rounded tip */}
        <path d="M 287 342 C 283 392 276 432 268 456" stroke="#6b3b28" strokeWidth="8" opacity="0.32" fill="none" strokeLinecap="round" />
        <path d="M 311 346 C 313 396 317 426 320 446" stroke="#fde0c8" strokeWidth="5" opacity="0.45" fill="none" strokeLinecap="round" />
        <path d="M 264 464 C 256 486 278 498 292 487 C 296 497 304 497 308 487 C 322 498 344 486 336 464 C 330 446 314 444 300 450 C 286 444 270 446 264 464 Z" fill="#c38b6d" />
        <ellipse cx="304" cy="462" rx="18" ry="10" fill="#f0bea0" opacity="0.6" />
        <ellipse cx="284" cy="480" rx="7.5" ry="3.8" fill="#3a1c12" />
        <ellipse cx="316" cy="480" rx="7.5" ry="3.8" fill="#3a1c12" />
        {/* nasolabial folds */}
        <path d="M 262 480 C 244 504 238 528 242 552" stroke="#6b3b28" strokeWidth="3.2" opacity="0.4" fill="none" />
        <path d="M 338 480 C 356 504 362 528 358 552" stroke="#6b3b28" strokeWidth="3.2" opacity="0.32" fill="none" />
        {/* mouth: wide, thin upper lip, slight closed smile */}
        <path d={`M 240 ${541 - smile * 4} C 262 528 288 528 300 533 C 312 528 340 527 362 ${536 - smile * 6} C 336 541 268 543 240 ${541 - smile * 4} Z`} fill="#9b5848" />
        <path d={`M 244 542 C 270 566 334 566 358 ${539 - smile * 4} C 334 548 270 550 244 542 Z`} fill="#b36c58" />
        <path d={`M 240 ${541 - smile * 4} C 270 546 330 546 362 ${536 - smile * 6}`} stroke="#3d1610" strokeWidth="2.6" fill="none" />
        <path d={`M 236 ${536 - smile * 4} Q 240 ${544 - smile * 2} 246 546 M 366 ${531 - smile * 6} Q 362 ${541 - smile * 4} 356 544`} stroke="#6b3b28" strokeWidth="2" opacity="0.5" fill="none" />
        <path d="M 276 576 Q 300 584 324 576" stroke="#6b3b28" strokeWidth="2.4" opacity="0.35" fill="none" />
      </g>

      {/* hair: dark brown, short sides, volume on top swept up & back */}
      <path
        d="M 158 314 C 152 262 156 222 168 202 C 178 150 226 98 304 90 C 380 86 430 118 442 176 C 448 212 446 262 442 314 C 438 270 432 244 422 228 C 398 214 374 208 350 206 C 320 200 280 200 250 205 C 222 209 198 216 180 230 C 170 250 162 280 158 314 Z"
        fill={`url(#${id}-hair)`}
      />
      <path d="M 200 216 C 214 168 254 130 304 118 M 236 206 C 252 160 290 128 344 120 M 272 202 C 290 156 330 130 382 134 M 316 202 C 336 162 372 146 414 160 M 356 206 C 374 178 400 168 428 186" stroke="#6b5240" strokeWidth="3" opacity="0.55" fill="none" strokeLinecap="round" />
      <path d="M 158 314 C 160 334 164 352 168 366 L 176 360 C 172 344 170 326 170 300 Z" fill="#2a1e16" opacity="0.8" />
      <path d="M 442 314 C 440 334 436 352 432 366 L 424 360 C 428 344 430 326 430 300 Z" fill="#2a1e16" opacity="0.8" />

      {/* rim light (neural cyan, left) */}
      <g opacity={rimAmount}>
        <path d={ELON_FACE} fill="none" stroke={`url(#${id}-rim)`} strokeWidth="7" />
        <path d="M 158 314 C 152 262 156 222 168 202 C 178 150 226 98 304 90" fill="none" stroke={rim} strokeWidth="4" opacity="0.7" />
        <path d="M 133 360 Q 128 392 140 410" stroke={rim} strokeWidth="3" fill="none" opacity="0.7" />
        <path d="M -40 820 C -10 742 110 704 214 690" stroke={rim} strokeWidth="4" fill="none" opacity="0.6" />
      </g>
    </g>
  );
};

/**
 * Elon Musk seen from behind, standing (Scene 5): recognizable hair volume,
 * broad shoulders in a blazer. Feet at y = 1500, centre x = 300.
 */
export const ElonSilhouette: React.FC<{id: string; rim?: string; glow?: number; sway?: number}> = ({id, rim = '#3fe3ff', glow = 1, sway = 0}) => {
  const body =
    'M 120 336 C 132 292 192 264 266 258 L 334 258 C 408 264 468 292 480 336 L 494 520 L 482 760 L 452 770 L 446 700 L 448 1100 L 456 1462 L 366 1462 L 322 1100 L 302 790 L 298 790 L 278 1100 L 234 1462 L 144 1462 L 152 1100 L 154 700 L 148 770 L 118 760 L 106 520 Z';
  const head =
    'M 246 174 C 240 112 268 70 300 68 C 332 70 360 112 354 174 C 352 208 336 236 300 240 C 264 236 248 208 246 174 Z';
  const hair = 'M 242 156 C 232 94 268 50 306 50 C 348 52 368 96 358 156 C 346 124 330 108 300 106 C 272 108 254 126 242 156 Z';
  return (
    <g transform={`rotate(${sway} 300 1462)`}>
      <defs>
        <filter id={`${id}-glow`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
      </defs>
      <g filter={`url(#${id}-glow)`} opacity={0.75 * glow}>
        <path d={body} fill="none" stroke={rim} strokeWidth="16" />
        <path d={head} fill="none" stroke={rim} strokeWidth="14" />
        <path d={hair} fill="none" stroke={rim} strokeWidth="14" />
      </g>
      <path d="M 270 224 L 266 272 L 334 272 L 330 224 Z" fill="#030406" />
      <path d={body} fill="#030406" />
      <path d={head} fill="#030406" />
      <path d={hair} fill="#05070a" />
      <ellipse cx="244" cy="172" rx="9" ry="20" fill="#030406" />
      <ellipse cx="356" cy="172" rx="9" ry="20" fill="#030406" />
      <path d="M 300 300 L 300 700" stroke="#0d1218" strokeWidth="3" />
      <path d="M 300 640 L 300 700" stroke="#151c25" strokeWidth="4" />
      <g opacity={glow}>
        <path d={body} fill="none" stroke={rim} strokeWidth="3.5" />
        <path d={head} fill="none" stroke={rim} strokeWidth="3" />
        <path d={hair} fill="none" stroke={rim} strokeWidth="3" />
      </g>
    </g>
  );
};
