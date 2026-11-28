const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const postcss = require('postcss');
const root = path.resolve(__dirname, '..');
function files(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(item => item.isDirectory() ? files(path.join(dir, item.name)) : [path.join(dir, item.name)]);
}
test('all application CSS files parse successfully', () => {
  for (const file of ['app', 'components', 'features'].flatMap(dir => files(path.join(root, dir))).filter(file => file.endsWith('.css'))) {
    assert.doesNotThrow(() => postcss.parse(fs.readFileSync(file, 'utf8'), { from: file }), file);
  }
});
