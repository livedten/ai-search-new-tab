const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { test } = require('node:test');

const source = fs.readFileSync(require('node:path').join(__dirname, '../src/core.js'), 'utf8');
const sandbox = vm.createContext({ structuredClone, URL, Blob, File, atob, Uint8Array });
vm.runInContext(source + '\nObject.assign(globalThis, { catalog, defaults, normalize, safeService, parseBackup, wallpaperId });', sandbox);
const { catalog, defaults, normalize, safeService, parseBackup, wallpaperId } = sandbox;
const plain = value => JSON.parse(JSON.stringify(value));
const image = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=';
const custom = name => ({ name, url: 'https://example.org/?q=%s' });
const invalid = { name: 'Unsafe', url: 'javascript:alert(1)' };
const backup = extra => ({ format: 'ai-search-backup', version: 1, settings: { order: defaults.order }, wallpapers: [], ...extra });

test('preserves the built-in catalog and defaults', () => {
  assert.equal(catalog.length, 20);
  assert.deepEqual(plain(normalize({})), plain(defaults));
});
test('rejects invalid URLs and normalizes custom search services', () => {
  assert.equal(safeService(invalid), false);
  assert.equal(safeService(custom('Custom')), true);
  const p = normalize({ custom: [custom(' A '), invalid] });
  assert.equal(p.custom.length, 1);
  assert.equal(p.custom[0].name, 'A');
  assert.equal(p.custom[0].direct, true);
});
test('remaps custom IDs and preferences after filtering invalid entries', () => {
  const p = normalize({
    custom: [custom('A'), invalid, custom('C')],
    order: [22, 21, 20, 0, 0], hidden: [20, 21],
    disabledMotion: [22, 21], selected: 22,
    glowColors: { 22: '#123456', 21: '#111111', '022': '#badbad' },
    openModes: { 22: 'new', 21: 'current' }
  });
  assert.deepEqual(plain(p.order.slice(0, 3)), [21, 20, 0]);
  assert.equal(p.custom[1].name, 'C');
  assert.equal(p.selected, 21);
  assert.deepEqual(plain(p.disabledMotion), [21]);
  assert.equal(p.glowColors[21], '#123456');
  assert.equal(p.openModes[21], 'new');
  assert.equal(p.openModes[20], undefined);
  assert.ok(p.hidden.includes(20));
  assert.ok(!p.hidden.includes(21));
});
test('clamps numeric options and handles malformed objects without throwing', () => {
  const p = normalize({ width: 99999, opacity: -1, radius: '12', blur: { toString: null, valueOf: null }, fontSize: true, language: 'zz' });
  assert.equal(p.width, 1400);
  assert.equal(p.opacity, 30);
  assert.equal(p.radius, 12);
  assert.equal(p.blur, defaults.blur);
  assert.equal(p.fontSize, defaults.fontSize);
  assert.equal(p.language, 'auto');
});
test('keeps all-hidden configurations valid and caps custom service count', () => {
  const p = normalize({ order: defaults.order, hidden: defaults.order, custom: Array.from({length: 110}, (_,i) => custom('S'+i)) });
  assert.equal(p.custom.length, 100);
  assert.equal(p.order.length, 120);
  assert.equal(p.hidden.length, 120);
});
test('accepts a legacy backup and restores the selected wallpaper identity', () => {
  const entry = { name: 'wall.png', lastModified: 123, data: image };
  // Use the exact decoded byte length, not UTF-8 conversion of the binary string.
  const selected = wallpaperId(new File([Uint8Array.from(atob(image.split(',')[1]), c=>c.charCodeAt(0))], entry.name, {type:'image/png',lastModified:123}));
  const result = parseBackup(backup({ wallpapers: [entry], selected, background: image, logo: image }));
  assert.equal(result.images.length, 1);
  assert.equal(result.chosen.name, 'wall.png');
  assert.equal(result.selected, selected);
  assert.equal(result.logo, image);
  assert.equal(parseBackup(backup({ selected: 'not present' })).selected, null);
});
test('rejects malformed or oversized backup metadata before applying settings', () => {
  for (const bad of [null, backup({version:2}), backup({settings:{}}), backup({wallpapers:Array(201).fill({})}), backup({wallpapers:[{name:'bad',lastModified:0,data:'data:text/html;base64,QQ=='}]}), backup({wallpapers:[{name:'bad',lastModified:1.5,data:image}]}), backup({logo:123}), backup({background:false}), backup({selected:[]} )]) {
    assert.throws(() => parseBackup(bad));
  }
});
