'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const V = require('../src/engine.js');
const root = path.join(__dirname,'..');
const text = name => fs.readFileSync(path.join(root,name),'utf8');

test('The published HTML is reproducible from sources and contains its own fonts and scripts', () => {
  const file = 'dist/index.html';
  const before = text(file);
  execFileSync(process.execPath,['tools/build.cjs'],{cwd:root});
  assert.equal(text(file),before);
  assert.equal(before.match(/data:font\/woff;base64,/g).length,2);
  assert.doesNotMatch(before,/<script[^>]+src=|<link[^>]+rel="stylesheet"|%%REGULAR%%|%%BOLD%%|%%MIT%%|%%OFL%%/);
  assert.ok(before.includes(text('src/engine.js')));
  assert.equal(JSON.parse(text('vercel.json')).outputDirectory,'dist');
});
test('Every local README link and the demo media resolve in the distribution', () => {
  for (const match of text('README.md').matchAll(/\]\(([^)]+)\)/g)) {
    if (!match[1].includes('://')) assert.ok(fs.statSync(path.join(root,match[1])).isFile(), match[1]);
  }
  assert.match(text('docs/VersionHop.vtt'),/^WEBVTT/);
  assert.equal(fs.readFileSync(path.join(root,'docs/VersionHop.mp4')).toString('ascii',4,8),'ftyp');
});
test('The two worked examples in the demo still have the documented outcomes', () => {
  const blocks=s=>V.progress(V.plan(s),[]).blockers;
  const {immich,nextcloud}=V.defaults;
  const backedUp=V.edit(immich,'backup','full');
  assert.deepEqual([immich,backedUp,V.edit(backedUp,'mobile','3')].map(blocks),[2,1,0]);
  assert.deepEqual(V.plan(nextcloud).route,[32,33,34,35]);
  assert.deepEqual([nextcloud,V.edit(nextcloud,'php','8.3')].map(blocks),[3,2]);
});
