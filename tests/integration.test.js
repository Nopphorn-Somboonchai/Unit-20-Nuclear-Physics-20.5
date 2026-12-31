/**
 * @file integration.test.js
 * @description Static integration checks for the 20.5 project (no browser needed):
 *  - Domain-Centric Architecture: layers import only downwards; physics/application have no
 *    DOM / Canvas / localStorage / network / KaTeX code.
 *  - Every relative import resolves to an existing file that exports the imported name.
 *  - No residue of Units 20.1–20.4 or 19.3 in the source code or on the page.
 *  - index.html: unique ids, handler arguments valid, ARIA references resolve, worked-example
 *    placeholders exist, and a feature that is not ready yet says so instead of offering dead controls.
 *  - Dependency freeze: package.json adds nothing beyond the approved set of Unit 20.1.
 *
 *  - Lesson: the tables agree with the physics data, the notes on the sources are present, and the
 *    lesson and the simulations link to each other.
 */

import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

import { run, assert } from './helpers/harness.js';
import { APP_CONFIG, ASSESSMENT_SETTINGS, STORAGE_NAMESPACE } from '../src/shared/config.js';
import { SECTION_IDS, LEARN_TAB_IDS } from '../src/adapters/ui/tab-navigator.js';
import { WORKED_EXAMPLE_IDS, buildWorkedExample } from '../src/application/worked-examples.js';
import { PRACTICE_TEMPLATE_IDS, buildQuestion } from '../src/application/assessment-bank.js';
import { gradeAnswer } from '../src/application/assessment-rules.js';
import { ELEMENTARY_PARTICLES, FORCES } from '../src/physics/particle-data.js';
import { chargeText } from '../src/application/charge-format.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'src');
const read = (path) => readFileSync(path, 'utf8');

function listJsFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? listJsFiles(full) : full.endsWith('.js') ? [full] : [];
  });
}

/** Remove block comments and whole-line `//` comments so prose cannot trigger code checks. */
function stripComments(source) {
  return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
}

const sourceFiles = listJsFiles(SRC);
const layerOf = (file) => relative(SRC, file).split(sep)[0];
const html = read(join(ROOT, 'index.html'));

/** Parse `import ... from '<spec>'` statements (static imports only). */
function parseImports(source) {
  const imports = [];
  const pattern = /import\s+(?:([\w*\s{},]+?)\s+from\s+)?['"]([^'"]+)['"]/g;
  let match;
  while ((match = pattern.exec(source)) !== null) {
    const names = match[1]
      ? [...match[1].matchAll(/\b([A-Za-z_$][\w$]*)\b(?:\s+as\s+[\w$]+)?/g)]
          .map((m) => m[1])
          .filter((n) => n !== 'as')
      : [];
    imports.push({ spec: match[2], names, clause: match[1] ?? '' });
  }
  return imports;
}

function exportedNames(source) {
  const names = new Set();
  for (const m of source.matchAll(/export\s+(?:const|let|var|function\*?|class|async\s+function)\s+([A-Za-z_$][\w$]*)/g)) {
    names.add(m[1]);
  }
  for (const m of source.matchAll(/export\s*\{([^}]+)\}/g)) {
    m[1].split(',').forEach((part) => names.add(part.trim().split(/\s+as\s+/).pop()));
  }
  return names;
}

const ALLOWED_LAYER_IMPORTS = {
  shared: [],
  physics: ['shared', 'physics'],
  utils: ['shared', 'utils'],
  application: ['shared', 'physics', 'utils', 'application'],
  adapters: ['shared', 'physics', 'utils', 'application', 'adapters'],
  'main.js': ['shared', 'physics', 'utils', 'application', 'adapters']
};

