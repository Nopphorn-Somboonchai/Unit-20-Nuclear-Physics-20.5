/**
 * @file main.js
 * @description Main application entry point for the Unit 20.5 Interactive Physics Learning Portal
 * (particle physics). Composition root: renders the worked examples, initialises section navigation,
 * sets up the global error boundary, initialises offline KaTeX formula rendering and starts the
 * simulations (SIM01–SIM03, INFO01), the PRA01 practice and the EXAM01 timed practice exam while their
 * feature flags are on (shared/config.js).
 * Conforms to Physics Learning Standard (v1.13.0).
 */

import { APP_CONFIG } from './shared/config.js';
import { ELEMENTARY_CHARGE_C, SPEED_OF_LIGHT } from './shared/constants.js';

import { TabNavigatorAdapter } from './adapters/ui/tab-navigator.js';
import { WorkedExamplesUIAdapter } from './adapters/ui/worked-examples-ui.js';
import { ScrollRegionsAdapter } from './adapters/ui/scroll-regions.js';
import { PracticeUIAdapter } from './adapters/ui/practice-ui.js';
import { TimedAssessmentUIAdapter } from './adapters/ui/timed-assessment-ui.js';
import { QuarkExplorerUIAdapter } from './adapters/ui/quark-explorer-ui.js';
import { BetaExplorerUIAdapter } from './adapters/ui/beta-explorer-ui.js';
import { PetExplorerUIAdapter } from './adapters/ui/pet-explorer-ui.js';
import { ParticleExplorerUIAdapter } from './adapters/ui/particle-explorer-ui.js';
import { KaTeXAdapter } from './adapters/formula/katex-adapter.js';

setupErrorBoundary();

document.addEventListener('DOMContentLoaded', () => {
  console.log(`[Physics Portal] Initializing ${APP_CONFIG.appName} v${APP_CONFIG.version} (${APP_CONFIG.standardVersion})`);
  console.log(`[Physics Constants] e = ${ELEMENTARY_CHARGE_C} C, c = ${SPEED_OF_LIGHT} m/s`);

  verifyKaTeXLoaded();

  try {
    // 1. Render worked examples from the Physics Domain
    WorkedExamplesUIAdapter.renderAll(document);

    // 2. Initialize section & tab navigation (Home first)
    TabNavigatorAdapter.init();

    // 3. Render all offline KaTeX mathematical expressions
    renderAllMathFormulas();

    // 4. Keep sideways-scrolling equations and tables reachable by keyboard (only while they overflow)
    ScrollRegionsAdapter.init();

    // 5. SIM01–SIM03 and INFO01, 6. PRA01 — practice (20 questions) and 7. EXAM01 — timed practice exam.
    // Each is independent, so a failure in one cannot stop another or anything above.
    const { simulations, practice, exam } = APP_CONFIG.features;
    if (simulations.available) {
      initIsolated('SIM01 quarks', () => QuarkExplorerUIAdapter.init(document));
      initIsolated('SIM02 beta decay', () => BetaExplorerUIAdapter.init(document));
      initIsolated('SIM03 PET', () => PetExplorerUIAdapter.init(document));
      initIsolated('INFO01 Standard Model', () => ParticleExplorerUIAdapter.init(document));
    }
    if (practice.available) initIsolated('PRA01 practice', () => PracticeUIAdapter.init(document));
    if (exam.available) initIsolated('EXAM01 exam', () => TimedAssessmentUIAdapter.init(document));

    console.log('[Physics Portal] Unit 20.5 portal initialized successfully.');
  } catch (err) {
    console.error('[Physics Portal Error] Failed to initialize portal modules:', err);
  }
});

/** Run one optional feature; report its failure without letting it stop the rest of the portal. */
function initIsolated(label, init) {
  try {
    init();
  } catch (err) {
    console.error(`[Physics Portal Error] ${label} failed to start:`, err);
  }
}

function renderAllMathFormulas() {
  let attempts = 0;
  const maxAttempts = 20;

  const tryRender = () => {
    attempts++;
    if (typeof window.katex !== 'undefined') {
      KaTeXAdapter.renderAllMath(document.body);
    } else if (attempts < maxAttempts) {
      setTimeout(tryRender, 80);
    }
  };

  tryRender();
  if (document.readyState !== 'complete') {
    window.addEventListener('load', () => {
      KaTeXAdapter.renderAllMath(document.body);
    });
  }
}

function verifyKaTeXLoaded() {
  if (typeof window.katex !== 'undefined') {
    console.log('[KaTeX Adapter] Local offline KaTeX engine loaded successfully.');
  } else {
    console.warn('[KaTeX Adapter] KaTeX not yet ready in global context. Retrying...');
  }
}

function setupErrorBoundary() {
  window.addEventListener('error', (evt) => {
    console.error('[Global Error Boundary]', evt.message, evt.filename, evt.lineno);
  });

  window.addEventListener('unhandledrejection', (evt) => {
    console.error('[Unhandled Rejection Boundary]', evt.reason);
  });
}
