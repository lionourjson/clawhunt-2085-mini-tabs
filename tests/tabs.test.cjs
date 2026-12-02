const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { formatBadge, indexForRoute, TABS } = require('../dist/custom-tab-bar/model.js');
const { BadgeStore } = require('../dist/store/index.js');

const root = path.resolve(__dirname, '..');

test('tabs map exactly to the five requested pages in order', () => {
  assert.deepEqual(TABS.map(({ label, route }) => [label, route]), [
    ['首页', 'pages/home/index'], ['商机', 'pages/resource/index'], ['活动', 'pages/event/index'],
    ['学院', 'pages/academy/index'], ['我的', 'pages/mine/index'],
  ]);
  assert.deepEqual(TABS.map((tab) => indexForRoute(tab.route)), [0, 1, 2, 3, 4]);
  assert.equal(indexForRoute(undefined), 0);
  assert.equal(indexForRoute('pages/unknown/index'), 0);
});

test('badge formatting covers empty, exact threshold and overflow values', () => {
  assert.equal(formatBadge(0), '');
  assert.equal(formatBadge(-1), '');
  assert.equal(formatBadge(Number.NaN), '');
  assert.equal(formatBadge(5), '5');
  assert.equal(formatBadge(99), '99');
  assert.equal(formatBadge(100), '99+');
  assert.equal(formatBadge(120), '99+');
});

test('global badge store publishes valid changes and clears invalid values', () => {
  const store = new BadgeStore();
  const seen = [];
  const unsubscribe = store.subscribe((value) => seen.push(value));
  assert.equal(store.setBadge(5), 5);
  assert.equal(store.setBadge(120), 120);
  for (const invalid of [0, -3, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
    assert.equal(store.setBadge(invalid), 0);
  }
  unsubscribe();
  store.setBadge(8);
  assert.deepEqual(seen, [0, 5, 120, 0, 0, 0, 0, 0]);
  assert.equal(store.badge, 8);
});

test('all icon pairs include SVG source and exactly 81 by 81 PNG output', () => {
  for (const tab of TABS) {
    for (const state of ['default', 'selected']) {
      const base = path.join(root, 'custom-tab-bar', 'assets', `${tab.key}-${state}`);
      assert.match(fs.readFileSync(`${base}.svg`, 'utf8'), /<svg[^>]+width="81"[^>]+height="81"/);
      const png = fs.readFileSync(`${base}.png`);
      assert.deepEqual([...png.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
      assert.equal(png.readUInt32BE(16), 81);
      assert.equal(png.readUInt32BE(20), 81);
    }
  }
});

test('app uses the custom tab bar and each page syncs selected state in onShow', () => {
  const app = JSON.parse(fs.readFileSync(path.join(root, 'app.json'), 'utf8'));
  assert.equal(app.tabBar.custom, true);
  assert.deepEqual(app.pages, TABS.map((tab) => tab.route));
  TABS.forEach((tab, selected) => {
    const source = fs.readFileSync(path.join(root, `${tab.route}.ts`), 'utf8');
    assert.match(source, new RegExp(`onShow[\\s\\S]*selected: ${selected}`));
  });
  assert.match(fs.readFileSync(path.join(root, 'custom-tab-bar/index.wxss'), 'utf8'), /env\(safe-area-inset-bottom\)/);
});

test('App exposes the same badge store that the tab bar subscribes to', () => {
  let options;
  global.App = (value) => { options = value; };
  try {
    require('../dist/app.js');
  } finally {
    delete global.App;
  }
  const { badgeStore } = require('../dist/store/index.js');
  assert.equal(options.badgeStore, badgeStore);
  const seen = [];
  const unsubscribe = badgeStore.subscribe((value) => seen.push(value));
  options.badgeStore.setBadge(120);
  options.badgeStore.setBadge(0);
  unsubscribe();
  assert.deepEqual(seen, [0, 120, 0]);
});

test('relative imports point to real files, because mini programs do not resolve directory indexes', () => {
  const skip = new Set(['node_modules', 'miniprogram_npm', 'dist', 'tests', 'scripts', '.git']);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (skip.has(entry.name)) return [];
    const file = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(file) : [file];
  });
  const files = walk(root).filter((file) => file.endsWith('.ts') && !file.endsWith('.d.ts'));
  let checked = 0;
  for (const file of files) {
    for (const [, target] of fs.readFileSync(file, 'utf8').matchAll(/from '(\.[^']+)'/g)) {
      checked += 1;
      assert.ok(fs.existsSync(`${path.resolve(path.dirname(file), target)}.ts`), `${path.relative(root, file)}: ${target}`);
    }
  }
  assert.ok(checked >= 3);
});
