// SVG manbalaridan barcha platformalar uchun PNG ikonkalar yasaydi.
// Ishga tushirish: node design/icon/render.js   (playwright o'rnatilgan bo'lishi kerak)
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const root = path.resolve(__dirname, '..', '..');
const src = (n) => path.join(__dirname, n);
const out = (p) => path.join(root, p);

const jobs = [
  // [svg, chiqish fayli, o'lcham, shaffof fon?]
  ['zento-icon.svg', 'assets/icon.png', 1024, false],
  ['zento-icon.svg', 'assets/favicon.png', 48, false],
  ['zento-icon-android-fg.svg', 'assets/android-icon-foreground.png', 1024, true],
  ['zento-icon-android-bg.svg', 'assets/android-icon-background.png', 1024, false],
  ['zento-icon-android-mono.svg', 'assets/android-icon-monochrome.png', 1024, true],
  ['zento-splash.svg', 'assets/splash-icon.png', 1024, true],
  ['zento-icon.svg', 'archive/swift-ios/Zento/Assets.xcassets/AppIcon.appiconset/AppIcon-1024.png', 1024, false],
  ['zento-icon.svg', 'store/appstore-icon-1024.png', 1024, false],
  ['zento-icon.svg', 'store/playstore-icon-512.png', 512, false],
];
const densities = { mdpi: 108, hdpi: 162, xhdpi: 216, xxhdpi: 324, xxxhdpi: 432 };
for (const [d, px] of Object.entries(densities)) {
  const dir = `archive/kotlin-android/app/src/main/res/mipmap-${d}`;
  jobs.push(['zento-icon-android-fg.svg', `${dir}/ic_launcher_foreground.png`, px, true]);
  jobs.push(['zento-icon-android-bg.svg', `${dir}/ic_launcher_background.png`, px, false]);
  jobs.push(['zento-icon-android-mono.svg', `${dir}/ic_launcher_monochrome.png`, px, true]);
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  for (const [svg, file, size, transparent] of jobs) {
    await page.setViewportSize({ width: size, height: size });
    const data = fs.readFileSync(src(svg), 'utf8');
    await page.setContent(
      `<html><body style="margin:0;background:transparent"><img style="display:block;width:${size}px;height:${size}px" src="data:image/svg+xml;base64,${Buffer.from(data).toString('base64')}"></body></html>`
    );
    await page.waitForTimeout(150);
    fs.mkdirSync(path.dirname(out(file)), { recursive: true });
    await page.screenshot({ path: out(file), omitBackground: transparent });
    console.log('✓', file, size);
  }
  await browser.close();
})();
