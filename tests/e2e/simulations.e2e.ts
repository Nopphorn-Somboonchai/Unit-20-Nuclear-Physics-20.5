import { beforeEach, describe, test } from '@e2e-dev/web';
import { expect } from 'e2e';

/**
 * Unit 20.5 — SIM01 (particles from quarks), SIM02 (beta decay at the level of quarks), SIM03 (the
 * principle of PET) and INFO01 (the Standard Model) through the real page, plus their phone layout.
 * Expected values are written out here; the rules behind them are tested in tests/*.test.js.
 */

// `browser` is a framework fixture (typed loosely so the helpers stay a few lines).
/* eslint-disable @typescript-eslint/no-explicit-any */

const CARDS = ['sim01', 'sim02', 'sim03', 'info01'];
const value = (card: string, key: string) => `#${card} [data-value="${key}"]`;

async function text(browser: any, selector: string): Promise<string> {
  return browser.evaluate((sel: string) => document.querySelector(sel)?.textContent?.trim() ?? '', selector);
}

async function setSlider(browser: any, selector: string, amount: number) {
  await browser.evaluate(
    ({ selector, amount }: { selector: string; amount: number }) => {
      const input = document.querySelector(selector) as HTMLInputElement;
      input.value = String(amount);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    },
    { selector, amount }
  );
}

/** True when something other than a blank canvas has been drawn. */
async function drawn(browser: any, selector: string): Promise<boolean> {
  return browser.evaluate((sel: string) => {
    const canvas = document.querySelector(sel) as HTMLCanvasElement;
    const data = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data;
    const colours = new Set<string>();
    for (let i = 0; i < data.length; i += 4 * 97) colours.add(`${data[i]},${data[i + 1]},${data[i + 2]},${data[i + 3]}`);
    return colours.size > 2;
  }, selector);
}

async function disabled(browser: any, selector: string): Promise<boolean> {
  return browser.evaluate((sel: string) => (document.querySelector(sel) as HTMLButtonElement).disabled, selector);
}

