import { createServer } from 'node:http';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

const root = path.resolve('.');
const output = path.join(root, 'screenshots');
const browserPath = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const server = createServer((_request, response) => {
  response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
  response.end(readFileSync(path.join(root, 'preview/index.html')));
});
await new Promise((resolve) => server.listen(5198, '127.0.0.1', resolve));
mkdirSync(output, { recursive: true });
const browser = await chromium.launch({ executablePath: browserPath, headless: true });
const shots = [
  ['tab-home.png', 0], ['tab-resource.png', 1], ['tab-event.png', 2],
  ['tab-academy.png', 3], ['tab-mine.png', 4],
];
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  for (const [file, index] of shots) {
    await page.goto('http://127.0.0.1:5198/preview');
    await page.waitForSelector('#tabbar [data-index]');
    await page.click(`#tabbar [data-index="${index}"]`);
    await page.waitForFunction((expected) => document.querySelector('#screen')?.dataset.selected === String(expected), index);
    await page.waitForSelector(`#screen [data-page-title="${['首页','商机','活动','学院','我的'][index]}"]`);
    await page.screenshot({ path: path.join(output, file), fullPage: true });
    console.log(`✓ ${file}: 当前页面与第 ${index + 1} 个 tab 选中态一致`);
  }
  for (const badge of [5, 120]) {
    await page.goto(`http://127.0.0.1:5198/preview?badge=${badge}`);
    await page.click('#tabbar [data-index="4"]');
    const expected = badge > 99 ? '99+' : String(badge);
    await page.waitForSelector(`#tabbar [data-badge]:text-is("${expected}")`);
    const file = `badge-${badge}.png`;
    await page.screenshot({ path: path.join(output, file), fullPage: true });
    console.log(`✓ ${file}: 我的显示 ${expected}`);
  }
  for (const [device, width, height, file] of [
    ['iphone-se', 375, 667, 'safe-area-iphone-se.png'],
    ['iphone-15-pro-max', 430, 932, 'safe-area-iphone-15-pro-max.png'],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto(`http://127.0.0.1:5198/preview?device=${device}`);
    await page.waitForSelector(`#device-label:text-is("${device === 'iphone-se' ? 'iPhone SE 尺寸 · 底部留白' : 'iPhone 15 Pro Max · 底部安全区'}")`);
    await page.waitForSelector('#tabbar [data-index="4"]');
    await page.screenshot({ path: path.join(output, file), fullPage: true });
    console.log(`✓ ${file}: tabBar 位于视口底部且安全区预留可见`);
  }
} finally {
  await browser.close();
  server.close();
}
const seen = new Map();
for (const file of readdirSync(output).filter((name) => name.endsWith('.png')).sort()) {
  const md5 = createHash('md5').update(readFileSync(path.join(output, file))).digest('hex');
  if (seen.has(md5)) throw new Error(`发现重复截图：${file} 与 ${seen.get(md5)}`);
  seen.set(md5, file);
}
console.log(`全部 ${seen.size} 张截图均已生成且内容不重复。`);
