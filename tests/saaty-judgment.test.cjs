const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const ts = require('typescript');
const old = require.extensions['.ts'];
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, filename);
const { judgmentDirection, judgmentValue, saatyLevels } = require('../features/ahp/saaty-judgment.ts');
const { scale } = require('../lib/dss/pairwise.ts');
if (old) require.extensions['.ts'] = old; else delete require.extensions['.ts'];

test('guided Saaty input covers all 17 existing ratios without duplicate judgments', () => {
  const values = [judgmentValue('equal', 1)];
  for (let n = 2; n <= 9; n++) {
    const left = judgmentValue('left', n), right = judgmentValue('right', n);
    assert.equal(judgmentDirection(left), 'left');
    assert.equal(judgmentDirection(right), 'right');
    assert.equal(right, 1 / left);
    values.push(left, right);
  }
  assert.deepEqual(values.sort((a, b) => a - b), [...scale]);
  assert.equal(judgmentDirection(undefined), null);
  assert.equal(judgmentDirection(1), 'equal');
  assert.deepEqual(saatyLevels.map(item => item.value), [1,2,3,4,5,6,7,8,9]);
});
