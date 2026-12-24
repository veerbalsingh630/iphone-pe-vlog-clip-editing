import {useEffect, useState} from 'react';
import {useDelayRender} from 'remotion';
import * as THREE from 'three';

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
};
export const easeInOut = (t: number) => {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
export const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
export const easeIn = (t: number) => Math.pow(clamp01(t), 3);
/** progress of f between a and b, clamped */
export const prog = (f: number, a: number, b: number) => clamp01((f - a) / (b - a));
/** damped spring step response (overshoots a little), t in frames since start */
export const springStep = (t: number, freq = 0.22, damp = 0.42) => {
  if (t <= 0) return 0;
  return 1 - Math.exp(-damp * freq * t * 2.2) * Math.cos(freq * t * 1.35);
};

/** deterministic PRNG */
export const rng = (seed: number) => {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/** smooth value noise in 1D, deterministic */
export const noise1 = (x: number, seed = 0) => {
  const h = (n: number) => {
    const s = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  return lerp(h(i), h(i + 1), u) * 2 - 1;
};

/**
 * Unit vector for a latitude/longitude (degrees) on a THREE.SphereGeometry that
 * carries an equirectangular map (lon -180 at u = 0).
 */
export const latLon = (lat: number, lon: number, r = 1) => {
  const phi = (lat * Math.PI) / 180;
  const a = ((lon + 180) / 360) * Math.PI * 2;
  return new THREE.Vector3(-Math.cos(a) * Math.cos(phi) * r, Math.sin(phi) * r, Math.sin(a) * Math.cos(phi) * r);
};

/** Load textures once, holding the render until they are decoded. */
export const useTextures = (urls: string[], colorSpaces?: (THREE.ColorSpace | null)[]) => {
  const {delayRender, continueRender, cancelRender} = useDelayRender();
  const [handle] = useState(() => delayRender(`Loading textures ${urls.join(', ')}`));
  const [textures, setTextures] = useState<THREE.Texture[] | null>(null);
  useEffect(() => {
    const loader = new THREE.TextureLoader();
    Promise.all(urls.map((u) => loader.loadAsync(u)))
      .then((ts) => {
        ts.forEach((t, i) => {
          const cs = colorSpaces?.[i];
          t.colorSpace = cs === undefined ? THREE.SRGBColorSpace : cs ?? THREE.NoColorSpace;
          t.anisotropy = 8;
        });
        setTextures(ts);
        continueRender(handle);
      })
      .catch((e) => cancelRender(e));
    // urls are static per call site
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return textures;
};

/** A land mask sampled from the ocean-specular map: 1 = land. */
export type LandMask = {w: number; h: number; data: Uint8ClampedArray; isLand: (lat: number, lon: number) => boolean};

export const useLandMask = (url: string, w = 720, h = 360) => {
  const {delayRender, continueRender, cancelRender} = useDelayRender();
  const [handle] = useState(() => delayRender('Loading land mask'));
  const [mask, setMask] = useState<LandMask | null>(null);
  useEffect(() => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const ctx = c.getContext('2d', {willReadFrequently: true});
      if (!ctx) {
        cancelRender(new Error('no 2d context'));
        return;
      }
      ctx.drawImage(img, 0, 0, w, h);
      const px = ctx.getImageData(0, 0, w, h).data;
      const data = new Uint8ClampedArray(w * h);
      for (let i = 0; i < w * h; i++) data[i] = px[i * 4] < 90 ? 1 : 0; // dark = land on the specular map
      const isLand = (lat: number, lon: number) => {
        const x = Math.floor(((lon + 180) / 360) * w) % w;
        const y = Math.min(h - 1, Math.max(0, Math.floor(((90 - lat) / 180) * h)));
        return data[y * w + x] === 1;
      };
      setMask({w, h, data, isLand});
      continueRender(handle);
    };
    img.onerror = () => cancelRender(new Error(`could not load ${url}`));
    img.src = url;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return mask;
};

/** Soft round sprite texture (white, radial falloff) for glows and flares. */
export const makeGlowTexture = (size = 128, hardness = 0.0) => {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(Math.min(0.9, 0.12 + hardness), 'rgba(255,255,255,0.55)');
  g.addColorStop(0.45, 'rgba(255,255,255,0.12)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};
