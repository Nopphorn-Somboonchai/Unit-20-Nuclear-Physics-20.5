import { describe, test } from '@e2e-dev/web';
import { expect } from 'e2e';

/**
 * Unit 20.5 — the photographs, map and diagram about CERN (assets/images/cern).
 * Every image really loads, keeps its proportions, and never makes the page scroll sideways, from a
 * small phone to a desktop. Credits, licences and file sizes are checked in integration.test.js.
 */
const WIDTHS = [320, 390, 768, 1280];
const IMAGES = { a: ['lhc-map.webp', 'lhc-tunnel.webp'], b: ['accelerator-complex-2022.webp'], c: ['cms-detector.webp'], d: ['antimatter-factory.webp'] };

describe('Images about CERN', () => {
  for (const width of WIDTHS) {
    test(`all five images load and fit at ${width}px`, async ({ app, browser }) => {
      await browser.setViewport({ width, height: 900 });
      await app.open('/');
      await browser.evaluate(() => { (window as unknown as { showSection: (id: string) => void }).showSection('learn'); return true; });
      for (const [part, files] of Object.entries(IMAGES)) {
        await browser.locator(`#btn-tab-part-${part}`).click();
        await expect(browser.locator(`#learn-tab-part-${part}`)).toBeVisible();
        const seen = await browser.evaluate(async (id: string) => {
          const images = [...document.querySelectorAll<HTMLImageElement>(`#${id} img`)];
          for (const image of images) { image.loading = 'eager'; await image.decode(); }
          return {
            overflow: document.documentElement.scrollWidth - window.innerWidth,
            images: images.map((image) => ({
              file: image.getAttribute('src')!.split('/').pop(),
              natural: image.naturalWidth,
              stretch: Math.abs(image.clientWidth / image.clientHeight - image.naturalWidth / image.naturalHeight)
            }))
          };
        }, `learn-tab-part-${part}`);
        expect(seen.images.map((image) => image.file)).toEqual(files);
        for (const image of seen.images) {
          expect(image.natural).toBeGreaterThan(800);
          expect(image.stretch).toBeLessThan(0.03);
        }
        expect(seen.overflow).toBeLessThanOrEqual(0);
      }
    });
  }
});
