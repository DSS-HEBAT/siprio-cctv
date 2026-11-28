const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const ts = require('typescript');
const old = require.extensions['.ts'];
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true } }).outputText, filename);
const A={...require('../lib/dss/presets.ts'),...require('../lib/dss/scenario.ts'),...require('../lib/dss/pairwise.ts'),...require('../lib/dss/validation.ts'),...require('../lib/dss/ahp.ts'),...require('../lib/dss/topsis.ts'),...require('../lib/dss/workspace-validation.ts')};
const { readCoordinates, validCoordinates, googleMapsSearch } = require('../lib/spatial/coordinates.ts');

test('coordinate validation allows empty pairs and rejects incomplete or out-of-range inputs', () => {
  assert.ok(validCoordinates(null, null));
  assert.ok(validCoordinates(undefined, undefined));
  assert.deepEqual(readCoordinates(0, 0), {latitude: 0, longitude: 0});
  assert.ok(!validCoordinates(-6.93, null));
  assert.ok(!validCoordinates(91, 107));
  assert.ok(!validCoordinates(-6, 181));
  assert.ok(!validCoordinates(NaN, 107));
  assert.ok(googleMapsSearch('A & B').endsWith('A%20%26%20B'));
});
test('reference coordinates survive reload without changing TOPSIS scores', () => {
  const data = A.initial();
  assert.equal(data.locations.filter(a => readCoordinates(a.latitude, a.longitude)).length, 13);
  for (const a of [...data.locations, ...data.scenarios.flatMap(s => s.locations)]) {
    delete a.latitude; delete a.longitude;
  }
  const before = data.scenarios.map(s => A.topsis(s).rows.map(r => r.score));
  const loaded = A.readWorkspace(data);
  assert.ok(loaded);
  assert.equal(loaded.locations.filter(a => readCoordinates(a.latitude, a.longitude)).length, 13);
  assert.deepEqual(loaded.scenarios.map(s => A.topsis(s).rows.map(r => r.score)), before);
  loaded.locations[0].latitude = null; loaded.locations[0].longitude = null;
  assert.equal(A.readWorkspace(loaded).locations[0].latitude, null);
});
if (old) require.extensions['.ts'] = old; else delete require.extensions['.ts'];
