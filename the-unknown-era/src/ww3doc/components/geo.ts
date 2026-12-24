/** World data loader (Natural Earth via world-atlas, built by scripts/build-geo.mjs). */
import type {FeatureCollection, Geometry, MultiLineString} from 'geojson';
import {useEffect, useState} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';

export type World = {
  land: FeatureCollection<Geometry>;
  land110: FeatureCollection<Geometry>;
  borders: MultiLineString;
  borders110: MultiLineString;
  countries: FeatureCollection<Geometry, {name: string}>;
  rivers: FeatureCollection<Geometry, {name: string; rank: number}>;
  lakes: FeatureCollection<Geometry>;
};

let cache: World | null = null;
let pending: Promise<World> | null = null;

export const loadWorld = () => {
  if (cache) return Promise.resolve(cache);
  if (!pending)
    pending = fetch(staticFile('ww3doc/geo/world.json'))
      .then((r) => r.json())
      .then((w: World) => {
        cache = w;
        return w;
      });
  return pending;
};

export const useWorld = () => {
  const [world, setWorld] = useState<World | null>(cache);
  const [handle] = useState(() => (cache ? null : delayRender('world geo')));
  useEffect(() => {
    if (cache) return;
    loadWorld().then((w) => {
      setWorld(w);
      if (handle !== null) continueRender(handle);
    });
  }, [handle]);
  return world;
};

/** mountain ranges as lon/lat polylines (drawn as illustrated peaks) */
export const RANGES: [number, number][][] = [
  [[73, 35.5], [78, 33], [82, 30.5], [86, 28], [90, 27.8], [94, 28.5]], // Himalaya
  [[-78, 0], [-76, -8], [-72, -15], [-69, -20], [-69, -28], [-70, -35], [-71, -42]], // Andes
  [[-120, 55], [-116, 50], [-112, 45], [-108, 41], [-106, 37]], // Rockies
  [[6.5, 45.5], [9, 46.3], [12, 47], [14, 47]], // Alps
  [[59, 65], [59.5, 60], [58.5, 55]], // Urals
  [[40, 43.5], [44, 42.5], [47, 41.8]], // Caucasus
  [[-8, 31], [-4, 32.5], [1, 34]], // Atlas
  [[-84, 35], [-80, 37.5], [-77, 40], [-73, 43]], // Appalachians
  [[46, 34], [49, 31.5], [53, 29]], // Zagros
  [[72, 41], [77, 42], [82, 43], [86, 43]], // Tian Shan
  [[146, -37], [149, -32], [151, -27], [146, -20]], // Great Dividing
  [[37, 10], [39, 8], [38, 5]], // Ethiopian highlands
];

/** big cities (lon, lat) for night lights and data nodes */
export const CITIES: [number, number][] = [
  [-74, 40.7], [-87.6, 41.9], [-118.2, 34], [-122.4, 37.8], [-95.4, 29.8], [-77, 38.9], [-80.2, 25.8], [-79.4, 43.7], [-99.1, 19.4],
  [-46.6, -23.5], [-58.4, -34.6], [-43.2, -22.9], [-77, -12], [-74.1, 4.7], [-0.1, 51.5], [2.35, 48.9], [13.4, 52.5], [12.5, 41.9],
  [-3.7, 40.4], [37.6, 55.75], [30.3, 59.9], [28.9, 41], [31.2, 30], [3.4, 6.5], [36.8, -1.3], [28, -26.2], [18.4, -33.9],
  [46.7, 24.7], [55.3, 25.2], [51.4, 35.7], [72.9, 19.1], [77.2, 28.6], [88.4, 22.6], [80.3, 13.1], [90.4, 23.8], [100.5, 13.8],
  [106.8, -6.2], [103.8, 1.35], [121, 14.6], [114.2, 22.3], [121.5, 31.2], [116.4, 39.9], [126.98, 37.57], [139.7, 35.7],
  [135.5, 34.7], [151.2, -33.9], [144.96, -37.8], [174.8, -36.8], [-157.9, 21.3], [-149.9, 61.2], [104.1, 30.7], [113.3, 23.1],
];