function idsIn(markup) {
  return [...markup.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
}

function sectionMarkup(id) {
  const start = html.indexOf(`<section id="${id}"`);
  assert.ok(start >= 0, `section ${id} exists`);
  const end = html.indexOf('</section>', start);
  return html.slice(start, end);
}

function panelMarkup(id) {
  const start = html.indexOf(`<div id="${id}"`);
  assert.ok(start >= 0, `panel ${id} exists`);
  const afterTag = html.indexOf('>', start) + 1;
  const candidates = [
    html.indexOf('<div id="learn-tab-', afterTag), // next panel
    html.indexOf('<!-- References -->', afterTag), // references block after the last panel
    html.indexOf('</section>', afterTag)
  ].filter((index) => index > 0);
  return html.slice(start, Math.min(...candidates));
}

await run('Architecture — layering and purity', {
  'source tree has the expected layers and only the modules of 20.5'() {
    const layers = new Set(sourceFiles.map(layerOf));
    for (const layer of ['shared', 'physics', 'utils', 'application', 'adapters', 'main.js']) {
      assert.ok(layers.has(layer), `layer ${layer} present`);
    }
    const expected = {
      physics: ['annihilation.js', 'element-symbols.js', 'particle-data.js', 'pet-geometry.js', 'quark-model.js', 'units.js'],
      application: [
        'assessment-bank.js', 'assessment-rules.js', 'beta-explorer.js', 'charge-format.js', 'nuclide-format.js', 'particle-explorer.js',
        'pet-explorer.js', 'practice-session.js', 'quark-explorer.js', 'timed-assessment.js', 'worked-examples.js'
      ],
      'adapters/canvas': ['beta-plotter.js', 'canvas-renderer.js', 'particle-plotter.js', 'pet-plotter.js', 'plot-style.js', 'quark-plotter.js']
    };
    for (const [layer, files] of Object.entries(expected)) assert.deepEqual(readdirSync(join(SRC, layer)).sort(), files, `files of src/${layer}`);
  },
  'imports only point downwards through the layers'() {
    for (const file of sourceFiles) {
      const layer = layerOf(file);
      const allowed = ALLOWED_LAYER_IMPORTS[layer];
      assert.ok(allowed, `unknown layer for ${relative(ROOT, file)}`);
      for (const { spec } of parseImports(read(file))) {
        if (!spec.startsWith('.')) continue;
        const target = layerOf(resolve(dirname(file), spec));
        assert.ok(
          allowed.includes(target),
          `${relative(ROOT, file)} (${layer}) must not import from ${target} via "${spec}"`
        );
      }
    }
  },
  'physics, application, utils and shared contain no DOM / Canvas / storage / network / KaTeX code'() {
    const forbidden = [
      /\bdocument\b/, /\bwindow\b/, /\blocalStorage\b/, /\bsessionStorage\b/, /\bnavigator\b/,
      /\bCanvas\w*/, /\bgetContext\b/, /\bfetch\s*\(/, /\bXMLHttpRequest\b/, /\bkatex\b/i,
      /\binnerHTML\b/, /\bsetTimeout\b/, /\bsetInterval\b/, /\bMath\.random\b/, /\bDate\.now\b/
    ];
    for (const file of sourceFiles.filter((f) => ['physics', 'application', 'utils', 'shared'].includes(layerOf(f)))) {
      const code = stripComments(read(file));
      for (const pattern of forbidden) {
        assert.doesNotMatch(code, pattern, `${relative(ROOT, file)} must not use ${pattern}`);
      }
    }
  },
  'every relative import resolves and every imported name is exported'() {
    for (const file of sourceFiles) {
      for (const { spec, names, clause } of parseImports(read(file))) {
        if (!spec.startsWith('.')) continue;
        const target = resolve(dirname(file), spec);
        assert.ok(existsSync(target), `${relative(ROOT, file)}: import "${spec}" does not resolve`);
        if (clause.includes('{')) {
          const exported = exportedNames(read(target));
          const braces = clause.slice(clause.indexOf('{') + 1, clause.indexOf('}'));
          for (const raw of braces.split(',').map((s) => s.trim()).filter(Boolean)) {
            const name = raw.split(/\s+as\s+/)[0];
            assert.ok(exported.has(name), `${relative(ROOT, file)}: "${name}" is not exported by ${spec}`);
          }
        }
        assert.ok(Array.isArray(names));
      }
    }
  },
  'no source file is orphaned: every module is reachable from src/main.js'() {
    const seen = new Set();
    const visit = (file) => {
      if (seen.has(file)) return;
      seen.add(file);
      for (const { spec } of parseImports(read(file))) {
        if (spec.startsWith('.')) visit(resolve(dirname(file), spec));
      }
    };
    visit(join(SRC, 'main.js'));
    const orphans = sourceFiles.filter((file) => !seen.has(file)).map((file) => relative(ROOT, file).split(sep).join('/'));
    assert.deepEqual(orphans, []);
  }
});

/** Fail when any of the patterns is found in the source code, the page or the built bundle. */
function assertNoResidue(stale) {
  const texts = [
    ...sourceFiles.map((file) => [relative(ROOT, file), read(file)]),
    ['index.html', html],
    ['dist/bundle.js', read(join(ROOT, 'dist', 'bundle.js'))]
  ];
  for (const [name, text] of texts) {
    for (const pattern of stale) assert.doesNotMatch(text, pattern, `${name} still contains ${pattern}`);
  }
}

await run('Residue of Units 20.1–20.4 and 19.3 — nothing carried over', {
  'no key, module or activity of Unit 20.3–20.4 remains'() {
    // Words that section 20.5 itself needs stay allowed: คาร์บอน-14 (beta decay) and ปริมาณรังสี (proton therapy).
    assertNoResidue([
      /u20_[34]_/, /20\.3–20\.4/, /(chain|dating|dose|reaction)-(explorer|plotter|data)|chain-reaction\.js|decay-curve/i,
      /(Chain|Dating|Dose|Reaction)Explorer|DecayCurve/, /\bfission|\bfusion|\bc14-(bone|ship|wood)|carbon-?(14[- ])?dating/i,
      /ฟิชชัน|ฟิวชัน|ปฏิกิริยาลูกโซ่|แท่งควบคุม|หาอายุ|เทียบปริมาณรังสี/
    ]);
  },
  'no key, module or activity of Unit 20.2 remains'() {
    assertNoResidue([
      /u20_2_/, /sim01[ab]\b/i, /\bdice\b/i, /worksheet|ใบงาน/i, /teacher-?pin|โหมดครู/i, /RadiationExplorer|radiation-data/, /กิจกรรม 20\.[12]/
    ]);
    for (const path of ['assets/worksheets', 'scripts']) assert.ok(!existsSync(join(ROOT, path)), path);
  },
  'no key, module or activity of Unit 20.1 remains'() {
    // "แรงยึดเหนี่ยว" itself is allowed: section 20.5 explains the nuclear force with quarks.
    assertNoResidue([/u20_1_/, /binding[\s-]?energy/i, /neutron-?proton/i, /nuclide-data/, /พลังงานยึดเหนี่ยว|ส่วนพร่องมวล|แถบเสถียรภาพ|belt of stability/]);
    // The lesson may refer back to an earlier section, but no title or heading may name one.
    for (const [title] of html.matchAll(/<title>[^]*?<\/title>|<header[^]*?<\/header>|<h[2-4]\b[^]*?<\/h[2-4]>|<footer[^]*?<\/footer>/g)) {
      assert.doesNotMatch(title, /20\.[1-4](?!\d)/, 'index.html does not present itself as 20.1–20.4');
    }
  },
  'no Unit 19.3 key or activity remains'() {
    // The de Broglie wavelength is allowed: end-of-chapter question 26 links it to particle accelerators.
    assertNoResidue([/u19_\d_/, /davisson/i, /double[\s-]?slit/i, /wave[\s–-]?particle/i, /photoelectric/i, /ทวิภาวะ/]);
    // Coordinates inside the figures may contain 19.x.
    assert.doesNotMatch(html.replace(/<svg\b[^]*?<\/svg>/g, ''), /บทที่ 19|19\.[123]\b/, 'index.html still refers to chapter 19');
  },
  'index.html has no Firebase/auth; inputs and canvases sit only in the interactive sections'() {
    assert.doesNotMatch(html, /firebase|cloud\s*functions|signInWith|getAuth/i);
    // Canvases live ONLY inside #sec-simulations; text fields, sliders and radios live ONLY inside
    // #sec-simulations, #sec-practice and #sec-exam.
    const outsideSimulations = html.replace(sectionMarkup('sec-simulations'), '');
    assert.doesNotMatch(outsideSimulations, /<canvas\b/i, 'canvases sit only in the simulations section');
    const outsideInteractive = ['sec-simulations', 'sec-practice', 'sec-exam']
      .reduce((rest, id) => rest.replace(sectionMarkup(id), ''), html);
    assert.doesNotMatch(outsideInteractive, /<form\b|<input\b|<textarea\b|<select\b/i, 'inputs only in the simulation, practice and exam sections');
    assert.doesNotMatch(html, /<form\b|<textarea\b|<select\b/i, 'no form, textarea or select anywhere: fields are plain inputs handled by the adapters');
  },
  'index.html loads only local scripts (no CDN JavaScript)'() {
    const scripts = [...html.matchAll(/<script\b[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1]);
    assert.ok(scripts.length >= 3);
    for (const src of scripts) {
      assert.ok(src.startsWith('./'), `script "${src}" must be a local file`);
    }
    assert.ok(scripts.includes('./dist/bundle.js'));
    assert.ok(scripts.some((s) => s.includes('vendor/katex/katex.min.js')));
  }
});

await run('Project identity', {
  'config, package.json and page identify Unit 20.5'() {
    const pkg = JSON.parse(read(join(ROOT, 'package.json')));
    assert.equal(pkg.name, 'unit-20-nuclear-physics-20.5');
    assert.equal(APP_CONFIG.projectName, 'Unit-20-Nuclear-Physics-20.5');
    assert.equal(pkg.version, '0.1.0');
    assert.equal(APP_CONFIG.version, '0.1.0');
    assert.equal(APP_CONFIG.sectionNumber, '20.5');
    assert.equal(APP_CONFIG.standardVersion, 'v1.13.0');
    assert.equal(STORAGE_NAMESPACE, 'u20_5_');
    assert.match(html, /<title>[^<]*20\.5 ฟิสิกส์อนุภาค[^<]*<\/title>/);
    assert.doesNotMatch(JSON.stringify(pkg), /davisson|fission|fusion|carbon-dating|19\.3|20\.[1-4]\b/i);
    const lock = JSON.parse(read(join(ROOT, 'package-lock.json')));
    assert.deepEqual([lock.name, lock.version, lock.packages[''].name], [pkg.name, pkg.version, pkg.name]);
  },
  'course metadata (Owner-confirmed D06): semester 2 and course code ว33206 agree across page, config and README'() {
    assert.equal(APP_CONFIG.courseCode, 'ว33206');
    assert.match(html, /ว33206 ฟิสิกส์ 6 \| ภาคเรียนที่ 2 \| 6 ชั่วโมง/);
    assert.match(html, /รายวิชา ฟิสิกส์ 6 รหัสวิชา ว33206/);
    assert.match(read(join(ROOT, 'README.md')), /ว33206[^\n]*ภาคเรียนที่ 2/);
    assert.doesNotMatch(html, /ภาคเรียนที่ 1/);
  },
  'dependency freeze: the approved set of Unit 20.1'() {
    const pkg = JSON.parse(read(join(ROOT, 'package.json')));
    assert.deepEqual(Object.keys(pkg.dependencies).sort(), ['@tailwindcss/cli', 'katex', 'tailwindcss']);
    assert.deepEqual(Object.keys(pkg.devDependencies).sort(), ['@e2e-dev/web', 'e2e', 'esbuild']);
  },
  'every file named in the npm test script exists'() {
    const pkg = JSON.parse(read(join(ROOT, 'package.json')));
    const files = [...pkg.scripts.test.matchAll(/node\s+(\S+)/g)].map((m) => m[1]);
    assert.ok(files.length >= 4);
    for (const file of files) assert.ok(existsSync(join(ROOT, file)), `${file} listed in npm test must exist`);
  },
  'every feature is available, and practice and exam have a full question bank'() {
    const { learning, simulations, practice, exam } = APP_CONFIG.features;
    assert.deepEqual([learning.phase, simulations.phase, practice.phase, exam.phase], ['M3', 'M4', 'M5', 'M5']);
    assert.deepEqual([learning, simulations, practice, exam].map((feature) => feature.available), [true, true, true, true]);
    assert.equal(PRACTICE_TEMPLATE_IDS.length, ASSESSMENT_SETTINGS.practiceQuestionCount);
    assert.doesNotMatch(html, /กำลังจัดทำ/, 'nothing on the page is announced as unfinished');
    assert.ok(Object.isFrozen(APP_CONFIG.features) && Object.values(APP_CONFIG.features).every(Object.isFrozen));
  },
  'assessment values in the config match the directive (20 practice questions, 5 exam questions, 10 points, 15 minutes, pass 60%, ±3%)'() {
    assert.equal(APP_CONFIG.minRollNumber, 1);
    assert.equal(APP_CONFIG.maxRollNumber, 40);
    assert.equal(APP_CONFIG.numericAnswerTolerance, 0.03);
    assert.deepEqual(
      { ...APP_CONFIG.exam },
      { durationMinutes: 15, totalQuestions: 5, maxScore: 10, scorePerQuestion: 2, passingScore: 6, tolerancePercent: 3.0 }
    );
    assert.equal(ASSESSMENT_SETTINGS.practiceQuestionCount, 20);
    assert.equal(ASSESSMENT_SETTINGS.practiceCategories, 3);
    assert.equal(ASSESSMENT_SETTINGS.examConceptQuestions + ASSESSMENT_SETTINGS.examCalculationQuestions, APP_CONFIG.exam.totalQuestions);
    assert.ok(Object.isFrozen(ASSESSMENT_SETTINGS));
  }
});

await run('index.html — structure, handlers and accessibility', {
  'ids are unique'() {
    const ids = idsIn(html);
    const duplicates = ids.filter((id, i) => ids.indexOf(id) !== i);
    assert.deepEqual([...new Set(duplicates)], [], 'duplicate ids found');
  },
  'a section with a focusable h2 exists for every navigation target'() {
    assert.deepEqual([...SECTION_IDS], ['home', 'learn', 'simulations', 'practice', 'exam']);
    for (const id of SECTION_IDS) {
      const section = sectionMarkup(`sec-${id}`);
      assert.match(section, /<h2\b[^>]*tabindex="-1"/, `sec-${id} needs <h2 tabindex="-1">`);
    }
  },
  'tabs and panels pair up with matching ARIA references'() {
    assert.deepEqual([...LEARN_TAB_IDS], ['part-a', 'part-b', 'part-c', 'part-d', 'part-e']);
    for (const key of LEARN_TAB_IDS) {
      const tab = html.match(new RegExp(`<button[^>]*id="btn-tab-${key}"[^>]*>`));
      assert.ok(tab, `tab button btn-tab-${key}`);
      assert.match(tab[0], /role="tab"/);
      assert.match(tab[0], new RegExp(`aria-controls="learn-tab-${key}"`));
      assert.match(tab[0], /aria-selected="(true|false)"/);
      const panel = html.match(new RegExp(`<div[^>]*id="learn-tab-${key}"[^>]*>`));
      assert.ok(panel, `panel learn-tab-${key}`);
      assert.match(panel[0], /role="tabpanel"/);
      assert.match(panel[0], new RegExp(`aria-labelledby="btn-tab-${key}"`));
    }
    assert.match(html, /role="tablist"/);
  },
  'initial state shows PART A only (selected tab matches visible panel)'() {
    assert.match(html.match(/<button[^>]*id="btn-tab-part-a"[^>]*>/)[0], /aria-selected="true"/);
    assert.doesNotMatch(html.match(/<div[^>]*id="learn-tab-part-a"[^>]*>/)[0], /\bhidden\b/);
    for (const key of ['part-b', 'part-c', 'part-d', 'part-e']) {
      assert.match(html.match(new RegExp(`<div[^>]*id="learn-tab-${key}"[^>]*>`))[0], /\bhidden\b/);
    }
  },
  'inline handlers call registered functions with valid arguments'() {
    const registered = new Set(['showSection', 'switchLearnTab', 'openLearnPart', 'openSimulation', 'toggleMobileMenu']);
    const ids = new Set(idsIn(html));
    const handlers = [...html.matchAll(/onclick="(\w+)\(([^)]*)\)"/g)];
    assert.ok(handlers.length > 15);
    for (const [, fn, rawArg] of handlers) {
      assert.ok(registered.has(fn), `onclick calls unregistered function ${fn}`);
      const arg = rawArg.replace(/['"]/g, '');
      if (fn === 'showSection') assert.ok(SECTION_IDS.includes(arg), `showSection('${arg}') is not a section`);
      if (fn === 'openSimulation') assert.ok(ids.has(arg) && ids.has(`${arg}-title`), `openSimulation('${arg}') has no card`);
      if (fn === 'switchLearnTab' || fn === 'openLearnPart') {
        assert.ok(LEARN_TAB_IDS.includes(arg), `${fn}('${arg}') is not a tab`);
      }
    }
  },
  'data-nav-target values, aria-controls and aria-labelledby all resolve'() {
    const ids = new Set(idsIn(html));
    for (const [, target] of html.matchAll(/data-nav-target="([^"]+)"/g)) {
      assert.ok(SECTION_IDS.includes(target), `data-nav-target="${target}" is not a section`);
    }
    for (const [, ref] of html.matchAll(/aria-(?:controls|labelledby)="([^"]+)"/g)) {
      assert.ok(ids.has(ref), `ARIA reference "${ref}" has no matching id`);
    }
  },
  'header buttons have unique ids'() {
    assert.equal((html.match(/id="btn-header-home"/g) ?? []).length, 1);
    assert.equal((html.match(/id="btn-mobile-home"/g) ?? []).length, 1);
    assert.match(html, /id="btn-mobile-menu"[^>]*aria-expanded="false"[^>]*aria-controls="mobile-menu"/);
  },
  'skip link, main landmark, lang and viewport are present'() {
    assert.match(html, /<html lang="th">/);
    assert.match(html, /name="viewport"/);
    assert.match(html, /<a href="#main-content" class="skip-link">/);
    assert.match(html, /<main id="main-content"/);
  },
  'skip link does not rely on sr-only (Font Awesome CDN ships an unlayered .sr-only that defeats focus:not-sr-only)'() {
    const skipLink = html.match(/<a href="#main-content"[^>]*>/)[0];
    assert.doesNotMatch(skipLink, /sr-only/);
    const css = read(join(ROOT, 'assets', 'styles', 'main.css'));
    assert.match(css, /\.skip-link\s*\{[^}]*position:\s*absolute/);
    assert.match(css, /\.skip-link:focus\s*\{[^}]*top:\s*0\.5rem/);
  },
  'sideways-scrolling equations and tables are keyboard-reachable only while they overflow (STB-04)'() {
    const adapterPath = join(SRC, 'adapters', 'ui', 'scroll-regions.js');
    assert.ok(existsSync(adapterPath), 'scroll-regions adapter exists in the UI adapter layer');
    const adapter = stripComments(read(adapterPath));
    // Targets both kinds of scroller found in the page, gives a name + role, and is conditional on overflow.
    assert.match(adapter, /\.overflow-x-auto,\s*\.katex-display/);
    assert.match(adapter, /setAttribute\('tabindex',\s*'0'\)/);
    assert.match(adapter, /setAttribute\('role',\s*role\)/);
    assert.match(adapter, /setAttribute\('aria-label',\s*label\)/);
    assert.match(adapter, /scrollWidth\s*-\s*element\.clientWidth\s*>/);
    assert.match(adapter, /removeAttribute\('tabindex'\)/, 'access is removed again when content stops overflowing');
    // Must not observe the attributes it writes (no self-triggering loop).
    assert.match(adapter, /attributeFilter:\s*\['class',\s*'hidden'\]/);
    // Wired from the composition root; the page itself carries no permanent tab stop on scroll wrappers.
    assert.match(stripComments(read(join(SRC, 'main.js'))), /ScrollRegionsAdapter\.init\(\)/);
    assert.doesNotMatch(html, /overflow-x-auto[^"]*"[^>]*tabindex/);
    // Visible focus indicator that is not clipped by an overflow ancestor.
    const css = read(join(ROOT, 'assets', 'styles', 'main.css'));
    assert.match(css, /\[data-scroll-region\]:focus-visible\s*\{[^}]*outline:\s*3px solid[^}]*outline-offset:\s*-3px/);
  },
  'every image-like SVG with meaning has a text alternative and icons are hidden from AT'() {
    for (const svg of html.matchAll(/<svg\b[^>]*>/g)) {
      const tag = svg[0];
      assert.ok(/role="img"/.test(tag) || /aria-hidden="true"/.test(tag), `svg without role/aria-hidden: ${tag.slice(0, 80)}`);
      if (/role="img"/.test(tag)) assert.match(tag, /aria-label="[^"]{10,}"/);
    }
    for (const icon of html.matchAll(/<i class="fa-[^"]*"([^>]*)>/g)) {
      assert.match(icon[1], /aria-hidden="true"/, 'decorative Font Awesome icon needs aria-hidden');
    }
  },
  'data tables have captions and scoped header cells'() {
    const tables = [...html.matchAll(/<table\b[\s\S]*?<\/table>/g)].map((m) => m[0]);
    assert.equal(tables.length, 10);
    for (const table of tables) {
      assert.match(table, /<caption\b/);
      assert.match(table, /<th scope="col"/);
    }
  }
});

await run('index.html — learning content (PART A–E)', {
  'every worked-example placeholder maps to a registered example and each example is used once'() {
    const used = [...html.matchAll(/data-worked-example="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(used, [...WORKED_EXAMPLE_IDS], 'the cards in the order of the lesson');
  },
  'no worked example or table of the lesson prints the answer of a question written for this site'() {
    const printed = [
      ...['de-broglie', 'muon-mass'].map((id) => buildWorkedExample(id).answer).map((a) => a.wavelength ?? a.massKg),
      ...[...html.matchAll(/ประมาณ (\d+) เท่า/g)].map((m) => Number(m[1]))
    ];
    assert.ok(printed.length >= 5, String(printed));
    const contexts = [{ mode: 'standard' }];
    for (let studentNumber = 1; studentNumber <= 40; studentNumber += 1) for (const seed of [1, 2, 3]) contexts.push({ mode: 'random', studentNumber, seed });
    for (const context of contexts) {
      for (const id of ['N3', 'N4', 'N5', 'A4']) {
        for (const value of printed) assert.notEqual(gradeAnswer(buildQuestion(id, context), String(value)).status, 'correct', `${id} ${JSON.stringify(context)}: ${value}`);
      }
    }
  },
  'the four learning objectives and the 6 hours of the teacher manual are on the home page'() {
    const home = sectionMarkup('sec-home');
    for (const text of [
      'ใช้เวลาเรียนประมาณ 6 ชั่วโมง', 'ยกตัวอย่างการค้นคว้าวิจัยที่ค้นพบอนุภาคมูลฐาน', 'ระบุชนิดและสมบัติของอนุภาคมูลฐาน',
      'อธิบายพฤติกรรมและอันตรกิริยาของอนุภาคมูลฐานโดยอาศัยแบบจำลองมาตรฐาน', 'ยกตัวอย่างประโยชน์ที่ได้จากการค้นคว้าวิจัยด้านฟิสิกส์อนุภาค'
    ]) assert.ok(home.includes(text), `home page should contain "${text}"`);
  },
  'every PART has its heading with the textbook section it belongs to'() {
    const headings = {
      a: '20.5.1 อนุภาคมูลฐานและปฏิอนุภาค', b: '20.5.1 จากมีซอนถึงควาร์ก', c: '20.5.2 แบบจำลองมาตรฐาน',
      d: '20.5.2 อธิบายธรรมชาติด้วยควาร์ก', e: '20.5.3 ประโยชน์จากการวิจัยฟิสิกส์อนุภาค'
    };
    for (const [part, text] of Object.entries(headings)) {
      const panel = panelMarkup(`learn-tab-part-${part}`);
      assert.match(panel, new RegExp(`<h3[^]*?PART ${part.toUpperCase()} · ${text}`), `PART ${part.toUpperCase()}`);
      assert.equal(panel.includes('กำลังจัดทำ'), !APP_CONFIG.features.learning.available, `PART ${part.toUpperCase()}: notice follows the feature flag`);
    }
  },
  'every nuclear equation printed on the page keeps the sums of A and of Z'() {
    for (const [, latex] of html.matchAll(/\\[[(]([^<]*?\\rightarrow[^<]*?)\\[\])]/g)) {
      if (/\{A|\{Z|xrightarrow|cdots|\\ldots|quad/.test(latex)) continue;
      const sides = latex.split('\\rightarrow').map((side) =>
        [...side.matchAll(/(\d*)\s*(?:\\,)?\{\}\^\{([+-]?\d+)\}_\{([+-]?\d+)\}/g)]
          .reduce(([a, z], m) => [a + Number(m[1] || 1) * Number(m[2]), z + Number(m[1] || 1) * Number(m[3])], [0, 0]));
      if (sides.length !== 2 || sides[0][0] === 0) continue;
      assert.deepEqual(sides[0], sides[1], `not balanced: ${latex}`);
    }
  },
  'no symbol sits in a heading that CSS prints in capitals (t would become T, n would become N)'() {
    for (const [, title] of html.matchAll(/class="sim-formula-title[^"]*"[^>]*>([^<]*)</g)) assert.doesNotMatch(title, /[a-zα-ω]/, title);
  },
  'the particle tables show exactly the data of the physics module'() {
    const cells = (name) => {
      const table = html.match(new RegExp(`<table\\b[^>]*data-table="${name}"[^]*?</table>`))[0];
      return [...table.matchAll(/<tr\b[^]*?<\/tr>/g)].slice(1).map(([row]) =>
        [...row.matchAll(/<t[hd]\b[^>]*>([^]*?)<\/t[hd]>/g)].map((m) => m[1].replace(/<[^>]+>/g, '').trim()));
    };
    const rows = [...cells('matter'), ...cells('bosons')];
    assert.equal(rows.length, ELEMENTARY_PARTICLES.length);
    for (const item of ELEMENTARY_PARTICLES) {
      const row = rows.find(([name]) => name.startsWith(`${item.nameTh} `));
      assert.ok(row, item.nameTh);
      assert.equal(row[1], item.bothSigns ? '+e หรือ −e' : chargeText(item.chargeThirds), `${item.nameTh}: charge`);
      assert.equal(row[2], item.massLabel, `${item.nameTh}: mass`);
    }
    const strengths = { strong: '1', electromagnetic: '10⁻²', weak: '10⁻⁵', gravity: '10⁻³⁹' };
    const forces = cells('forces');
    assert.equal(forces.length, 4);
    for (const [id, text] of Object.entries(strengths)) {
      assert.ok(forces.find(([name]) => name === FORCES[id].nameTh)[1].endsWith(text), id);
    }
  },
  'no number on the page shows a floating-point error'() {
    assert.doesNotMatch(html.replace(/<svg\b[^]*?<\/svg>/g, ''), /\d\.\d{7,}/);
  },
  'the lesson has the seven check questions, the misconceptions and end-of-chapter questions 26, 28, 29 and 38'() {
    const last = panelMarkup('learn-tab-part-e');
    const check = last.slice(last.indexOf('คำถามตรวจสอบความเข้าใจ 20.5'), last.indexOf('สรุปหัวข้อ 20.5'));
    assert.equal((check.match(/<details\b/g) ?? []).length, 7);
    const misconceptions = Object.fromEntries([...'abcde'].map((k) => [k, (panelMarkup(`learn-tab-part-${k}`).match(/แนวคิดที่ถูกต้อง/g) ?? []).length]));
    assert.deepEqual(misconceptions, { a: 1, b: 0, c: 2, d: 1, e: 0 });
    for (const [part, number] of [['a', 38], ['b', 26], ['c', 29], ['d', 28]]) assert.match(panelMarkup(`learn-tab-part-${part}`), new RegExp(`ข้อ ${number}`), `question ${number}`);
  },
  'where the textbook differs from another source, the page says so'() {
    const notes = { a: ['175 เมตร', 'พ.ศ. 2473', 'ไพออนหลายอนุภาค'], b: ['พ.ศ. 2503'], c: ['รับรู้ได้เฉพาะควาร์ก'], d: ['อนุภาคประกอบ'], e: ['แสงปกติ', 'จอห์นสัน'] };
    for (const [part, texts] of Object.entries(notes)) {
      const amber = [...panelMarkup(`learn-tab-part-${part}`).matchAll(/<div class="[^"]*bg-amber-50[^"]*"[^]*?<\/div>/g)].map((m) => m[0]).join('');
      for (const text of texts) assert.ok(amber.includes(text), `PART ${part.toUpperCase()}: ${text}`);
    }
  },
  'topics outside the textbook section are not taught'() {
    assert.doesNotMatch(html, /ประจุสี|แบริออน|แฮดรอน|ไฟน์แมน|Feynman/);
  },
  'sources are disclosed, without copying the source files into the repository'() {
    assert.match(html, /แหล่งอ้างอิงของเนื้อหา/);
    assert.match(html, /หนังสือเรียน/);
    assert.match(html, /คู่มือครู/);
    assert.deepEqual(readdirSync(ROOT).filter((name) => /^PhysicsBook/i.test(name)), []);
  },
  'every photograph is local, described, credited and linked to its original and its licence'() {
    const photos = [...html.matchAll(/<figure\b[^>]*data-photo="([^"]+)"[^>]*>([^]*?)<\/figure>/g)];
    const licences = {
      'lhc-map.webp': ['Andrzej Barabasz', 'by-sa/4.0'], 'lhc-tunnel.webp': ['ESO', 'licenses/by/4.0'],
      'accelerator-complex-2022.webp': ['Fabienne Landua', 'licenses/by/4.0'], 'cms-detector.webp': ['Tighef', 'by-sa/3.0'], 'antimatter-factory.webp': ['Mramoeba', 'publicdomain/zero/1.0']
    };
    assert.deepEqual(photos.map((m) => m[1]), Object.keys(licences));
    assert.equal((html.match(/<img\b/g) ?? []).length, photos.length, 'no image without a credit');
    for (const [, file, markup] of photos) {
      const [author, licence] = licences[file];
      assert.ok(markup.includes(`<img src="assets/images/cern/${file}"`), file);
      assert.match(markup, /alt="[^"]{30,}"/, file);
      assert.match(markup, /width="\d+" height="\d+" loading="lazy"/, file);
      const credit = markup.slice(markup.indexOf('ภาพ: '));
      assert.ok(credit.startsWith(`ภาพ: ${author}`), `${file}: author`);
      assert.match(credit, /https:\/\/commons\.wikimedia\.org\/wiki\/File:/, file);
      assert.ok(credit.includes(`https://creativecommons.org/${licence.startsWith('by') ? `licenses/${licence}` : licence}/`), `${file}: licence`);
      assert.match(credit, /ย่อขนาด|แปลงเป็น WebP/, `${file}: says what was changed`);
    }
  },
  'every label of the accelerator diagram is explained in the lesson'() {
    const terms = [...panelMarkup('learn-tab-part-b').matchAll(/<dt\b[^>]*>([^<]+)/g)].flatMap((m) => m[1].split(',')).map((term) => term.trim());
    const labels = ['CMS', 'ATLAS', 'ALICE', 'LHCb', 'LHC', 'SPS', 'PS', 'BOOSTER', 'LINAC 3', 'LINAC 4', 'LEIR', 'AD', 'ELENA', 'ISOLDE', 'REX/HIE-ISOLDE', 'MEDICIS', 'n_TOF',
      'AWAKE', 'HiRadMat', 'CLEAR', 'North Area', 'East Area', 'Neutrino Platform', 'RIBs', 'Ions', 'H⁻', 'p', '\\(\\bar{\\text{p}}\\)', 'n', 'e⁻', 'μ', 'TT2', 'TT10', 'TT20', 'TT40', 'TT41', 'TT42', 'TT60', 'TT66', 'TI2', 'TI8'];
    assert.deepEqual([...terms].sort(), [...labels].sort());
  },
  'the image files are all used and light enough for a phone, and the originals stay out of the site'() {
    const folder = join(ROOT, 'assets', 'images', 'cern');
    const files = readdirSync(folder);
    assert.deepEqual(files.sort(), [...html.matchAll(/data-photo="([^"]+)"/g)].map((m) => m[1]).sort());
    const sizes = files.map((name) => statSync(join(folder, name)).size);
    assert.ok(Math.max(...sizes) <= 250 * 1024, 'at most 250 KB each');
    assert.ok(sizes.reduce((sum, size) => sum + size, 0) <= 1024 * 1024, 'at most 1 MB together');
    assert.doesNotMatch(html, /["'(/]pic\//);
    assert.match(read(join(ROOT, '.gitignore')), /^\/pic\/$/m);
  }
});

await run('index.html — practice and exam sections', {
  'the state of each section and home card follows its feature flag, and every section offers a way back'() {
    const cards = [...html.matchAll(/<button[^>]*data-nav-card="(\w+)"[^>]*data-availability="(\w+)"[^>]*>([\s\S]*?)<\/button>/g)];
    assert.deepEqual(cards.map((c) => c[1]), ['learn', 'simulations', 'practice', 'exam']);
    const flags = { learn: 'learning', simulations: 'simulations', practice: 'practice', exam: 'exam' };
    for (const [, id, state, body] of cards) {
      const { available } = APP_CONFIG.features[flags[id]];
      assert.equal(state, available ? 'available' : 'unavailable', `home card ${id}`);
      assert.equal(body.includes('กำลังจัดทำ'), !available, `home card ${id} says when it is not ready`);
      const section = sectionMarkup(`sec-${id}`);
      if (id !== 'learn') assert.match(section, new RegExp(`^<section id="sec-${id}" data-availability="${state}"`));
      assert.equal(section.includes('กำลังจัดทำ'), !available, `section ${id} says when it is not ready`);
      assert.match(section, /showSection\('home'\)/, `${id} offers a way back to the home page`);
    }
    const menu = html.slice(html.indexOf('<nav id="mobile-menu"'), html.indexOf('</nav>', html.indexOf('<nav id="mobile-menu"')));
    for (const target of ['learn', 'simulations', 'practice', 'exam']) {
      assert.match(menu, new RegExp(`data-nav-target="${target}"`), `mobile menu offers ${target}`);
    }
  },
  'the controls of practice and exam stay hidden until their feature flag is on'() {
    for (const id of ['practice', 'exam']) {
      const { available } = APP_CONFIG.features[id];
      const section = sectionMarkup(`sec-${id}`);
      const wrapper = section.match(new RegExp(`<div id="${id}-ready" class="([^"]*)"`));
      assert.equal(wrapper !== null && /\bhidden\b/.test(wrapper[1]), !available, `#${id}-ready`);
      assert.equal(section.includes(`id="${id}-pending"`), !available, `#${id}-pending`);
      assert.doesNotMatch(section, /<canvas|<form|<select|<textarea|<script|innerHTML/i);
    }
    assert.match(sectionMarkup('sec-practice'), /showSection\('learn'\)/, 'practice links back to the lesson');
    assert.match(sectionMarkup('sec-practice'), /ปรนัย 10 ข้อ[^]*ตัวเลข 5 ข้อ[^]*วิเคราะห์ \(5 ข้อ\)/, 'the 10 / 5 / 5 split of decision R4-D02');
  },
  'every element the PRA01 and EXAM01 adapters look up exists in the page'() {
    const ids = new Set(idsIn(html));
    for (const file of ['practice-ui.js', 'timed-assessment-ui.js']) {
      const code = stripComments(read(join(SRC, 'adapters', 'ui', file)));
      const wanted = [...code.matchAll(/\bq\('#([\w-]+)'\)/g)].map((m) => m[1]);
      assert.ok(wanted.length >= 12, `${file} looks up its elements through q()`);
      for (const id of wanted) assert.ok(ids.has(id), `${file}: #${id} is missing from index.html`);
    }
    const practiceModes = [...sectionMarkup('sec-practice').matchAll(/<input type="radio" name="practice-mode" value="(\w+)"/g)].map((m) => m[1]);
    assert.deepEqual(practiceModes, ['standard', 'random'], 'Standard Mode and Random Mode are both offered');
  },
  'the page ships no answers, names or scores: results are filled in by the adapters only'() {
    const practice = sectionMarkup('sec-practice');
    const exam = sectionMarkup('sec-exam');
    for (const id of ['practice-question', 'practice-navigator']) {
      assert.match(practice, new RegExp(`<div id="${id}"[^>]*></div>`), `#${id} is empty in the static page`);
    }
    for (const id of ['exam-question', 'exam-navigator', 'exam-result-summary']) {
      assert.match(exam, new RegExp(`<div id="${id}"[^>]*></div>`), `#${id} is empty in the static page`);
    }
    assert.match(exam, /<ol id="exam-result-review"[^>]*><\/ol>/);
    for (const field of ['exam-name', 'exam-class', 'exam-number', 'practice-number']) {
      const input = html.match(new RegExp(`<input id="${field}"[^>]*>`))[0];
      assert.doesNotMatch(input, /\svalue=/, `${field} is not pre-filled`);
      assert.match(input, /\bmaxlength="\d+"/, `${field} has a length limit`);
      assert.match(input, /autocomplete="off"/, `${field} is not auto-completed by the browser`);
    }
    assert.doesNotMatch(practice + exam, /คะแนนที่ได้/, 'no worked answers or scores in the static markup');
  },
  'EXAM01 start screen: warning panel, then identity fields, then back and start buttons; rules come from EXAM_RULES'() {
    const exam = sectionMarkup('sec-exam');
    const start = exam.slice(exam.indexOf('id="exam-start-view"'), exam.indexOf('id="exam-running-view"'));
    const order = [start.indexOf('อ่านก่อนเริ่มสอบ'), start.indexOf('id="exam-name"'), start.indexOf('id="exam-number"'), start.indexOf('id="exam-start"')];
    assert.ok(order.every((index) => index >= 0), 'warning panel, name, number and start button all exist');
    assert.deepEqual([...order].sort((a, b) => a - b), order, 'warning panel, identity fields, start button in that order');
    assert.ok(start.indexOf("showSection('home')") < start.indexOf('id="exam-start"'), 'the back button comes before the start button');
    for (const [, key] of start.matchAll(/data-exam-rule="(\w+)"/g)) {
      assert.match(start, new RegExp(`<strong data-exam-rule="${key}"></strong>`), `${key} is filled in by the adapter, not hard-coded`);
    }
    for (const key of ['questionCount', 'totalScore', 'durationMinutes', 'passingScore', 'tolerancePercent']) {
      assert.match(start, new RegExp(`data-exam-rule="${key}"`), `the start screen states ${key}`);
    }
    assert.match(start, /Local Storage/, 'the privacy note says results stay in this browser');
  },
  'the exam asks for the minimum identity only: name, class, student number (no student ID, email, phone or birth date)'() {
    const exam = sectionMarkup('sec-exam');
    const fields = [...exam.matchAll(/<input id="([\w-]+)"/g)].map((m) => m[1]);
    assert.deepEqual(fields, ['exam-name', 'exam-class', 'exam-number']);
    assert.doesNotMatch(html, /รหัสนักเรียน|เลขประจำตัว|อีเมล|เบอร์โทร|วันเกิด|type="email"|type="tel"|type="date"/);
  }
});

await run('index.html — Simulations section', {
  'SIM01, SIM02, SIM03 and INFO01 have their card with a focusable title, in order'() {
    const section = sectionMarkup('sec-simulations');
    assert.deepEqual([...section.matchAll(/data-sim="(\w+)"/g)].map((m) => m[1]), ['sim01', 'sim02', 'sim03', 'info01']);
    for (const id of ['sim01', 'sim02', 'sim03', 'info01']) {
      assert.match(section, new RegExp(`<h3 id="${id}-title" tabindex="-1"`), id);
      assert.match(section, new RegExp(`<a href="#${id}"`), `${id} is in the list at the top`);
    }
    assert.match(section, /openLearnPart\('part-[a-e]'\)/, 'a link back to the theory');
  },
  'every card has a canvas with a name, a live status line, read-outs, a reset and its limits'() {
    const section = sectionMarkup('sec-simulations');
    const cards = section.split(/(?=<div [^>]*id="(?:sim0[123]|info01)")/).slice(1);
    assert.equal(cards.length, 4);
    for (const card of cards) {
      const id = card.match(/id="(\w+)"/)[1];
      assert.match(card, new RegExp(`<canvas[^>]*id="${id}-canvas"[^>]*role="img"[^>]*aria-label="[^"]{10,}"`), id);
      assert.match(card, new RegExp(`id="${id}-description"[^>]*(role="status"|aria-live="polite")|(role="status"|aria-live="polite")[^>]*id="${id}-description"`), id);
      assert.match(card, new RegExp(`<button[^>]*id="${id}-reset"`), id);
      assert.ok((card.match(/data-value="/g) ?? []).length >= 4, id);
      assert.match(card, /ข้อจำกัด/, `${id} states its limits`);
    }
  },
  'the lesson links to every simulation, and every simulation links back'() {
    const links = [...html.matchAll(/data-link="(\w+)"/g)].map((m) => m[1]);
    assert.deepEqual([...links].sort(), ['info01', 'sim01', 'sim02', 'sim03']);
    for (const id of links) assert.match(html, new RegExp(`openSimulation\\('${id}'\\)`), id);
    assert.equal((sectionMarkup('sec-simulations').match(/openLearnPart\('part-[cde]'\)/g) ?? []).length >= 4, true);
  },
  'the adapters of the simulations write text only, use no timer or random number, and plotters only draw'() {
    for (const file of ['simulation-view.js', 'quark-explorer-ui.js', 'beta-explorer-ui.js', 'pet-explorer-ui.js', 'particle-explorer-ui.js']) {
      assert.doesNotMatch(stripComments(read(join(SRC, 'adapters', 'ui', file))), /innerHTML|insertAdjacentHTML|setTimeout|setInterval|requestAnimationFrame|Math\.random|localStorage/, file);
    }
    for (const file of readdirSync(join(SRC, 'adapters', 'canvas'))) {
      for (const { spec } of parseImports(read(join(SRC, 'adapters', 'canvas', file)))) assert.match(spec, /^\.\/|^\.\.\/\.\.\/shared\//, `${file}: ${spec}`);
    }
  }
});
