// Builds public/ww3doc/geo/world.json from world-atlas (Natural Earth via topojson) + Natural Earth rivers.
import fs from 'node:fs';
import path from 'node:path';
import {feature, mesh} from 'topojson-client';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const wa = (f) => JSON.parse(fs.readFileSync(path.join(root, 'node_modules/world-atlas', f), 'utf8'));
const geo = (f) => JSON.parse(fs.readFileSync(path.join(root, 'public/ww3doc/geo', f), 'utf8'));
const round = (g) => JSON.parse(JSON.stringify(g, (k, v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v)));

const land50 = wa('land-50m.json');
const land110 = wa('land-110m.json');
const c50 = wa('countries-50m.json');
const c110 = wa('countries-110m.json');
const rivers = geo('ne_50m_rivers_lake_centerlines.geojson');
const lakes = geo('ne_110m_lakes.geojson');

const out = {
  land: round(feature(land50, land50.objects.land)),
  land110: round(feature(land110, land110.objects.land)),
  borders: round(mesh(c50, c50.objects.countries, (a, b) => a !== b)),
  borders110: round(mesh(c110, c110.objects.countries, (a, b) => a !== b)),
  countries: round(feature(c110, c110.objects.countries)),
  rivers: round({
    type: 'FeatureCollection',
    features: rivers.features
      .filter((f) => (f.properties.scalerank ?? 9) <= 5 && f.properties.featurecla !== 'Lake Centerline')
      .map((f) => ({type: 'Feature', properties: {name: f.properties.name, rank: f.properties.scalerank}, geometry: f.geometry})),
  }),
  lakes: round({type: 'FeatureCollection', features: lakes.features.map((f) => ({type: 'Feature', properties: {}, geometry: f.geometry}))}),
};
fs.writeFileSync(path.join(root, 'public/ww3doc/geo/world.json'), JSON.stringify(out));
console.log('world.json', (fs.statSync(path.join(root, 'public/ww3doc/geo/world.json')).size / 1e6).toFixed(2), 'MB; rivers', out.rivers.features.length, 'countries', out.countries.features.length);
