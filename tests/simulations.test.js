/**
 * @file simulations.test.js
 * @description Tests of the services behind SIM01, SIM02, SIM03 and INFO01, and of their canvas
 * plotters with a recording renderer (no browser).
 * Run with: node tests/simulations.test.js
 */

import { run, assert, assertClose, assertThrows } from './helpers/harness.js';
import { chargeLatex, chargeText } from '../src/application/charge-format.js';
import { FLAVOUR_CHOICES, MODES, QuarkExplorer } from '../src/application/quark-explorer.js';
import { BetaExplorer } from '../src/application/beta-explorer.js';
import { HIT_DISTANCE, MAX_ANNIHILATIONS, PetExplorer } from '../src/application/pet-explorer.js';
import { AXIS, PARTICLE_CHOICES, ParticleExplorer, axisFraction } from '../src/application/particle-explorer.js';
import { QuarkPlotter } from '../src/adapters/canvas/quark-plotter.js';
import { BetaPlotter } from '../src/adapters/canvas/beta-plotter.js';
import { PetPlotter } from '../src/adapters/canvas/pet-plotter.js';
import { ParticlePlotter } from '../src/adapters/canvas/particle-plotter.js';

/** A renderer that records every text and refuses numbers that are not finite. */
function recorder(width, height) {
  const texts = [];
  const check = (args) => args.flat(3).forEach((a) => { if (typeof a === 'number') assert.ok(Number.isFinite(a), `not a finite number: ${args}`); });
  const sink = (target) => new Proxy(target, {
    get: (t, p) => (p in t ? t[p] : (...args) => {
      check(args);
      if (p === 'drawLabel' || p === 'fillText') texts.push(String(args[0]));
      if (p === 'drawStackedLabel') texts.push(...args[0]);
      return { width: 10, addColorStop() {} };
    }),
    set: (t, p, v) => { t[p] = v; return true; }
  });
  return { renderer: sink({ width, height, ctx: sink({}) }), texts };
}
const WIDTHS = [260, 420, 900];
const draw = (Plotter, snapshot, width) => {
  const { renderer, texts } = recorder(width, 420);
  new Plotter(renderer).render(snapshot);
  return texts;
};
const readable = (snapshot) => {
  for (const value of [...Object.values(snapshot.text), snapshot.summaryTh]) assert.doesNotMatch(value, /NaN|undefined|null|Infinity|\d\.\d{7}/, value);
};

await run('Charges as text', {
  'thirds of e are written as in the textbook, with a real minus sign'() {
    assert.deepEqual([2, -1, 1, -2, 3, -3, 0, 6, 18].map(chargeText), ['+2/3 e', '−1/3 e', '+1/3 e', '−2/3 e', '+e', '−e', '0', '+2e', '+6e']);
    assert.deepEqual([2, -3, 0].map(chargeLatex), ['+\\tfrac{2}{3}e', '-e', '0']);
  }
});

await run('SIM01 — particles from quarks', {
  'starts with a neutron; changing one quark makes a proton and completes the mission'() {
    const sim = new QuarkExplorer();
    assert.deepEqual([sim.getSnapshot().text.name, sim.getSnapshot().text.charge, sim.getSnapshot().missionDone], ['นิวตรอน', '0', false]);
    sim.setSlot(1, 'u');
    assert.deepEqual([sim.getSnapshot().text.name, sim.getSnapshot().text.charge, sim.getSnapshot().missionDone], ['โปรตอน', '+e', true]);
    sim.reset();
    assert.equal(sim.getSnapshot().text.name, 'นิวตรอน');
  },
  'every combination has the charge of its quarks, and is named only when the textbook describes it'() {
    const charge = { u: 2, d: -1, s: -1 };
    const named = new Set();
    const sim = new QuarkExplorer();
    for (const mode of Object.values(MODES)) {
      sim.setMode(mode.id);
      for (const a of 'uds') for (const b of 'uds') for (const c of mode.anti.length === 3 ? 'uds' : ['']) {
        const flavours = [a, b, c].filter(Boolean);
        flavours.forEach((flavour, i) => sim.setSlot(i, flavour));
        const snapshot = sim.getSnapshot();
        assert.equal(snapshot.chargeThirds, flavours.reduce((sum, f, i) => sum + (mode.anti[i] ? -1 : 1) * charge[f], 0), `${mode.id} ${flavours}`);
        assert.ok(Number.isInteger(snapshot.chargeThirds / 3), 'three quarks, or a quark with an antiquark, always give a whole charge');
        if (snapshot.hadron) named.add(snapshot.hadron.nameTh);
        else assert.match(snapshot.summaryTh, /หนังสือเรียนไม่ได้กล่าวถึง/);
        assert.equal(snapshot.missionDone, mode.id === 'quarks' && [...flavours].sort().join('') === 'duu');
        readable(snapshot);
      }
    }
    assert.equal(named.size, 6, [...named].join(', '));
  },
  'bad input is rejected; the pair mode has only two slots'() {
    const sim = new QuarkExplorer();
    assertThrows(() => sim.setMode('four'), RangeError);
    assertThrows(() => sim.setSlot(0, 'x'), RangeError);
    assertThrows(() => sim.setSlot(3, 'u'), RangeError);
    sim.setMode('pair');
    assertThrows(() => sim.setSlot(2, 'u'), RangeError);
    assert.deepEqual(FLAVOUR_CHOICES.map((c) => c.id), ['u', 'd', 's']);
  },
  'the plotter draws every quark at every width'() {
    const sim = new QuarkExplorer();
    for (const mode of Object.keys(MODES)) {
      sim.setMode(mode);
      for (const width of WIDTHS) {
        const texts = draw(QuarkPlotter, sim.getSnapshot(), width);
        for (const quark of sim.getSnapshot().quarks) assert.ok(texts.includes(quark.flavour) && texts.includes(quark.chargeText), `${mode} ${width}`);
      }
    }
  }
});

