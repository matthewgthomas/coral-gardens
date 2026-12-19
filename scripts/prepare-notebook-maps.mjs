// One-off cartography, independent of the site build. See src/assets/credits.md for sources.
// node scripts/prepare-notebook-maps.mjs geoBoundaries-PNG-ADM1.geojson ne_110m_land.geojson ne_50m_land.geojson
import { readFileSync, writeFileSync } from 'node:fs';
import { geoEqualEarth, geoGraticule, geoMercator, geoPath, geoTransform, polygonContains } from 'd3';

const [provinces, world, region] = process.argv.slice(2).map(file => JSON.parse(readFileSync(file, 'utf8')));
const save = (name, data) => writeFileSync(new URL('../src/assets/maps/' + name, import.meta.url), data);

// Local equirectangular projection, true scale at 8.6° S. The 10 km bar is 80.4 units.
const local = geoTransform({
  point(lon, lat) {
    this.stream.point(360 + (lon - 151.064) * 894 * Math.cos(8.6 * Math.PI / 180), 305 - (lat + 8.6) * 894);
  },
});
const islands = provinces.features.find(f => f.properties.shapeISO === 'PG-MBA').geometry.coordinates;
const samples = {
  kiriwina: [151.06, -8.46], kaileuna: [150.95, -8.53], kitava: [151.335, -8.625],
  vakuta: [151.18, -8.86], tuma: [150.864, -8.358],
};
const shores = { islets: '' };
for (const polygon of islands) {
  const [[lon, lat]] = polygon[0];
  if (lon < 150.65 || lon > 151.48 || lat < -8.95 || lat > -8.25) continue;
  const path = geoPath(local).digits(1)({ type: 'Polygon', coordinates: polygon });
  const name = Object.keys(samples).find(key => polygonContains(polygon[0], samples[key]));
  if (name) shores[name] = path;
  else shores.islets += path;
}
for (const name of Object.keys(samples)) {
  if (!shores[name]) throw new Error('Missing island: ' + name);
}
save('trobriands.json', JSON.stringify(shores, null, 2) + '\n');

// Keep the locator artwork in separate, cacheable images. Labels sit on top in the notebook.
function locator(name, data, projection, step) {
  const draw = geoPath(projection).digits(1);
  const [x, y] = projection([151.08, -8.55]).map(v => v.toFixed(1));
  save(name + '.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 250">
  <path fill="#c3dfdc" stroke="#779994" d="${draw({ type: 'Sphere' })}"/>
  <path fill="none" stroke="#759b97" stroke-width=".55" opacity=".65" d="${draw(geoGraticule().step([step,step])())}"/>
  <path fill="#92aa7b" stroke="#445f4e" stroke-width=".65" stroke-linejoin="round" d="${draw(data)}"/>
  <g transform="translate(${x} ${y})" stroke="#96381d">
    <path d="${name === 'papua' ? 'M2 -8l18 -67h13' : 'M5 -6l27 -32h15'}" fill="none" stroke-width="1.6"/>
    <circle r="9" fill="#f5f5df" stroke-width="2"/>
    <circle r="4" fill="#96381d"/>
  </g>
</svg>\n`);
}
locator('world', world, geoEqualEarth().rotate([-155, 0]).fitExtent([[2, 0], [498, 250]], { type: 'Sphere' }), 30);
locator('papua', region, geoMercator().center([146, -8.8]).scale(730).translate([250, 125])
  .clipExtent([[0, 0], [500, 250]]), 5);
