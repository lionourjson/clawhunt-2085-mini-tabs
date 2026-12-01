import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

const root = path.resolve('custom-tab-bar/assets');
const icons = {
  home: '<path d="M12 20V11M4 10l8-7 8 7v10h-6v-6h-4v6H4z"/>',
  resource: '<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v2h4v-2"/>',
  event: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18M7 14h3M7 17h6"/>',
  academy: '<path d="M4 4h6a3 3 0 0 1 3 3v14a3 3 0 0 0-3-3H4zM20 4h-4a3 3 0 0 0-3 3v14a3 3 0 0 1 3-3h4z"/><path d="M7 8h3M7 12h3M16 8h1M16 12h1"/>',
  mine: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
};
const browserPath = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const browser = await chromium.launch({ executablePath: browserPath, headless: true });
try {
  const page = await browser.newPage();
  mkdirSync(root, { recursive: true });
  for (const [key, pathData] of Object.entries(icons)) {
    for (const [state, color] of [['default', '#788493'], ['selected', '#d58b2a']]) {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="81" height="81" viewBox="0 0 24 24"><g fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${pathData}</g></svg>`;
      writeFileSync(path.join(root, `${key}-${state}.svg`), `${svg}\n`);
      const png = await page.evaluate(async (source) => {
        const image = new Image();
        image.src = `data:image/svg+xml;base64,${btoa(source)}`;
        await image.decode();
        const canvas = document.createElement('canvas');
        canvas.width = 81;
        canvas.height = 81;
        canvas.getContext('2d').drawImage(image, 0, 0, 81, 81);
        return canvas.toDataURL('image/png').split(',')[1];
      }, svg);
      writeFileSync(path.join(root, `${key}-${state}.png`), Buffer.from(png, 'base64'));
    }
  }
  console.log('Generated 10 SVG source files and 10 81×81 PNG icons.');
} finally {
  await browser.close();
}
