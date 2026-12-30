// Run the real generator in an isolated tree, never in the source checkout.
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {test} from 'node:test';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const languages = ['', 'en', 'es', 'fr', 'ko', 'zh'];

function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'food-guides-'));
  t.after(() => rmSync(dir, {recursive: true, force: true}));
  for (const path of ['scripts', 'data', ...languages.slice(1)]) mkdirSync(join(dir, path));
  for (const name of readdirSync(join(root, 'scripts')).filter(n => n.endsWith('.py'))) {
    cpSync(join(root, 'scripts', name), join(dir, 'scripts', name));
  }
  for (const name of ['food-photos.js', 'food-shops']) {
    cpSync(join(root, 'data', name), join(dir, 'data', name), {recursive: true});
  }
  return dir;
}

function generate(dir) {
  return spawnSync('python3', ['-B', 'scripts/build_food_guides.py'], {
    cwd: dir, encoding: 'utf8', timeout: 30000,
  });
}

test('read only the photo table, including literal braces, and keep every shop file intact', t => {
  const dir = fixture(t);
  const photos = join(dir, 'data', 'food-photos.js');
  const script = readFileSync(photos, 'utf8');
  const run = () => {
    const result = generate(dir);
    assert.equal(result.status, 0, result.stderr);
    return languages.flatMap(lang => ['guide', 'shrine'].map(page => {
      const html = readFileSync(join(dir, lang, 'gourmet-' + page + '.html'), 'utf8');
      assert.match(html, /<head>\s*<!-- Google tag/);
      assert.match(html, /class="fg-photo"/);
      assert.ok(html === readFileSync(join(root, lang, 'gourmet-' + page + '.html'), 'utf8'),
        'regeneration changed ' + lang + '/gourmet-' + page + '.html');
      return html;
    }));
  };
  const reference = run();
  assert.equal(readFileSync(photos, 'utf8'), script);
  const fixtureJS = '// header {ignored}\n' + script.replace('var FOOD_PHOTOS = {',
    'var FOOD_PHOTOS = {\n"extra":["}; {", {"nested":true}],') + '\nfunction later() { throw Error(); }';
  assert.match(fixtureJS, /"nested"/);
  writeFileSync(photos, fixtureJS);
  assert.deepEqual(run(), reference);
  assert.equal(readFileSync(photos, 'utf8'), fixtureJS);
  const files = base => join(base, 'data', 'food-shops');
  assert.deepEqual(readdirSync(files(dir)).sort(), readdirSync(files(root)).sort());
  for (const name of readdirSync(files(root))) {
    assert.ok(readFileSync(join(files(dir), name)).equals(readFileSync(join(files(root), name))), name);
  }
});

test('missing, malformed or extended assignments fail before writing pages', t => {
  const dir = fixture(t);
  for (const js of ['var OTHER = {};', 'var FOOD_PHOTOS = {"x":};', 'var FOOD_PHOTOS = [];',
                    'var FOOD_PHOTOS = {} + anotherValue;']) {
    writeFileSync(join(dir, 'data', 'food-photos.js'), js);
    const result = generate(dir);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /FOOD_PHOTOS|JSONDecodeError/);
    assert.doesNotMatch(result.stderr, /KeyError/);
    assert.ok(!readdirSync(dir).some(name => name.endsWith('.html')));
  }
});