await run('SIM02 — beta decay at the level of quarks', {
  'three steps: neutron, proton with W⁻, proton with electron and antineutrino'() {
    const sim = new BetaExplorer();
    assert.deepEqual([sim.getSnapshot().text.name, sim.getSnapshot().text.content], ['นิวตรอน', 'u d d']);
    sim.next();
    assert.deepEqual([sim.getSnapshot().text.name, sim.getSnapshot().text.others], ['โปรตอน', 'ดับเบิลยูโบซอนลบ']);
    assert.equal(sim.getSnapshot().quarks[sim.getSnapshot().changedQuark], 'u', 'the changed quark is now an up quark');
    sim.next();
    assert.equal(sim.getSnapshot().text.others, 'อิเล็กตรอน และ อิเล็กตรอนแอนตินิวทริโน');
    sim.next();
    assert.equal(sim.getSnapshot().step, 2, 'stops at the last step');
    sim.previous();
    sim.previous();
    sim.previous();
    assert.equal(sim.getSnapshot().step, 0, 'stops at the first step');
  },
  'the total charge never changes: 0 for the neutron and +6e for carbon-14; A stays 14'() {
    const sim = new BetaExplorer();
    for (const [view, thirds] of [['quark', 0], ['nucleus', 18]]) {
      sim.reset();
      sim.setView(view);
      for (let i = 0; i < 3; i += 1) {
        assert.equal(sim.getSnapshot().totalThirds, thirds, `${view} step ${i}`);
        if (view === 'nucleus') assert.equal(sim.getSnapshot().nucleus.A, 14);
        readable(sim.getSnapshot());
        for (const width of WIDTHS) assert.ok(draw(BetaPlotter, sim.getSnapshot(), width).length > 3);
        sim.next();
      }
    }
    assert.deepEqual([sim.getSnapshot().text.name, sim.getSnapshot().text.content], ['ไนโตรเจน-14', 'โปรตอน 7 นิวตรอน 7']);
  },
  'changing the view keeps the step; an unknown view is rejected'() {
    const sim = new BetaExplorer();
    sim.next();
    sim.setView('nucleus');
    assert.equal(sim.getSnapshot().step, 1);
    assertThrows(() => sim.setView('atom'), RangeError);
  },
  'the nucleus is drawn with the right number of protons and neutrons'() {
    const sim = new BetaExplorer();
    sim.setView('nucleus');
    const count = (letter) => draw(BetaPlotter, sim.getSnapshot(), 900).filter((t) => t === letter).length;
    assert.deepEqual([count('p'), count('n')], [6, 8]);
    sim.next();
    assert.deepEqual([count('p'), count('n')], [7, 7]);
  }
});

