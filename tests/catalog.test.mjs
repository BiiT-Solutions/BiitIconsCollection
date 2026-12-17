import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtemp, readFile, readdir, rm, symlink, mkdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {createRequire} from 'node:module';
import path from 'node:path';
import test from 'node:test';
import vm from 'node:vm';
import {completeIconSet} from '../dist/icons/index.mjs';

const require = createRequire(import.meta.url);

async function svgFiles(directory) {
  const entries = await readdir(directory, {withFileTypes: true});
  const files = await Promise.all(entries.map(entry => {
    const file = path.join(directory, entry.name);
    return entry.isDirectory() ? svgFiles(file) : entry.name.endsWith('.svg') ? [file] : [];
  }));
  return files.flat();
}

test('every source SVG has a unique, usable generated icon', async () => {
  const files = await svgFiles('icons');
  const names = new Set(completeIconSet.map(icon => icon.name));
  assert.equal(completeIconSet.length, files.length);
  assert.equal(names.size, files.length);
  for (const icon of completeIconSet) {
    assert.match(icon.data, /<svg\b/i, icon.name);
    assert.match(icon.data, /\bviewBox\s*=/i, icon.name);
    assert.doesNotMatch(icon.data, /<\s*(script|foreignObject)\b|\son\w+\s*=/i, icon.name);
  }
});

test('glob adapter preserves sorted, relative paths and can be applied repeatedly', async () => {
  const patch = path.resolve('scripts/patch-svg-to-ts.mjs');
  execFileSync(process.execPath, [patch]);
  execFileSync(process.execPath, [patch]);
  const helper = require('svg-to-ts/src/lib/helpers/regex-helpers.js');
  const files = await helper.getFilePathsFromRegex(['./icons/**/*.svg']);
  assert.equal(files.length, completeIconSet.length);
  assert.ok(files.every(file => file.startsWith('./icons/')));
  assert.deepEqual(files, [...files].sort());
});

test('published package imports by name and includes its licenses', async () => {
  const root = await mkdtemp(path.join(tmpdir(), 'biit-icons-test-'));
  try {
    const scope = path.join(root, 'node_modules', '@biit-solutions');
    await mkdir(scope, {recursive: true});
    await symlink(path.resolve('dist/icons'), path.join(scope, 'biit-icons-collection'), 'dir');
    const output = execFileSync(process.execPath, [
      '--input-type=module', '-e',
      "import {completeIconSet} from '@biit-solutions/biit-icons-collection'; console.log(completeIconSet.length)"
    ], {cwd: root, encoding: 'utf8'});
    assert.equal(Number(output.trim()), completeIconSet.length);
    for (const file of ['LICENSE.md', 'LICENSE-AGPL', 'LICENSE-BIIT']) {
      assert.ok((await readFile(`dist/icons/${file}`, 'utf8')).length > 0);
    }
  } finally {
    await rm(root, {recursive: true, force: true});
  }
});

test('search responds to input events and ignores case', async () => {
  const source = (await readFile('showcase/main.js', 'utf8')).replace(/^import .*;\s*/, '');
  const list = {innerHTML: '', children: [], appendChild(element) { this.children.push(element); }};
  Object.defineProperty(list, 'innerHTML', {set() { this.children = []; }});
  const input = {value: '', addEventListener(type, fn) { this[type] = fn; }};
  const document = {
    querySelector(selector) { return selector === 'input' ? input : selector === '.icon-list' ? list : null; },
    createElement() {
      return {classList: {add() {}}, appendChild() {}, querySelector() { return {}; }};
    },
    createTextNode(value) { return value; },
    createElementNS() { return {}; },
  };
  vm.runInNewContext(source, {document, completeIconSet});
  assert.equal(list.children.length, completeIconSet.length);
  input.value = ' CALENDAR ';
  input.input();
  assert.equal(list.children.length, completeIconSet.filter(icon => icon.name.includes('calendar')).length);
  assert.ok(list.children.length > 0);
  input.value = '';
  input.input();
  assert.equal(list.children.length, completeIconSet.length);
});
