import { beforeEach, describe, test } from '@e2e-dev/web';
import { expect } from 'e2e';
import { APP_CONFIG } from '../../src/shared/config.js';

/**
 * Unit 20.5 Particle physics — smoke E2E.
 * Covers navigation, the five PART tabs, the four home cards and the state each feature announces,
 * the way into every section and back, the mobile menu, and a console without errors. The content of
 * the lesson, the simulations and the question bank has its own test files.
 * Locators use unique ids.
 */
const FEATURES: Record<string, boolean> = {
  learn: APP_CONFIG.features.learning.available,
  simulations: APP_CONFIG.features.simulations.available,
  practice: APP_CONFIG.features.practice.available,
  exam: APP_CONFIG.features.exam.available
};

describe('Unit 20.5 Portal — smoke', () => {
  beforeEach(async ({ app }) => {
    await app.open('/');
  });

  test('home shows the 20.5 identity, the objectives and four cards whose state follows the feature flags', async ({ browser }) => {
    await expect(browser.locator('#sec-home')).toBeVisible();
    await expect(browser.locator('#sec-home')).toContainText('20.5 ฟิสิกส์อนุภาค');
    await expect(browser.locator('#sec-home')).toContainText('ระบุชนิดและสมบัติของอนุภาคมูลฐาน');
    expect(await browser.evaluate(() => document.title)).toContain('20.5 ฟิสิกส์อนุภาค');

    await expect(browser.locator('[data-nav-card]')).toHaveCount(4);
    for (const [id, available] of Object.entries(FEATURES)) {
      const card = browser.locator(`[data-nav-card="${id}"]`);
      await expect(card).toHaveAttribute('data-availability', available ? 'available' : 'unavailable');
      if (available) await expect(card).not.toContainText('กำลังจัดทำ');
      else await expect(card).toContainText('กำลังจัดทำ');
    }

    // Only the home section is shown until another one is chosen.
    for (const id of Object.keys(FEATURES)) await expect(browser.locator(`#sec-${id}`)).toBeHidden();
  });

  test('learn section: PART A–E tabs switch, keep ARIA state in sync, and show their heading', async ({ browser }) => {
    await browser.locator('[data-nav-card="learn"]').click();
    await expect(browser.locator('#sec-learn')).toBeVisible();
    const content: Record<string, string> = {
      a: 'อนุภาคมูลฐานและปฏิอนุภาค', b: 'จากมีซอนถึงควาร์ก', c: 'แบบจำลองมาตรฐาน', d: 'อธิบายธรรมชาติด้วยควาร์ก', e: 'ประโยชน์จากการวิจัยฟิสิกส์อนุภาค'
    };
    await expect(browser.locator('#btn-tab-part-a')).toHaveAttribute('aria-selected', 'true');
    let previous = '';
    for (const [part, text] of Object.entries(content)) {
      await browser.locator(`#btn-tab-part-${part}`).click();
      await expect(browser.locator(`#learn-tab-part-${part}`)).toBeVisible();
      await expect(browser.locator(`#learn-tab-part-${part}`)).toContainText(text);
      await expect(browser.locator(`#btn-tab-part-${part}`)).toHaveAttribute('aria-selected', 'true');
      if (previous) {
        await expect(browser.locator(`#learn-tab-part-${previous}`)).toBeHidden();
        await expect(browser.locator(`#btn-tab-part-${previous}`)).toHaveAttribute('aria-selected', 'false');
      }
      previous = part;
    }
  });

  test('the PART cards of the home page open their own tab', async ({ browser }) => {
    for (const part of ['a', 'b', 'c', 'd', 'e']) {
      await browser.locator('#btn-header-home').click();
      await browser.locator(`#sec-home button[onclick="openLearnPart('part-${part}')"]`).click();
      await expect(browser.locator(`#learn-tab-part-${part}`)).toBeVisible();
    }
  });

  test('every formula of PART A–E is typeset by the offline KaTeX without errors', async ({ browser }) => {
    await browser.locator('[data-nav-card="learn"]').click();
    for (const part of ['a', 'b', 'c', 'd', 'e']) {
      await browser.locator(`#btn-tab-part-${part}`).click();
      const math = await browser.evaluate((id: string) => {
        const root = document.getElementById(id)!;
        return {
          errors: root.querySelectorAll('.katex-error').length,
          rawDelimiters: /\\\(|\\\[/.test(root.textContent ?? '')
        };
      }, `learn-tab-part-${part}`);
      expect(math.errors).toBe(0);
      expect(math.rawDelimiters).toBe(false);
    }
    expect(await browser.evaluate(() => typeof (window as unknown as { katex?: unknown }).katex)).toBe('object');
  });

  test('Simulations, Practice and Exam open, say when they are not ready, and offer a way back home', async ({ browser }) => {
    for (const id of ['simulations', 'practice', 'exam']) {
      await browser.locator('#btn-header-home').click();
      await expect(browser.locator('#sec-home')).toBeVisible();
      await browser.locator(`[data-nav-card="${id}"]`).click();
      await expect(browser.locator(`#sec-${id}`)).toBeVisible();
      if (!FEATURES[id]) {
        await expect(browser.locator(`#sec-${id}`)).toContainText('กำลังจัดทำ');
        // No control that does nothing: only the way back and links to the lesson can be used.
        const dead = await browser.evaluate((section: string) => Array.from(
          document.querySelectorAll<HTMLElement>(`#${section} button, #${section} input, #${section} canvas`)
        ).filter((el) => el.offsetParent !== null && !el.hasAttribute('onclick')).length, `sec-${id}`);
        expect(dead).toBe(0);
      }
      await browser.locator(`#sec-${id} button[onclick="showSection('home')"]`).first().click();
      await expect(browser.locator('#sec-home')).toBeVisible();
      await expect(browser.locator(`#sec-${id}`)).toBeHidden();
    }
  });

  test('the page starts and every section opens without a console error or a stored key', async ({ browser }) => {
    const report = await browser.evaluate(async () => {
      const errors: string[] = [];
      const original = console.error;
      console.error = (...args: unknown[]) => { errors.push(args.map(String).join(' ')); };
      window.addEventListener('error', (e) => errors.push(e.message));
      // Run the bundle again on this page so that errors of the start-up are captured too.
      await new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = './dist/bundle.js';
        script.onload = resolve;
        script.onerror = reject;
        document.body.append(script);
      });
      document.dispatchEvent(new Event('DOMContentLoaded'));
      for (const id of ['learn', 'simulations', 'practice', 'exam', 'home']) {
        (window as unknown as { showSection: (section: string) => void }).showSection(id);
        await new Promise((resolve) => setTimeout(resolve, 60));
      }
      console.error = original;
      return { errors, keys: Object.keys(localStorage) };
    });
    expect(report.errors).toEqual([]);
    expect(report.keys).toEqual([]);
  });

  test('mobile: the menu toggles, navigates, and no section scrolls sideways', async ({ app, browser }) => {
    for (const width of [320, 390, 768]) {
      await browser.setViewport({ width, height: 844 });
      await app.open('/');
      const noOverflow = async () => {
        const overflow = await browser.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth
        );
        expect(overflow).toBeLessThanOrEqual(1);
      };
      await noOverflow();
      if (width < 768) {
        await expect(browser.locator('#btn-mobile-menu')).toBeVisible();
        await expect(browser.locator('#mobile-menu')).toBeHidden();
        for (const id of ['simulations', 'practice', 'exam', 'learn']) {
          await browser.locator('#btn-mobile-menu').click();
          await expect(browser.locator('#mobile-menu')).toBeVisible();
          await expect(browser.locator('#btn-mobile-menu')).toHaveAttribute('aria-expanded', 'true');
          await browser.locator(`#mobile-menu [data-nav-target="${id}"]`).click();
          await expect(browser.locator(`#sec-${id}`)).toBeVisible();
          await expect(browser.locator('#mobile-menu')).toBeHidden();
          await noOverflow();
        }
      } else {
        await browser.locator('[data-nav-card="learn"]').click();
      }
      for (const part of ['a', 'b', 'c', 'd', 'e']) {
        await browser.locator(`#btn-tab-part-${part}`).click();
        await expect(browser.locator(`#learn-tab-part-${part}`)).toBeVisible();
        await noOverflow();
      }
    }
  });
});