await run('SIM03 — the principle of PET', {
  'every line joins two points of the ring and passes through the hidden point'() {
    const sim = new PetExplorer();
    for (let round = 0; round < 25; round += 1) {
      sim.add(12);
      sim.reveal();
      const { lines, source } = sim.getSnapshot();
      assert.ok(Math.hypot(source.x, source.y) < 0.75);
      for (const { a, b } of lines) {
        assertClose(Math.hypot(a.x, a.y), 1, 1e-9);
        assertClose(Math.hypot(b.x, b.y), 1, 1e-9);
        const cross = (b.x - a.x) * (source.y - a.y) - (b.y - a.y) * (source.x - a.x);
        assert.ok(Math.abs(cross) < 1e-9, 'the source is on the line');
        assert.ok((a.x - source.x) * (b.x - source.x) + (a.y - source.y) * (b.y - source.y) < 0, 'the photons leave in opposite directions');
      }
      sim.nextRound();
    }
  },
  'the answer is hidden until it is revealed, and two lines are needed for that'() {
    const sim = new PetExplorer();
    assert.equal(sim.getSnapshot().canReveal, false);
    sim.add();
    sim.reveal();
    assert.deepEqual([sim.getSnapshot().revealed, sim.getSnapshot().source], [false, null]);
    sim.add();
    assert.equal(sim.getSnapshot().source, null);
    sim.reveal();
    assert.ok(sim.getSnapshot().source);
  },
  'a marker on the point is a hit; a marker 0.2 away is not; the marker stays put after the answer'() {
    const sim = new PetExplorer();
    sim.add(2);
    sim.reveal();
    const { source } = sim.getSnapshot();
    const attempt = (dx) => { sim.reset(); sim.add(2); sim.setGuess({ x: source.x + dx, y: source.y }); sim.reveal(); return sim.getSnapshot(); };
    assert.equal(attempt(0).hit, true);
    assert.equal(attempt(HIT_DISTANCE * 0.9).hit, true);
    assert.equal(attempt(0.2).hit, false);
    assert.match(sim.getSnapshot().text.error, /^ร้อยละ 20 /);
    const before = sim.getSnapshot().guess;
    sim.setGuess({ x: 0, y: 0 });
    assert.deepEqual(sim.getSnapshot().guess, before);
  },
  'limits: 60 annihilations, a marker inside the ring, no bad numbers'() {
    const sim = new PetExplorer();
    sim.add(1000);
    assert.deepEqual([sim.getSnapshot().count, sim.getSnapshot().canAdd], [MAX_ANNIHILATIONS, false]);
    sim.setGuess({ x: 5, y: 0 });
    assertClose(sim.getSnapshot().guess.x, 0.95, 1e-9);
    assertThrows(() => sim.add(0), RangeError);
    assertThrows(() => sim.setGuess({ x: NaN, y: 0 }), TypeError);
    readable(sim.getSnapshot());
  },
  'the plotter draws every state, and a tap maps back to the ring'() {
    const sim = new PetExplorer();
    for (const width of WIDTHS) draw(PetPlotter, sim.getSnapshot(), width);
    sim.add(10);
    sim.reveal();
    for (const width of WIDTHS) assert.ok(draw(PetPlotter, sim.getSnapshot(), width).includes('ตำแหน่งจริง'));
    const { renderer } = recorder(600, 420);
    const plotter = new PetPlotter(renderer);
    plotter.render(sim.getSnapshot());
    const middle = plotter.toRing(300, 210);
    assert.ok(Math.hypot(middle.x, middle.y) < 0.2, JSON.stringify(middle));
    assert.ok(plotter.toRing(400, 210).x > 0 && plotter.toRing(300, 100).y > 0, 'right is +x and up is +y');
  }
});

await run('INFO01 — the Standard Model', {
  'all 17 particles can be chosen and give readable facts'() {
    const sim = new ParticleExplorer();
    assert.equal(PARTICLE_CHOICES.length, 17);
    for (const { id } of PARTICLE_CHOICES) {
      sim.select(id);
      readable(sim.getSnapshot());
      for (const width of WIDTHS) assert.ok(draw(ParticlePlotter, sim.getSnapshot(), width).length > 17);
    }
    sim.reset();
    assert.equal(sim.getSnapshot().text.mass, '0.510999 MeV/c²');
    assertThrows(() => sim.select('graviton'), RangeError);
  },
  'mass in kilograms and compared with the electron'() {
    const sim = new ParticleExplorer();
    assert.deepEqual([sim.getSnapshot().text.massKg, sim.getSnapshot().text.ratio], ['9.11 × 10⁻³¹ kg', '1.00 เท่า']);
    sim.select('mu');
    assert.deepEqual([sim.getSnapshot().text.massKg, sim.getSnapshot().text.ratio], ['1.88 × 10⁻²⁸ kg', '207 เท่า']);
  },
  'neutrinos get no invented mass; the photon and the gluon have none'() {
    const sim = new ParticleExplorer();
    for (const id of ['nu-e', 'nu-mu', 'nu-tau']) {
      sim.select(id);
      assert.equal(sim.getSnapshot().text.massKg, 'ยังวัดไม่ได้');
      assert.equal(sim.getSnapshot().bars.find((bar) => bar.id === id).fraction, null);
    }
    sim.select('gamma');
    assert.deepEqual([sim.getSnapshot().text.massKg, sim.getSnapshot().text.ratio], ['0', 'ไม่มีมวล']);
  },
  'every measured mass is on the logarithmic axis; on a narrow canvas only every third decade is labelled'() {
    for (const bar of new ParticleExplorer().getSnapshot().bars) if (bar.fraction !== null) assert.ok(bar.fraction > 0 && bar.fraction < 1, bar.id);
    assert.deepEqual([axisFraction(10 ** AXIS.minLog), axisFraction(10 ** AXIS.maxLog)], [0, 1]);
    const narrow = draw(ParticlePlotter, new ParticleExplorer().getSnapshot(), 260);
    assert.ok(narrow.includes('100') && !narrow.includes('10'));
    assert.ok(draw(ParticlePlotter, new ParticleExplorer().getSnapshot(), 900).includes('10'));
  }
});
