// Lot CLE4d (09/12/2026) : contour de la France métropolitaine pour la carte des
// timbres, tiré de Natural Earth 1:50m (paquet world-atlas, domaine public).
// Usage, dans un dossier à part : npm i world-atlas@2 topojson-client@3, puis
// WORLD_ATLAS_DIR=<ce dossier>/node_modules node scripts/illustrations-cles/carte-france.mjs
// Écrit src/data/franceOutline.ts. La projection est reprise par franceMapPoint
// (src/lib/franceMap.ts) : équirectangulaire, cosinus de 46,5° sur la longitude.
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const dir = process.env.WORLD_ATLAS_DIR;
if (!dir) throw new Error('WORLD_ATLAS_DIR manquant');
const require = createRequire(`${dir}/`);
const { feature } = require('topojson-client');
const world = JSON.parse(readFileSync(`${dir}/world-atlas/countries-50m.json`, 'utf8'));
const fr = feature(world, world.objects.countries).features.find((f) => f.id === '250');

const B = { west: -5.3, east: 9.7, north: 51.2, south: 41.25 };
const K = Math.cos((46.5 * Math.PI) / 180);
const W = 1000;
const S = W / ((B.east - B.west) * K);
const H = Math.round((B.north - B.south) * S);
const proj = ([lon, lat]) => [(lon - B.west) * K * S, (B.north - lat) * S];

const rings = [];
for (const poly of fr.geometry.coordinates) {
  const outer = poly[0];
  const lon = outer.reduce((a, p) => a + p[0], 0) / outer.length;
  const lat = outer.reduce((a, p) => a + p[1], 0) / outer.length;
  if (lon < B.west || lon > B.east || lat < B.south || lat > B.north) continue;
  const pts = [];
  for (const p of outer.map(proj)) {
    const last = pts[pts.length - 1];
    if (!last || Math.hypot(p[0] - last[0], p[1] - last[1]) >= 2.5) pts.push(p);
  }
  if (pts.length >= 4) rings.push(pts);
}
const d = rings.map((r) => 'M' + r.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('L') + 'Z').join('');
const out = `// Généré par scripts/illustrations-cles/carte-france.mjs (Natural Earth 1:50m, domaine public).
// France métropolitaine et Corse, projection de src/lib/franceMap.ts.
export const FRANCE_VIEWBOX = { width: ${W}, height: ${H} } as const;
export const FRANCE_BOUNDS = ${JSON.stringify(B)} as const;
export const FRANCE_PATH =
  ${JSON.stringify(d)};
`;
writeFileSync(new URL('../../src/data/franceOutline.ts', import.meta.url), out);
console.log(`contour : ${rings.length} tracés, ${d.length} signes, ${W} x ${H}`);