describe('Unit 20.5 — simulations', () => {
  beforeEach(async ({ app, browser }) => {
    await app.open('/');
    await browser.locator('[data-nav-card="simulations"]').click();
    await expect(browser.locator('#sec-simulations')).toBeVisible();
  });

  test('every canvas is drawn and is named after what it shows', async ({ browser }) => {
    for (const id of CARDS) {
      await expect(browser.locator(`#${id}-canvas`)).toBeVisible();
      expect(await drawn(browser, `#${id}-canvas`)).toBe(true);
      const { label, status } = await browser.evaluate((card: string) => ({
        label: document.querySelector(`#${card}-canvas`)!.getAttribute('aria-label') ?? '',
        status: document.querySelector(`#${card}-description`)!.textContent ?? ''
      }), id);
      expect(status.length).toBeGreaterThan(10);
      expect(label).toContain(status);
    }
  });

  test('SIM01: the neutron becomes a proton, then antiquarks and a pion', async ({ browser }) => {
    await expect(browser.locator(value('sim01', 'name'))).toHaveText('นิวตรอน');
    await browser.locator('#sim01-slot-1 input[value="u"]').click();
    await expect(browser.locator(value('sim01', 'name'))).toHaveText('โปรตอน');
    await expect(browser.locator(value('sim01', 'charge'))).toHaveText('+e');
    await expect(browser.locator(value('sim01', 'mission'))).toContainText('สำเร็จ: ได้โปรตอน');
    await expect(browser.locator('#sim01-description')).toContainText('ภารกิจสำเร็จ');

    await browser.locator('#sim01-mode input[value="antiquarks"]').click();
    await expect(browser.locator(value('sim01', 'name'))).toHaveText('แอนติโปรตอน');
    await expect(browser.locator(value('sim01', 'charge'))).toHaveText('−e');
    await expect(browser.locator('#sim01-slot-0-label')).toContainText('แอนติควาร์ก');

    await browser.locator('#sim01-mode input[value="pair"]').click();
    await expect(browser.locator('#sim01-slot-2-field')).toBeHidden();
    await browser.locator('#sim01-slot-1 input[value="d"]').click();
    await expect(browser.locator(value('sim01', 'name'))).toHaveText('ไพออนบวก');
    await expect(browser.locator('#sim01-equation .katex').first()).toBeVisible();
    await expect(browser.locator('#sim01-equation .katex-error')).toHaveCount(0);

    await browser.locator('#sim01-reset').click();
    await expect(browser.locator(value('sim01', 'name'))).toHaveText('นิวตรอน');
    await expect(browser.locator('#sim01-slot-2-field')).toBeVisible();
  });

  test('SIM01: the arrow keys change a quark', async ({ browser }) => {
    await browser.locator('#sim01-slot-1 input[value="d"]').focus();
    await browser.keyboard.press('ArrowLeft');
    await expect(browser.locator(value('sim01', 'name'))).toHaveText('โปรตอน');
  });

  test('SIM02: three steps with a constant total charge, in both views; focus is not lost at the ends', async ({ browser }) => {
    expect(await disabled(browser, '#sim02-previous')).toBe(true);
    await expect(browser.locator(value('sim02', 'total'))).toHaveText('0');
    await browser.locator('#sim02-next').click();
    await expect(browser.locator(value('sim02', 'name'))).toHaveText('โปรตอน');
    await expect(browser.locator(value('sim02', 'others'))).toHaveText('ดับเบิลยูโบซอนลบ');
    await browser.locator('#sim02-next').click();
    await expect(browser.locator(value('sim02', 'others'))).toContainText('อิเล็กตรอนแอนตินิวทริโน');
    expect(await text(browser, value('sim02', 'total'))).toMatch(/= 0$/);
    expect(await disabled(browser, '#sim02-next')).toBe(true);
    expect(await browser.evaluate(() => document.activeElement?.id)).toBe('sim02-previous');

    await browser.locator('#sim02-view input[value="nucleus"]').click();
    await expect(browser.locator(value('sim02', 'name'))).toHaveText('ไนโตรเจน-14');
    expect(await text(browser, value('sim02', 'total'))).toMatch(/= \+6e$/);
    await expect(browser.locator('#sim02-equation .katex').first()).toBeVisible();
    await expect(browser.locator('#sim02-equation .katex-error')).toHaveCount(0);
    await browser.locator('#sim02-reset').click();
    await expect(browser.locator(value('sim02', 'name'))).toHaveText('นิวตรอน');
  });

  test('SIM03: add lines, move the marker with sliders or a tap, reveal, and start a new point', async ({ browser }) => {
    expect(await disabled(browser, '#sim03-reveal')).toBe(true);
    await browser.locator('#sim03-add').click();
    expect(await disabled(browser, '#sim03-reveal')).toBe(true);
    await browser.locator('#sim03-add-ten').click();
    await expect(browser.locator(value('sim03', 'count'))).toHaveText('11 ครั้ง');
    await expect(browser.locator(value('sim03', 'photons'))).toHaveText('22 โฟตอน');
    await setSlider(browser, '#sim03-x', 40);
    await expect(browser.locator('#sim03-x-label')).toHaveText('40');
    await browser.locator('#sim03-canvas').click();
    expect(Math.abs(Number((await text(browser, '#sim03-x-label')).replace('−', '-')))).toBeLessThan(10);

    await browser.locator('#sim03-reveal').click();
    await expect(browser.locator(value('sim03', 'error'))).toContainText('ร้อยละ');
    await expect(browser.locator(value('sim03', 'result'))).toHaveText('ยังคลาดเคลื่อน');
    expect(await disabled(browser, '#sim03-x')).toBe(true);
    expect(await browser.evaluate(() => document.activeElement?.id)).toBe('sim03-new');

    await browser.locator('#sim03-new').click();
    await expect(browser.locator(value('sim03', 'count'))).toHaveText('0 ครั้ง');
    expect(await disabled(browser, '#sim03-x')).toBe(false);
  });

  test('SIM03: a marker on the crossing point counts as right', async ({ browser }) => {
    const point = await browser.evaluate(async (path: string) => {
      const { PetExplorer } = await import(path);
      const twin = new PetExplorer();
      twin.add(2);
      twin.reveal();
      return twin.getSnapshot().source;
    }, '/src/application/pet-explorer.js');
    await browser.locator('#sim03-reset').click();
    await browser.locator('#sim03-add-ten').click();
    await setSlider(browser, '#sim03-x', Math.round(point.x * 100));
    await setSlider(browser, '#sim03-y', Math.round(point.y * 100));
    await browser.locator('#sim03-reveal').click();
    await expect(browser.locator(value('sim03', 'result'))).toHaveText('ตรงตำแหน่ง');
  });

  test('INFO01: every particle can be chosen and shows its facts', async ({ browser }) => {
    await expect(browser.locator(value('info01', 'mass'))).toHaveText('0.510999 MeV/c²');
    const facts: Record<string, string>[] = await browser.evaluate(() =>
      [...document.querySelectorAll<HTMLInputElement>('#info01 input[type="radio"]')].map((radio) => {
        radio.click();
        return {
          id: radio.value,
          checked: String([...document.querySelectorAll<HTMLInputElement>('#info01 input[type="radio"]')].filter((r) => r.checked).length),
          ...Object.fromEntries([...document.querySelectorAll<HTMLElement>('#info01 [data-value]')].map((el) => [el.dataset.value, el.textContent]))
        } as Record<string, string>;
      })
    );
    expect(facts).toHaveLength(17);
    for (const fact of facts) {
      expect(fact.checked).toBe('1');
      expect(Object.values(fact).join(' ')).not.toMatch(/undefined|NaN|null/);
    }
    const byId = Object.fromEntries(facts.map((fact) => [fact.id, fact]));
    expect(byId.mu.ratio).toBe('207 เท่า');
    expect(byId.W.charge).toBe('+e หรือ −e');
    expect(byId['nu-e'].mass).toBe('น้อยกว่า 0.45 eV/c²');
    expect(byId.g.forces).toBe('เป็นสื่อของแรงเข้ม');
    await browser.locator('#info01-reset').click();
    await expect(browser.locator(value('info01', 'name'))).toContainText('อิเล็กตรอน');
  });

  test('the lesson opens the right card, and the card leads back to the lesson', async ({ browser }) => {
    for (const [part, card] of [['c', 'info01'], ['d', 'sim01'], ['d', 'sim02'], ['e', 'sim03']]) {
      await browser.evaluate((key: string) => (window as any).openLearnPart(key), `part-${part}`);
      await browser.locator(`[data-link="${card}"] button`).click();
      await expect(browser.locator(`#${card}-title`)).toBeFocused();
    }
  });
});

describe('Unit 20.5 — simulations on a phone', () => {
  for (const width of [320, 390]) {
    test(`${width} px: no sideways page scroll, touch-sized controls inside the screen, canvases drawn`, async ({ app, browser }) => {
      await browser.setViewport({ width, height: 800 });
      await app.open('/');
      await browser.locator('#btn-mobile-menu').click();
      await browser.locator('#mobile-menu [data-nav-target="simulations"]').click();
      await expect(browser.locator('#sec-simulations')).toBeVisible();
      await browser.locator('#sim02-next').click();
      await browser.locator('#sim02-next').click();
      const report = await browser.evaluate(() => {
        const visible = (el: HTMLElement) => el.getBoundingClientRect().width > 0;
        const controls = [...document.querySelectorAll<HTMLElement>('#sec-simulations button, #sec-simulations canvas, #sec-simulations input[type="range"], #sec-simulations label')].filter(visible);
        const buttons = [...document.querySelectorAll<HTMLElement>('#sec-simulations [data-sim] button[id], #sec-simulations label:has(input[type="radio"])')].filter(visible);
        return {
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          outside: controls.filter((el) => { const box = el.getBoundingClientRect(); return box.left < -1 || box.right > window.innerWidth + 1; }).length,
          small: buttons.filter((el) => el.getBoundingClientRect().height < 43).length,
          buttons: buttons.length
        };
      });
      expect(report.overflow).toBeLessThanOrEqual(1);
      expect(report.outside).toBe(0);
      expect(report.buttons).toBeGreaterThan(30);
      expect(report.small).toBe(0);
      for (const id of CARDS) expect(await drawn(browser, `#${id}-canvas`)).toBe(true);
    });
  }
});
