(() => {
  // src/shared/config.js
  var STORAGE_NAMESPACE = "u20_5_";
  var APP_CONFIG = {
    appName: "Physics Unit 20.5: Particle Physics",
    projectName: "Unit-20-Nuclear-Physics-20.5",
    version: "0.1.0",
    standardVersion: "v1.13.0",
    courseCode: "\u0E2733206",
    courseName: "\u0E1F\u0E34\u0E2A\u0E34\u0E01\u0E2A\u0E4C 6 (\u0E21.6)",
    chapterNumber: 20,
    sectionNumber: "20.5",
    chapterTitleTh: "\u0E1F\u0E34\u0E2A\u0E34\u0E01\u0E2A\u0E4C\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E23\u0E4C\u0E41\u0E25\u0E30\u0E1F\u0E34\u0E2A\u0E34\u0E01\u0E2A\u0E4C\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04 (20.5 \u0E1F\u0E34\u0E2A\u0E34\u0E01\u0E2A\u0E4C\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04)",
    chapterTitleEn: "Nuclear and Particle Physics: 20.5 Particle Physics",
    schoolName: "\u0E42\u0E23\u0E07\u0E40\u0E23\u0E35\u0E22\u0E19\u0E2B\u0E49\u0E2D\u0E07\u0E2A\u0E2D\u0E19\u0E28\u0E36\u0E01\u0E29\u0E32 \u0E43\u0E19\u0E1E\u0E23\u0E30\u0E2D\u0E38\u0E1B\u0E16\u0E31\u0E21\u0E20\u0E4C\u0E2F",
    author: "Nopphorn Somboonchai",
    /**
     * Feature availability. `phase` is the milestone of the R4 plan that delivers the feature: M3 the
     * learning content, M4 the simulations (SIM01–SIM03) and the INFO01 chart, M5 PRA01 (20-question
     * practice) and EXAM01 (5-question timed practice exam). All of them are available; main.js does not start the adapters of
     * a feature that is switched off.
     */
    features: Object.freeze({
      learning: Object.freeze({ available: true, phase: "M3" }),
      simulations: Object.freeze({ available: true, phase: "M4" }),
      practice: Object.freeze({ available: true, phase: "M5" }),
      exam: Object.freeze({ available: true, phase: "M5" })
    }),
    // --- Baseline values of the practice and the timed exam (decision R4-D02). ---
    minRollNumber: 1,
    maxRollNumber: 40,
    numericAnswerTolerance: 0.03,
    // ±3% by default; a question may set its own (0 = every digit, decision R2-D03)
    exam: {
      durationMinutes: 15,
      totalQuestions: 5,
      maxScore: 10,
      scorePerQuestion: 2,
      passingScore: 6,
      // 60%
      tolerancePercent: 3
      // ±3% for numeric answers
    },
    storageKeys: {
      examResult: `${STORAGE_NAMESPACE}exam_latest_result`,
      examSession: `${STORAGE_NAMESPACE}exam_active_session`,
      userPreferences: `${STORAGE_NAMESPACE}user_prefs`
    }
  };
  var ASSESSMENT_SETTINGS = Object.freeze({
    practiceQuestionCount: 20,
    practiceCategories: 3,
    examConceptQuestions: 3,
    examCalculationQuestions: 2,
    studentNumberRange: Object.freeze({
      min: APP_CONFIG.minRollNumber,
      max: APP_CONFIG.maxRollNumber
    }),
    maxGenerationRetries: 3,
    maxAnswerLength: 40,
    fullNameLength: Object.freeze({ min: 2, max: 60 }),
    classroomLength: Object.freeze({ min: 1, max: 20 })
  });

  // src/shared/constants.js
  var SPEED_OF_LIGHT = 2998e5;
  var ELEMENTARY_CHARGE_C = 1602e-22;
  var PLANCK_CONSTANT = 6626e-37;

  // src/adapters/formula/katex-adapter.js
  var KaTeXAdapter = class {
    /**
     * Render LaTeX string into a target DOM element
     * @param {string} latex
     * @param {HTMLElement|string} elementOrId
     * @param {boolean} [displayMode=false]
     * @returns {boolean}
     */
    static render(latex, elementOrId, displayMode = false) {
      if (typeof document === "undefined") return false;
      const el3 = typeof elementOrId === "string" ? document.getElementById(elementOrId) : elementOrId;
      if (!el3) {
        console.warn(`[KaTeXAdapter] Target element "${elementOrId}" not found in DOM`);
        return false;
      }
      if (typeof window.katex === "undefined") {
        el3.textContent = latex;
        return false;
      }
      try {
        window.katex.render(latex, el3, {
          displayMode,
          throwOnError: false,
          strict: false,
          output: "htmlAndMathml"
        });
        return true;
      } catch (err) {
        console.error("[KaTeXAdapter] KaTeX render error:", err);
        el3.textContent = latex;
        return false;
      }
    }
    /**
     * Render LaTeX string to HTML string
     * @param {string} latex
     * @param {boolean} [displayMode=false]
     * @returns {string}
     */
    static renderToString(latex, displayMode = false) {
      if (typeof window === "undefined" || typeof window.katex === "undefined") {
        return latex;
      }
      try {
        return window.katex.renderToString(latex, {
          displayMode,
          throwOnError: false,
          strict: false,
          output: "htmlAndMathml"
        });
      } catch {
        return latex;
      }
    }
    /**
     * Safely scan and render all mathematical formulas in a container element
     * @param {HTMLElement|string} [container=document.body]
     */
    static renderAllMath(container = document.body) {
      if (typeof document === "undefined") return;
      const targetEl = typeof container === "string" ? document.getElementById(container) : container;
      if (!targetEl) return;
      if (typeof window !== "undefined" && typeof window.renderMathInElement === "function") {
        try {
          window.renderMathInElement(targetEl, {
            delimiters: [
              { left: "$$", right: "$$", display: true },
              { left: "\\[", right: "\\]", display: true },
              { left: "\\(", right: "\\)", display: false },
              { left: "$", right: "$", display: false }
            ],
            ignoredTags: ["script", "noscript", "style", "textarea", "pre", "code", "input", "select", "option"],
            throwOnError: false,
            strict: false,
            errorColor: "#ef4444"
          });
        } catch (err) {
          console.warn("[KaTeXAdapter] renderMathInElement failed:", err);
        }
      }
    }
  };

  // src/adapters/ui/tab-navigator.js
  var SECTION_IDS = Object.freeze(["home", "learn", "simulations", "practice", "exam"]);
  var LEARN_TAB_IDS = Object.freeze(["part-a", "part-b", "part-c", "part-d", "part-e"]);
  var TAB_ACTIVE_CLASS = "flex-1 min-w-[160px] text-center py-2.5 text-xs md:text-sm font-bold rounded-lg transition-all duration-200 bg-white text-blue-600 shadow-sm cursor-pointer";
  var TAB_INACTIVE_CLASS = "flex-1 min-w-[160px] text-center py-2.5 text-xs md:text-sm font-bold rounded-lg transition-all duration-200 text-slate-500 hover:text-slate-800 hover:bg-slate-200/50 cursor-pointer";
  var TabNavigatorAdapter = class {
    static currentSection = "home";
    static currentLearnTab = "part-a";
    /**
     * Switch between primary sections.
     * @param {'home'|'learn'|'simulations'|'practice'|'exam'} targetSection
     * @param {{ focus?: boolean }} [options] - Move focus to the section heading (default true).
     * @throws {RangeError} For an unknown section id.
     */
    static showSection(targetSection, { focus = true } = {}) {
      if (!SECTION_IDS.includes(targetSection)) {
        throw new RangeError(`Unknown section: "${targetSection}"`);
      }
      this.currentSection = targetSection;
      if (typeof document === "undefined") return;
      SECTION_IDS.forEach((sec) => {
        const el3 = document.getElementById(`sec-${sec}`);
        if (el3) el3.classList.toggle("hidden", sec !== targetSection);
      });
      document.querySelectorAll("[data-nav-target]").forEach((btn) => {
        if (btn.dataset.navTarget === targetSection) {
          btn.setAttribute("aria-current", "page");
        } else {
          btn.removeAttribute("aria-current");
        }
      });
      this.setMobileMenuOpen(false);
      if (targetSection === "learn") {
        this.switchLearnTab(this.currentLearnTab);
      }
      if (typeof requestAnimationFrame === "function") {
        requestAnimationFrame(() => {
          const activeContainer = document.getElementById(`sec-${targetSection}`);
          if (activeContainer) KaTeXAdapter.renderAllMath(activeContainer);
        });
      }
      if (focus) {
        window.scrollTo({ top: 0, behavior: "auto" });
        const heading = document.querySelector(`#sec-${targetSection} h2`);
        if (heading) heading.focus({ preventScroll: true });
      }
    }
    /**
     * Switch between the 5 Learn sub-tabs (PART A–E).
     * @param {'part-a'|'part-b'|'part-c'|'part-d'|'part-e'} tabId
     * @throws {RangeError} For an unknown tab id.
     */
    static switchLearnTab(tabId) {
      if (!LEARN_TAB_IDS.includes(tabId)) {
        throw new RangeError(`Unknown learn tab: "${tabId}"`);
      }
      this.currentLearnTab = tabId;
      if (typeof document === "undefined") return;
      LEARN_TAB_IDS.forEach((key) => {
        const btn = document.getElementById(`btn-tab-${key}`);
        const content = document.getElementById(`learn-tab-${key}`);
        const isActive = key === tabId;
        if (btn) {
          btn.className = isActive ? TAB_ACTIVE_CLASS : TAB_INACTIVE_CLASS;
          btn.setAttribute("aria-selected", String(isActive));
        }
        if (content) content.classList.toggle("hidden", !isActive);
      });
      if (typeof requestAnimationFrame === "function") {
        requestAnimationFrame(() => {
          const content = document.getElementById(`learn-tab-${tabId}`);
          if (content) KaTeXAdapter.renderAllMath(content);
        });
      }
    }
    /** Open a specific PART of the Learn section from anywhere (e.g. a Home card). */
    static openLearnPart(tabId) {
      this.switchLearnTab(tabId);
      this.showSection("learn");
    }
    /**
     * Open the Simulations section at one card (e.g. from a link in the lesson).
     * @param {string} cardId - The id of the card; its heading is `<cardId>-title`.
     * @throws {RangeError} For an unknown card.
     */
    static openSimulation(cardId) {
      const heading = document.getElementById(`${cardId}-title`);
      if (!heading) throw new RangeError(`Unknown simulation: "${cardId}"`);
      this.showSection("simulations", { focus: false });
      document.getElementById(cardId).scrollIntoView({ block: "start" });
      heading.focus({ preventScroll: true });
    }
    static setMobileMenuOpen(isOpen) {
      if (typeof document === "undefined") return;
      const mobileMenu = document.getElementById("mobile-menu");
      if (mobileMenu) mobileMenu.classList.toggle("hidden", !isOpen);
      const toggle = document.getElementById("btn-mobile-menu");
      if (toggle) toggle.setAttribute("aria-expanded", String(Boolean(isOpen)));
    }
    static toggleMobileMenu() {
      if (typeof document === "undefined") return;
      const mobileMenu = document.getElementById("mobile-menu");
      if (mobileMenu) this.setMobileMenuOpen(mobileMenu.classList.contains("hidden"));
    }
    static init() {
      if (typeof window !== "undefined") {
        window.showSection = (sectionId) => this.showSection(sectionId);
        window.switchLearnTab = (tabId) => this.switchLearnTab(tabId);
        window.openLearnPart = (tabId) => this.openLearnPart(tabId);
        window.openSimulation = (cardId) => this.openSimulation(cardId);
        window.toggleMobileMenu = () => this.toggleMobileMenu();
      }
      this.showSection("home", { focus: false });
    }
  };

  // src/physics/particle-data.js
  var PDG = "Particle Data Group 2026";
  var FORCES = Object.freeze({
    strong: Object.freeze({ id: "strong", nameTh: "\u0E41\u0E23\u0E07\u0E40\u0E02\u0E49\u0E21", relativeStrength: 1 }),
    electromagnetic: Object.freeze({ id: "electromagnetic", nameTh: "\u0E41\u0E23\u0E07\u0E41\u0E21\u0E48\u0E40\u0E2B\u0E25\u0E47\u0E01\u0E44\u0E1F\u0E1F\u0E49\u0E32", relativeStrength: 0.01 }),
    weak: Object.freeze({ id: "weak", nameTh: "\u0E41\u0E23\u0E07\u0E2D\u0E48\u0E2D\u0E19", relativeStrength: 1e-5 }),
    gravity: Object.freeze({ id: "gravity", nameTh: "\u0E41\u0E23\u0E07\u0E42\u0E19\u0E49\u0E21\u0E16\u0E48\u0E27\u0E07", relativeStrength: 1e-39 })
  });
  var GROUPS = Object.freeze({
    quark: Object.freeze({ id: "quark", groupTh: "\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E2A\u0E2A\u0E32\u0E23", nameTh: "\u0E04\u0E27\u0E32\u0E23\u0E4C\u0E01" }),
    lepton: Object.freeze({ id: "lepton", groupTh: "\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E2A\u0E2A\u0E32\u0E23", nameTh: "\u0E40\u0E25\u0E1B\u0E15\u0E2D\u0E19" }),
    carrier: Object.freeze({ id: "carrier", groupTh: "\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E2A\u0E37\u0E48\u0E2D\u0E41\u0E23\u0E07", nameTh: "\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E2A\u0E37\u0E48\u0E2D\u0E41\u0E23\u0E07" }),
    higgs: Object.freeze({ id: "higgs", groupTh: "\u0E2E\u0E34\u0E01\u0E2A\u0E4C\u0E42\u0E1A\u0E0B\u0E2D\u0E19", nameTh: "\u0E2E\u0E34\u0E01\u0E2A\u0E4C\u0E42\u0E1A\u0E0B\u0E2D\u0E19" })
  });
  var QUARK_FORCES = Object.freeze(["strong", "electromagnetic", "weak"]);
  var CHARGED_LEPTON_FORCES = Object.freeze(["electromagnetic", "weak"]);
  var NEUTRINO_FORCES = Object.freeze(["weak"]);
  var NONE = Object.freeze([]);
  var particle = (def) => Object.freeze({ massLimitMeV: null, feels: NONE, carries: null, source: PDG, ...def });
  var quark = (id, nameTh, chargeThirds, massMeV, massLabel) => particle({ id, symbol: id, latex: `\\text{${id}}`, nameTh, group: "quark", chargeThirds, massMeV, massLabel, feels: QUARK_FORCES });
  var chargedLepton = (id, symbol, latex, nameTh, massMeV, massLabel) => particle({ id, symbol, latex, nameTh, group: "lepton", chargeThirds: -3, massMeV, massLabel, feels: CHARGED_LEPTON_FORCES });
  var neutrino = (id, symbol, latex, nameTh) => particle({ id, symbol, latex, nameTh, group: "lepton", chargeThirds: 0, massMeV: null, massLimitMeV: 45e-8, massLabel: "\u0E19\u0E49\u0E2D\u0E22\u0E01\u0E27\u0E48\u0E32 0.45 eV/c\xB2", feels: NEUTRINO_FORCES });
  var ELEMENTARY_PARTICLES = Object.freeze([
    quark("u", "\u0E04\u0E27\u0E32\u0E23\u0E4C\u0E01\u0E2D\u0E31\u0E1E", 2, 2.16, "2.16 MeV/c\xB2"),
    quark("d", "\u0E04\u0E27\u0E32\u0E23\u0E4C\u0E01\u0E14\u0E32\u0E27\u0E19\u0E4C", -1, 4.7, "4.70 MeV/c\xB2"),
    quark("c", "\u0E04\u0E27\u0E32\u0E23\u0E4C\u0E01\u0E0A\u0E32\u0E23\u0E4C\u0E21", 2, 1272.9, "1.2729 GeV/c\xB2"),
    quark("s", "\u0E04\u0E27\u0E32\u0E23\u0E4C\u0E01\u0E2A\u0E40\u0E15\u0E23\u0E19\u0E08\u0E4C", -1, 92.9, "92.9 MeV/c\xB2"),
    quark("t", "\u0E04\u0E27\u0E32\u0E23\u0E4C\u0E01\u0E17\u0E2D\u0E1B", 2, 172600, "172.60 GeV/c\xB2"),
    quark("b", "\u0E04\u0E27\u0E32\u0E23\u0E4C\u0E01\u0E1A\u0E2D\u0E17\u0E17\u0E2D\u0E21", -1, 4186, "4.186 GeV/c\xB2"),
    chargedLepton("e", "e\u207B", "\\text{e}^-", "\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19", 0.510999, "0.510999 MeV/c\xB2"),
    chargedLepton("mu", "\u03BC\u207B", "\\mu^-", "\u0E21\u0E34\u0E27\u0E2D\u0E2D\u0E19", 105.658, "105.658 MeV/c\xB2"),
    chargedLepton("tau", "\u03C4\u207B", "\\tau^-", "\u0E17\u0E32\u0E27", 1776.93, "1776.93 MeV/c\xB2"),
    neutrino("nu-e", "\u03BDe", "\\nu_{\\text{e}}", "\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E19\u0E34\u0E27\u0E17\u0E23\u0E34\u0E42\u0E19"),
    neutrino("nu-mu", "\u03BD\u03BC", "\\nu_{\\mu}", "\u0E21\u0E34\u0E27\u0E2D\u0E2D\u0E19\u0E19\u0E34\u0E27\u0E17\u0E23\u0E34\u0E42\u0E19"),
    neutrino("nu-tau", "\u03BD\u03C4", "\\nu_{\\tau}", "\u0E17\u0E32\u0E27\u0E19\u0E34\u0E27\u0E17\u0E23\u0E34\u0E42\u0E19"),
    particle({ id: "g", symbol: "g", latex: "\\text{g}", nameTh: "\u0E01\u0E25\u0E39\u0E2D\u0E2D\u0E19", group: "carrier", chargeThirds: 0, massMeV: 0, massLabel: "0", carries: "strong" }),
    particle({ id: "gamma", symbol: "\u03B3", latex: "\\gamma", nameTh: "\u0E42\u0E1F\u0E15\u0E2D\u0E19", group: "carrier", chargeThirds: 0, massMeV: 0, massLabel: "0", carries: "electromagnetic" }),
    // The W boson exists with charge +e and -e; the entry describes W+ and `bothSigns` records the pair.
    particle({ id: "W", symbol: "W\xB1", latex: "\\text{W}^{\\pm}", nameTh: "\u0E14\u0E31\u0E1A\u0E40\u0E1A\u0E34\u0E25\u0E22\u0E39\u0E42\u0E1A\u0E0B\u0E2D\u0E19", group: "carrier", chargeThirds: 3, bothSigns: true, massMeV: 80362.5, massLabel: "80.3625 GeV/c\xB2", carries: "weak" }),
    particle({ id: "Z", symbol: "Z\u2070", latex: "\\text{Z}^0", nameTh: "\u0E0B\u0E35\u0E42\u0E1A\u0E0B\u0E2D\u0E19", group: "carrier", chargeThirds: 0, massMeV: 91187.9, massLabel: "91.1879 GeV/c\xB2", carries: "weak" }),
    particle({ id: "H", symbol: "H", latex: "\\text{H}", nameTh: "\u0E2E\u0E34\u0E01\u0E2A\u0E4C\u0E42\u0E1A\u0E0B\u0E2D\u0E19", group: "higgs", chargeThirds: 0, massMeV: 125130, massLabel: "125.13 GeV/c\xB2" })
  ]);
  var COMPOSITE_PARTICLES = Object.freeze([
    particle({ id: "proton", symbol: "p", latex: "\\text{p}", nameTh: "\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19", group: "composite", chargeThirds: 3, massMeV: 938.272, massLabel: "938.272 MeV/c\xB2" }),
    particle({ id: "neutron", symbol: "n", latex: "\\text{n}", nameTh: "\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19", group: "composite", chargeThirds: 0, massMeV: 939.565, massLabel: "939.565 MeV/c\xB2" }),
    particle({ id: "pion", symbol: "\u03C0\xB1", latex: "\\pi^{\\pm}", nameTh: "\u0E44\u0E1E\u0E2D\u0E2D\u0E19\u0E17\u0E35\u0E48\u0E21\u0E35\u0E1B\u0E23\u0E30\u0E08\u0E38", group: "composite", chargeThirds: 3, bothSigns: true, massMeV: 139.57, massLabel: "139.570 MeV/c\xB2" })
  ]);
  var BY_ID = new Map([...ELEMENTARY_PARTICLES, ...COMPOSITE_PARTICLES].map((item) => [item.id, item]));
  function getParticle(id) {
    const item = BY_ID.get(id);
    if (!item) throw new RangeError(`Unknown particle: "${String(id)}"`);
    return item;
  }
  function massOf(id) {
    const { massMeV } = getParticle(id);
    if (massMeV === null) throw new RangeError(`The mass of "${id}" is not measured; only an upper limit is known`);
    return massMeV;
  }

  // src/physics/units.js
  function requireFiniteNumber(value, name) {
    if (typeof value !== "number" || !Number.isFinite(value)) {
      throw new TypeError(`${name} must be a finite number (received: ${String(value)})`);
    }
    return value;
  }
  function requirePositive(value, name) {
    requireFiniteNumber(value, name);
    if (value <= 0) {
      throw new RangeError(`${name} must be greater than zero (received: ${value})`);
    }
    return value;
  }
  function requireNonNegative(value, name) {
    requireFiniteNumber(value, name);
    if (value < 0) {
      throw new RangeError(`${name} must not be negative (received: ${value})`);
    }
    return value;
  }

  // src/physics/annihilation.js
  var JOULES_PER_MEV = 1e6 * ELEMENTARY_CHARGE_C;
  var joulesFromMeV = (energyMeV) => requireNonNegative(energyMeV, "energyMeV") * JOULES_PER_MEV;
  var massKgFromMeV = (massMeV) => joulesFromMeV(massMeV) / SPEED_OF_LIGHT ** 2;
  var annihilationEnergyMeV = (particleId) => 2 * massOf(particleId);
  var pairsForEnergy = (particleId, totalJ) => requirePositive(totalJ, "totalJ") / joulesFromMeV(annihilationEnergyMeV(particleId));
  var deBroglieWavelength = (momentum) => PLANCK_CONSTANT / requirePositive(momentum, "momentum");

  // src/utils/format.js
  function toSuperscriptExponent(exp) {
    const map = {
      "-": "\u207B",
      "0": "\u2070",
      "1": "\xB9",
      "2": "\xB2",
      "3": "\xB3",
      "4": "\u2074",
      "5": "\u2075",
      "6": "\u2076",
      "7": "\u2077",
      "8": "\u2078",
      "9": "\u2079"
    };
    return String(exp).split("").map((ch) => map[ch] || ch).join("");
  }
  function splitScientific(val, decimals) {
    const [mantissa, exponent] = val.toExponential(decimals).split("e");
    return { mantissa, exponent: Number(exponent) };
  }
  function requireNumber(num) {
    const val = Number(num);
    if (typeof num === "boolean" || num === null || num === void 0 || Number.isNaN(val)) {
      throw new TypeError(`Cannot format a non-numeric value: ${String(num)}`);
    }
    return val;
  }
  function formatSignificantWith(num, sigFigs, scientific, infinityText) {
    const val = requireNumber(num);
    if (!Number.isInteger(sigFigs) || sigFigs < 1 || sigFigs > 15) {
      throw new RangeError(`sigFigs must be an integer from 1 to 15 (received: ${sigFigs})`);
    }
    if (val === 0) return "0";
    if (!Number.isFinite(val)) return val > 0 ? infinityText : `-${infinityText}`;
    const absVal = Math.abs(val);
    if (absVal >= 0.01 && absVal < 1e4) {
      const fixed = val.toPrecision(sigFigs);
      return fixed.includes("e") ? String(Math.round(Number(fixed))) : fixed;
    }
    const { mantissa, exponent } = splitScientific(val, sigFigs - 1);
    return scientific(mantissa, exponent);
  }
  function formatLatexSignificant(num, sigFigs = 3) {
    return formatSignificantWith(
      num,
      sigFigs,
      (m, e) => `${m} \\times 10^{${e}}`,
      "\\infty"
    );
  }
  function formatSignificant(num, sigFigs = 3) {
    return formatSignificantWith(
      num,
      sigFigs,
      (m, e) => `${m} \xD7 10${toSuperscriptExponent(e)}`,
      "\u221E"
    );
  }

  // src/physics/element-symbols.js
  var element = (Z, symbol, nameTh) => Object.freeze({ Z, symbol, nameTh });
  var ELEMENTS = Object.freeze([
    element(1, "H", "\u0E44\u0E2E\u0E42\u0E14\u0E23\u0E40\u0E08\u0E19"),
    element(2, "He", "\u0E2E\u0E35\u0E40\u0E25\u0E35\u0E22\u0E21"),
    element(3, "Li", "\u0E25\u0E34\u0E40\u0E17\u0E35\u0E22\u0E21"),
    element(4, "Be", "\u0E40\u0E1A\u0E23\u0E34\u0E25\u0E40\u0E25\u0E35\u0E22\u0E21"),
    element(5, "B", "\u0E42\u0E1A\u0E23\u0E2D\u0E19"),
    element(6, "C", "\u0E04\u0E32\u0E23\u0E4C\u0E1A\u0E2D\u0E19"),
    element(7, "N", "\u0E44\u0E19\u0E42\u0E15\u0E23\u0E40\u0E08\u0E19"),
    element(8, "O", "\u0E2D\u0E2D\u0E01\u0E0B\u0E34\u0E40\u0E08\u0E19"),
    element(10, "Ne", "\u0E19\u0E35\u0E2D\u0E2D\u0E19"),
    element(11, "Na", "\u0E42\u0E0B\u0E40\u0E14\u0E35\u0E22\u0E21"),
    element(12, "Mg", "\u0E41\u0E21\u0E01\u0E19\u0E35\u0E40\u0E0B\u0E35\u0E22\u0E21"),
    element(13, "Al", "\u0E2D\u0E30\u0E25\u0E39\u0E21\u0E34\u0E40\u0E19\u0E35\u0E22\u0E21"),
    element(15, "P", "\u0E1F\u0E2D\u0E2A\u0E1F\u0E2D\u0E23\u0E31\u0E2A"),
    element(16, "S", "\u0E01\u0E33\u0E21\u0E30\u0E16\u0E31\u0E19"),
    element(17, "Cl", null),
    element(19, "K", "\u0E42\u0E1E\u0E41\u0E17\u0E2A\u0E40\u0E0B\u0E35\u0E22\u0E21"),
    element(20, "Ca", "\u0E41\u0E04\u0E25\u0E40\u0E0B\u0E35\u0E22\u0E21"),
    element(21, "Sc", "\u0E2A\u0E41\u0E01\u0E19\u0E40\u0E14\u0E35\u0E22\u0E21"),
    element(26, "Fe", "\u0E40\u0E2B\u0E25\u0E47\u0E01"),
    element(27, "Co", "\u0E42\u0E04\u0E1A\u0E2D\u0E25\u0E15\u0E4C"),
    element(28, "Ni", "\u0E19\u0E34\u0E01\u0E40\u0E01\u0E34\u0E25"),
    element(36, "Kr", "\u0E04\u0E23\u0E34\u0E1B\u0E15\u0E2D\u0E19"),
    element(38, "Sr", null),
    element(48, "Cd", "\u0E41\u0E04\u0E14\u0E40\u0E21\u0E35\u0E22\u0E21"),
    element(53, "I", "\u0E44\u0E2D\u0E42\u0E2D\u0E14\u0E35\u0E19"),
    element(54, "Xe", "\u0E0B\u0E35\u0E19\u0E2D\u0E19"),
    element(55, "Cs", "\u0E0B\u0E35\u0E40\u0E0B\u0E35\u0E22\u0E21"),
    element(56, "Ba", "\u0E41\u0E1A\u0E40\u0E23\u0E35\u0E22\u0E21"),
    element(78, "Pt", "\u0E41\u0E1E\u0E25\u0E17\u0E34\u0E19\u0E31\u0E21"),
    element(79, "Au", "\u0E17\u0E2D\u0E07\u0E04\u0E33"),
    element(80, "Hg", "\u0E1B\u0E23\u0E2D\u0E17"),
    element(82, "Pb", "\u0E15\u0E30\u0E01\u0E31\u0E48\u0E27"),
    element(83, "Bi", "\u0E1A\u0E34\u0E2A\u0E21\u0E31\u0E17"),
    element(84, "Po", "\u0E1E\u0E2D\u0E42\u0E25\u0E40\u0E19\u0E35\u0E22\u0E21"),
    element(86, "Rn", "\u0E40\u0E23\u0E14\u0E2D\u0E19"),
    element(88, "Ra", "\u0E40\u0E23\u0E40\u0E14\u0E35\u0E22\u0E21"),
    element(89, "Ac", null),
    element(90, "Th", "\u0E17\u0E2D\u0E40\u0E23\u0E35\u0E22\u0E21"),
    element(91, "Pa", "\u0E42\u0E1E\u0E23\u0E41\u0E17\u0E01\u0E17\u0E34\u0E40\u0E19\u0E35\u0E22\u0E21"),
    element(92, "U", "\u0E22\u0E39\u0E40\u0E23\u0E40\u0E19\u0E35\u0E22\u0E21"),
    element(94, "Pu", "\u0E1E\u0E25\u0E39\u0E42\u0E17\u0E40\u0E19\u0E35\u0E22\u0E21"),
    element(95, "Am", "\u0E2D\u0E40\u0E21\u0E23\u0E34\u0E40\u0E0B\u0E35\u0E22\u0E21")
  ]);
  var BY_NUMBER = new Map(ELEMENTS.map((item) => [item.Z, item]));
  function elementOf(Z) {
    const found = BY_NUMBER.get(Z);
    if (!found) throw new RangeError(`Element with Z = ${String(Z)} is not in the textbook's section`);
    return found;
  }

  // src/application/nuclide-format.js
  var nuclearSymbolLatex = ({ symbol, Z, A, excited = false }) => `{}^{${A}}_{${Z}}\\text{${symbol}}${excited ? "^{*}" : ""}`;
  var nucleusLatex = ({ A, Z }, { excited = false } = {}) => nuclearSymbolLatex({ symbol: elementOf(Z).symbol, Z, A, excited });
  var quantityLatex = (value, figures, unitLatex = "") => `${formatLatexSignificant(value, figures)}${unitLatex ? `\\ ${unitLatex}` : ""}`;

  // src/application/worked-examples.js
  var EV_LATEX = `1\\ \\text{eV} = ${quantityLatex(ELEMENTARY_CHARGE_C, 4, "\\text{J}")}`;
  function annihilationSteps(id, massDecimals, energyDecimals) {
    const mass = massOf(id);
    const energyMeV = annihilationEnergyMeV(id);
    const energyJ = joulesFromMeV(energyMeV);
    const energyText = energyMeV.toFixed(energyDecimals);
    return {
      given: [`m_{${getParticle(id).latex}} = ${mass.toFixed(massDecimals)}\\ \\text{MeV}/c^2`, EV_LATEX],
      steps: [
        { labelTh: "\u0E21\u0E27\u0E25\u0E23\u0E27\u0E21\u0E02\u0E2D\u0E07\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E01\u0E31\u0E1A\u0E1B\u0E0F\u0E34\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E40\u0E1B\u0E47\u0E19\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19", latex: "E = 2mc^2" },
        { labelTh: "\u0E41\u0E17\u0E19\u0E04\u0E48\u0E32\u0E21\u0E27\u0E25", latex: `E = 2(${mass.toFixed(massDecimals)}\\ \\text{MeV}/c^2)c^2 = ${energyText}\\ \\text{MeV}` },
        { labelTh: "\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E2B\u0E19\u0E48\u0E27\u0E22\u0E40\u0E1B\u0E47\u0E19\u0E08\u0E39\u0E25", latex: `E = (${energyText} \\times 10^{6})(${quantityLatex(ELEMENTARY_CHARGE_C, 4)}\\ \\text{J}) = ${quantityLatex(energyJ, 4, "\\text{J}")}` }
      ],
      answer: { energyMeV, energyJ, latex: `E \\approx ${energyText}\\ \\text{MeV} = ${quantityLatex(energyJ, 3, "\\text{J}")}` }
    };
  }
  function buildElectron() {
    const data = annihilationSteps("e", 3, 3);
    const photon = annihilationEnergyMeV("e") / 2;
    return {
      titleTh: "\u0E01\u0E32\u0E23\u0E1B\u0E23\u0E30\u0E25\u0E31\u0E22\u0E02\u0E2D\u0E07\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E01\u0E31\u0E1A\u0E42\u0E1E\u0E0B\u0E34\u0E15\u0E23\u0E2D\u0E19",
      problemTh: "\u0E08\u0E07\u0E2B\u0E32\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E17\u0E35\u0E48\u0E40\u0E01\u0E34\u0E14\u0E08\u0E32\u0E01\u0E01\u0E32\u0E23\u0E1B\u0E23\u0E30\u0E25\u0E31\u0E22\u0E02\u0E2D\u0E07\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E01\u0E31\u0E1A\u0E42\u0E1E\u0E0B\u0E34\u0E15\u0E23\u0E2D\u0E19 \u0E42\u0E14\u0E22\u0E44\u0E21\u0E48\u0E1E\u0E34\u0E08\u0E32\u0E23\u0E13\u0E32\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E08\u0E25\u0E19\u0E4C\u0E40\u0E23\u0E34\u0E48\u0E21\u0E15\u0E49\u0E19",
      ...data,
      notes: [
        { kind: "info", textTh: `\u0E42\u0E1F\u0E15\u0E2D\u0E19\u0E2A\u0E2D\u0E07\u0E15\u0E31\u0E27\u0E40\u0E04\u0E25\u0E37\u0E48\u0E2D\u0E19\u0E17\u0E35\u0E48\u0E43\u0E19\u0E17\u0E34\u0E28\u0E15\u0E23\u0E07\u0E02\u0E49\u0E32\u0E21\u0E01\u0E31\u0E19\u0E41\u0E25\u0E30\u0E21\u0E35\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E19 \u0E15\u0E31\u0E27\u0E25\u0E30 ${photon.toFixed(3)} MeV` },
        { kind: "info", textTh: "\u0E04\u0E39\u0E48\u0E21\u0E37\u0E2D\u0E04\u0E23\u0E39\u0E43\u0E0A\u0E49\u0E21\u0E27\u0E25 9.1 \xD7 10\u207B\xB3\xB9 \u0E01\u0E34\u0E42\u0E25\u0E01\u0E23\u0E31\u0E21 \u0E41\u0E25\u0E30 c = 3.0 \xD7 10\u2078 \u0E40\u0E21\u0E15\u0E23\u0E15\u0E48\u0E2D\u0E27\u0E34\u0E19\u0E32\u0E17\u0E35 \u0E44\u0E14\u0E49 1.6 \xD7 10\u207B\xB9\xB3 \u0E08\u0E39\u0E25 \u0E2B\u0E23\u0E37\u0E2D 1 MeV \u0E0B\u0E36\u0E48\u0E07\u0E40\u0E1B\u0E47\u0E19\u0E04\u0E48\u0E32\u0E40\u0E14\u0E35\u0E22\u0E27\u0E01\u0E31\u0E19\u0E17\u0E35\u0E48\u0E1B\u0E31\u0E14\u0E40\u0E28\u0E29\u0E41\u0E25\u0E49\u0E27" }
      ]
    };
  }
  function buildProton() {
    const data = annihilationSteps("proton", 3, 1);
    return {
      titleTh: "\u0E01\u0E32\u0E23\u0E1B\u0E23\u0E30\u0E25\u0E31\u0E22\u0E02\u0E2D\u0E07\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19\u0E01\u0E31\u0E1A\u0E41\u0E2D\u0E19\u0E15\u0E34\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19",
      problemTh: "\u0E08\u0E07\u0E2B\u0E32\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E23\u0E27\u0E21\u0E17\u0E35\u0E48\u0E40\u0E01\u0E34\u0E14\u0E08\u0E32\u0E01\u0E01\u0E32\u0E23\u0E1B\u0E23\u0E30\u0E25\u0E31\u0E22\u0E02\u0E2D\u0E07\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19\u0E01\u0E31\u0E1A\u0E41\u0E2D\u0E19\u0E15\u0E34\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19 \u0E42\u0E14\u0E22\u0E44\u0E21\u0E48\u0E1E\u0E34\u0E08\u0E32\u0E23\u0E13\u0E32\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E08\u0E25\u0E19\u0E4C\u0E40\u0E23\u0E34\u0E48\u0E21\u0E15\u0E49\u0E19",
      ...data,
      notes: [
        { kind: "warning", textTh: "\u0E04\u0E39\u0E48\u0E21\u0E37\u0E2D\u0E04\u0E23\u0E39\u0E44\u0E14\u0E49 1878 MeV (3.0 \xD7 10\u207B\xB9\u2070 \u0E08\u0E39\u0E25 \u0E2B\u0E23\u0E37\u0E2D 1.9 GeV) \u0E40\u0E1E\u0E23\u0E32\u0E30\u0E1B\u0E31\u0E14\u0E40\u0E28\u0E29\u0E21\u0E27\u0E25\u0E41\u0E25\u0E30\u0E04\u0E48\u0E32\u0E04\u0E07\u0E17\u0E35\u0E48 \u0E40\u0E27\u0E47\u0E1A\u0E19\u0E35\u0E49\u0E43\u0E0A\u0E49\u0E21\u0E27\u0E25\u0E02\u0E2D\u0E07 Particle Data Group" },
        { kind: "info", textTh: "\u0E04\u0E48\u0E32\u0E19\u0E35\u0E49\u0E40\u0E1B\u0E47\u0E19\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E23\u0E27\u0E21\u0E02\u0E2D\u0E07\u0E17\u0E38\u0E01\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E17\u0E35\u0E48\u0E40\u0E01\u0E34\u0E14\u0E02\u0E36\u0E49\u0E19 \u0E01\u0E32\u0E23\u0E1B\u0E23\u0E30\u0E25\u0E31\u0E22\u0E04\u0E39\u0E48\u0E19\u0E35\u0E49\u0E21\u0E31\u0E01\u0E43\u0E2B\u0E49\u0E44\u0E1E\u0E2D\u0E2D\u0E19\u0E2B\u0E25\u0E32\u0E22\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04 \u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E21\u0E35\u0E41\u0E15\u0E48\u0E42\u0E1F\u0E15\u0E2D\u0E19" }
      ]
    };
  }
  function buildDeBroglie() {
    const momentum = 1e-18;
    const protonSize = 1e-15;
    const wavelength = deBroglieWavelength(momentum);
    return {
      titleTh: "\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E02\u0E2D\u0E07\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E2A\u0E39\u0E07",
      problemTh: "\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E43\u0E19\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E40\u0E23\u0E48\u0E07\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E21\u0E35\u0E42\u0E21\u0E40\u0E21\u0E19\u0E15\u0E31\u0E21 1.0 \xD7 10\u207B\xB9\u2078 \u0E01\u0E34\u0E42\u0E25\u0E01\u0E23\u0E31\u0E21\u0E40\u0E21\u0E15\u0E23\u0E15\u0E48\u0E2D\u0E27\u0E34\u0E19\u0E32\u0E17\u0E35 \u0E21\u0E35\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E40\u0E14\u0E2D\u0E1A\u0E23\u0E2D\u0E22\u0E25\u0E4C\u0E40\u0E17\u0E48\u0E32\u0E43\u0E14",
      given: [`p = ${quantityLatex(momentum, 2, "\\text{kg}\\cdot\\text{m/s}")}`, `h = ${quantityLatex(PLANCK_CONSTANT, 4, "\\text{J}\\cdot\\text{s}")}`],
      steps: [
        { labelTh: "\u0E2A\u0E21\u0E01\u0E32\u0E23\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E40\u0E14\u0E2D\u0E1A\u0E23\u0E2D\u0E22\u0E25\u0E4C", latex: "\\lambda = \\dfrac{h}{p}" },
        { labelTh: "\u0E41\u0E17\u0E19\u0E04\u0E48\u0E32", latex: `\\lambda = \\dfrac{${quantityLatex(PLANCK_CONSTANT, 4)}}{${quantityLatex(momentum, 2)}} = ${quantityLatex(wavelength, 3, "\\text{m}")}` }
      ],
      answer: { wavelength, latex: `\\lambda \\approx ${quantityLatex(wavelength, 3, "\\text{m}")}` },
      notes: [{ kind: "info", textTh: `\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E19\u0E35\u0E49\u0E2A\u0E31\u0E49\u0E19\u0E01\u0E27\u0E48\u0E32\u0E02\u0E19\u0E32\u0E14\u0E02\u0E2D\u0E07\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19 (\u0E23\u0E30\u0E14\u0E31\u0E1A ${formatSignificant(protonSize, 1)} \u0E40\u0E21\u0E15\u0E23) \u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E08\u0E36\u0E07\u0E43\u0E0A\u0E49\u0E28\u0E36\u0E01\u0E29\u0E32\u0E2A\u0E34\u0E48\u0E07\u0E17\u0E35\u0E48\u0E2D\u0E22\u0E39\u0E48\u0E20\u0E32\u0E22\u0E43\u0E19\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19\u0E44\u0E14\u0E49` }]
    };
  }
  function buildMuonMass() {
    const massMeV = massOf("mu");
    const energyJ = joulesFromMeV(massMeV);
    const massKg = massKgFromMeV(massMeV);
    return {
      titleTh: "\u0E21\u0E27\u0E25\u0E02\u0E2D\u0E07\u0E21\u0E34\u0E27\u0E2D\u0E2D\u0E19\u0E43\u0E19\u0E2B\u0E19\u0E48\u0E27\u0E22\u0E01\u0E34\u0E42\u0E25\u0E01\u0E23\u0E31\u0E21",
      problemTh: `\u0E21\u0E34\u0E27\u0E2D\u0E2D\u0E19\u0E21\u0E35\u0E21\u0E27\u0E25 ${massMeV} MeV/c\xB2 \u0E04\u0E34\u0E14\u0E40\u0E1B\u0E47\u0E19\u0E01\u0E35\u0E48\u0E01\u0E34\u0E42\u0E25\u0E01\u0E23\u0E31\u0E21`,
      given: [`mc^2 = ${massMeV}\\ \\text{MeV}`, `c = ${quantityLatex(SPEED_OF_LIGHT, 4, "\\text{m/s}")}`, EV_LATEX],
      steps: [
        { labelTh: "\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E40\u0E1B\u0E47\u0E19\u0E08\u0E39\u0E25", latex: `mc^2 = (${massMeV} \\times 10^{6})(${quantityLatex(ELEMENTARY_CHARGE_C, 4)}\\ \\text{J}) = ${quantityLatex(energyJ, 4, "\\text{J}")}` },
        { labelTh: "\u0E2B\u0E32\u0E23\u0E14\u0E49\u0E27\u0E22\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E40\u0E23\u0E47\u0E27\u0E41\u0E2A\u0E07\u0E22\u0E01\u0E01\u0E33\u0E25\u0E31\u0E07\u0E2A\u0E2D\u0E07", latex: `m = \\dfrac{${quantityLatex(energyJ, 4)}}{(${quantityLatex(SPEED_OF_LIGHT, 4)})^2} = ${quantityLatex(massKg, 4, "\\text{kg}")}` }
      ],
      answer: { massKg, latex: `m \\approx ${quantityLatex(massKg, 3, "\\text{kg}")}` },
      notes: [{ kind: "info", textTh: `\u0E21\u0E27\u0E25\u0E02\u0E2D\u0E07\u0E21\u0E34\u0E27\u0E2D\u0E2D\u0E19\u0E40\u0E1B\u0E47\u0E19\u0E1B\u0E23\u0E30\u0E21\u0E32\u0E13 ${Math.round(massMeV / massOf("e"))} \u0E40\u0E17\u0E48\u0E32\u0E02\u0E2D\u0E07\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19` }]
    };
  }
  var BUILDERS = Object.freeze({
    "annihilation-electron": buildElectron,
    "annihilation-proton": buildProton,
    "de-broglie": buildDeBroglie,
    "muon-mass": buildMuonMass
  });
  var WORKED_EXAMPLE_IDS = Object.freeze(Object.keys(BUILDERS));
  function buildWorkedExample(id) {
    if (!Object.hasOwn(BUILDERS, id)) throw new RangeError(`Unknown worked example: "${String(id)}"`);
    return BUILDERS[id]();
  }

  // src/adapters/ui/worked-examples-ui.js
  var NOTE_STYLES = Object.freeze({
    info: {
      box: "bg-sky-50 border-sky-200 text-sky-900",
      icon: "fa-solid fa-circle-info text-sky-600"
    },
    warning: {
      box: "bg-amber-50 border-amber-300 text-amber-900",
      icon: "fa-solid fa-triangle-exclamation text-amber-600"
    }
  });
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== void 0) node.textContent = text;
    return node;
  }
  var WorkedExamplesUIAdapter = class {
    /** Render every worked example placeholder found under `root`. */
    static renderAll(root = document) {
      root.querySelectorAll("[data-worked-example]").forEach((host) => this.renderExample(host));
    }
    /** @param {HTMLElement} host */
    static renderExample(host) {
      const id = host.dataset.workedExample;
      const label = host.dataset.exampleLabel || "\u0E15\u0E31\u0E27\u0E2D\u0E22\u0E48\u0E32\u0E07";
      let example;
      try {
        example = buildWorkedExample(id);
      } catch (err) {
        console.error("[WorkedExamplesUIAdapter]", err);
        host.replaceChildren(el("p", "text-sm text-red-700", `\u0E44\u0E21\u0E48\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E41\u0E2A\u0E14\u0E07\u0E15\u0E31\u0E27\u0E2D\u0E22\u0E48\u0E32\u0E07 "${id}" \u0E44\u0E14\u0E49`));
        return;
      }
      const title = el("h4", "text-base font-bold text-slate-900", `${label}: ${example.titleTh}`);
      const problem = el("p", "text-sm text-slate-700 leading-relaxed", example.problemTh);
      const givenList = el("ul", "flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-800");
      example.given.forEach((latex) => givenList.append(el("li", "", `\\(${latex}\\)`)));
      const givenBlock = el("div", "space-y-1");
      givenBlock.append(el("div", "text-xs font-bold text-slate-500 uppercase tracking-wide", "\u0E01\u0E33\u0E2B\u0E19\u0E14\u0E43\u0E2B\u0E49"), givenList);
      const stepList = el("ol", "space-y-2");
      example.steps.forEach((step, index) => {
        const item = el("li", "rounded-xl bg-slate-50 border border-slate-200 px-3 py-2");
        item.append(
          el("div", "text-xs font-bold text-slate-600", `${index + 1}. ${step.labelTh}`),
          el("div", "text-sm text-slate-900 overflow-x-auto", `\\[${step.latex}\\]`)
        );
        stepList.append(item);
      });
      const answer = el("div", "rounded-xl bg-emerald-50 border border-emerald-300 px-4 py-2");
      answer.append(
        el("div", "text-xs font-bold text-emerald-800", "\u0E04\u0E33\u0E15\u0E2D\u0E1A"),
        el("div", "text-sm text-emerald-950 overflow-x-auto", `\\[${example.answer.latex}\\]`)
      );
      const noteNodes = example.notes.map((note) => {
        const style = NOTE_STYLES[note.kind] ?? NOTE_STYLES.info;
        const box = el("div", `flex items-start gap-2 rounded-xl border px-3 py-2 text-xs leading-relaxed ${style.box}`);
        const icon2 = el("i", `${style.icon} mt-0.5`);
        icon2.setAttribute("aria-hidden", "true");
        box.append(icon2, el("span", "", note.textTh));
        return box;
      });
      host.replaceChildren(title, problem, givenBlock, stepList, answer, ...noteNodes);
    }
  };

  // src/adapters/ui/scroll-regions.js
  var CANDIDATE_SELECTOR = ".overflow-x-auto, .katex-display";
  var FOCUSABLE_SELECTOR = [
    "a[href]",
    "button:not([disabled])",
    "input:not([disabled])",
    "select:not([disabled])",
    "textarea:not([disabled])",
    "summary",
    '[tabindex]:not([tabindex="-1"])'
  ].join(",");
  var MANAGED_ATTRIBUTE = "data-scroll-region";
  var OVERFLOW_TOLERANCE_PX = 1;
  var EQUATION_REGION_LABEL = "\u0E2A\u0E21\u0E01\u0E32\u0E23 \u0E40\u0E25\u0E37\u0E48\u0E2D\u0E19\u0E14\u0E39\u0E14\u0E49\u0E32\u0E19\u0E02\u0E49\u0E32\u0E07\u0E44\u0E14\u0E49";
  var GENERIC_REGION_LABEL = "\u0E40\u0E19\u0E37\u0E49\u0E2D\u0E2B\u0E32 \u0E40\u0E25\u0E37\u0E48\u0E2D\u0E19\u0E14\u0E39\u0E14\u0E49\u0E32\u0E19\u0E02\u0E49\u0E32\u0E07\u0E44\u0E14\u0E49";
  var initialised = false;
  var refreshScheduled = false;
  function isOverflowing(element2) {
    return element2.scrollWidth - element2.clientWidth > OVERFLOW_TOLERANCE_PX;
  }
  function hasKeyboardAccess(element2) {
    return element2.matches(FOCUSABLE_SELECTOR) || element2.querySelector(FOCUSABLE_SELECTOR) !== null;
  }
  function describeRegion(element2) {
    const caption = element2.querySelector("table > caption");
    const captionText = caption ? caption.textContent.trim() : "";
    if (captionText) return { role: "region", label: captionText };
    if (element2.classList.contains("katex-display")) return { role: "group", label: EQUATION_REGION_LABEL };
    return { role: "group", label: GENERIC_REGION_LABEL };
  }
  function enable(element2) {
    const { role, label } = describeRegion(element2);
    element2.setAttribute("tabindex", "0");
    element2.setAttribute("role", role);
    element2.setAttribute("aria-label", label);
    element2.setAttribute(MANAGED_ATTRIBUTE, "");
  }
  function disable(element2) {
    element2.removeAttribute("tabindex");
    element2.removeAttribute("role");
    element2.removeAttribute("aria-label");
    element2.removeAttribute(MANAGED_ATTRIBUTE);
  }
  function update(element2) {
    const managed = element2.hasAttribute(MANAGED_ATTRIBUTE);
    if (isOverflowing(element2)) {
      if (!managed && !hasKeyboardAccess(element2) && !element2.hasAttribute("role")) enable(element2);
    } else if (managed && document.activeElement !== element2) {
      disable(element2);
    }
  }
  var ScrollRegionsAdapter = class {
    /**
     * Evaluate every scroll container under `root` and add or remove its keyboard access.
     * @param {ParentNode} [root=document]
     */
    static refresh(root = document) {
      if (typeof document === "undefined") return;
      root.querySelectorAll(CANDIDATE_SELECTOR).forEach(update);
    }
    /** Coalesce bursts of layout changes into one refresh per animation frame. */
    static scheduleRefresh() {
      if (refreshScheduled || typeof requestAnimationFrame !== "function") return;
      refreshScheduled = true;
      requestAnimationFrame(() => {
        refreshScheduled = false;
        this.refresh();
      });
    }
    /** Start keeping scroll containers keyboard-accessible. Safe to call more than once. */
    static init() {
      if (typeof document === "undefined" || initialised) return;
      initialised = true;
      window.addEventListener("resize", () => this.scheduleRefresh());
      window.addEventListener("load", () => this.scheduleRefresh());
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => this.scheduleRefresh());
        document.fonts.addEventListener?.("loadingdone", () => this.scheduleRefresh());
      }
      if (typeof MutationObserver === "function") {
        new MutationObserver(() => this.scheduleRefresh()).observe(document.body, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ["class", "hidden"]
        });
      }
      this.scheduleRefresh();
    }
  };

  // src/utils/numeric-answer.js
  var THAI_DIGIT_ZERO = 3664;
  var SUPERSCRIPT_MAP = Object.freeze({
    "\u2070": "0",
    "\xB9": "1",
    "\xB2": "2",
    "\xB3": "3",
    "\u2074": "4",
    "\u2075": "5",
    "\u2076": "6",
    "\u2077": "7",
    "\u2078": "8",
    "\u2079": "9",
    "\u207B": "-",
    "\u207A": "+"
  });
  var DECIMAL = "(?:\\d+\\.?\\d*|\\.\\d+)";
  var PLAIN = new RegExp(`^[+-]?${DECIMAL}(?:[eE][+-]?\\d+)?$`);
  var TIMES_TEN = new RegExp(`^([+-]?${DECIMAL})[\xD7xX*\xB7\u22C5]10\\^?\\(?([+-]?\\d+)\\)?$`);
  var POWER_OF_TEN = /^([+-]?)10\^\(?([+-]?\d+)\)?$/;
  var FRACTION = new RegExp(`^([+-]?${DECIMAL})/(${DECIMAL})$`);
  var MAX_EXPONENT = 400;
  function normalise(text) {
    let out = "";
    let inSuperscript = false;
    for (const ch of text) {
      const code = ch.codePointAt(0);
      if (code >= THAI_DIGIT_ZERO && code <= THAI_DIGIT_ZERO + 9) {
        out += String(code - THAI_DIGIT_ZERO);
      } else if (Object.hasOwn(SUPERSCRIPT_MAP, ch)) {
        if (!inSuperscript && !/\^\(?$/.test(out)) out += "^";
        out += SUPERSCRIPT_MAP[ch];
      } else if (ch === "\u2212" || ch === "\u2013" || ch === "\u2014") {
        out += "-";
      } else if (/\s/u.test(ch)) {
      } else {
        out += ch;
      }
      inSuperscript = Object.hasOwn(SUPERSCRIPT_MAP, ch);
    }
    return out;
  }
  function parseNumericAnswer(input) {
    if (typeof input !== "string") return { ok: false, reason: "empty" };
    const text = normalise(input);
    if (text === "") return { ok: false, reason: "empty" };
    let value;
    let match;
    if (PLAIN.test(text)) {
      value = Number(text);
    } else if ((match = TIMES_TEN.exec(text)) !== null) {
      const exponent = Number(match[2]);
      if (Math.abs(exponent) > MAX_EXPONENT) return { ok: false, reason: "range" };
      value = Number(match[1]) * 10 ** exponent;
    } else if ((match = POWER_OF_TEN.exec(text)) !== null) {
      const exponent = Number(match[2]);
      if (Math.abs(exponent) > MAX_EXPONENT) return { ok: false, reason: "range" };
      value = (match[1] === "-" ? -1 : 1) * 10 ** exponent;
    } else if ((match = FRACTION.exec(text)) !== null) {
      const denominator = Number(match[2]);
      if (denominator === 0) return { ok: false, reason: "range" };
      value = Number(match[1]) / denominator;
    } else {
      return { ok: false, reason: "format" };
    }
    if (!Number.isFinite(value)) return { ok: false, reason: "range" };
    return { ok: true, value };
  }
  var BOUNDARY_SLACK = 1e-9;
  function isWithinRelativeTolerance(actual, expected, tolerance) {
    if (!Number.isFinite(expected) || expected === 0) {
      throw new RangeError(`expected must be a non-zero finite number (received: ${String(expected)})`);
    }
    if (!Number.isFinite(tolerance) || tolerance < 0) {
      throw new RangeError(`tolerance must be a non-negative number (received: ${String(tolerance)})`);
    }
    if (!Number.isFinite(actual)) return false;
    return Math.abs(actual - expected) <= Math.abs(expected) * tolerance * (1 + BOUNDARY_SLACK);
  }

  // src/utils/seeded-random.js
  function hashSeed(...parts) {
    let hash = 2166136261;
    const text = parts.map((part) => String(part)).join("");
    for (let i = 0; i < text.length; i += 1) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 16777619) >>> 0;
    }
    return hash >>> 0;
  }
  function createSeededRandom(seed) {
    if (typeof seed !== "number" || !Number.isInteger(seed)) {
      throw new TypeError(`seed must be an integer (received: ${String(seed)})`);
    }
    let state = seed >>> 0;
    return function next() {
      state = state + 1831565813 >>> 0;
      let t = state;
      t = Math.imul(t ^ t >>> 15, t | 1);
      t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function randomIndex(random, size) {
    if (!Number.isInteger(size) || size < 1) {
      throw new RangeError(`size must be a positive integer (received: ${String(size)})`);
    }
    return Math.min(size - 1, Math.floor(random() * size));
  }
  function seededShuffle(items, random) {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = randomIndex(random, i + 1);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  // src/application/assessment-bank.js
  var QUESTION_CATEGORIES = Object.freeze([
    Object.freeze({ id: "concept", shortTh: "\u0E41\u0E19\u0E27\u0E04\u0E34\u0E14", titleTh: "\u0E2B\u0E21\u0E27\u0E14 1 \xB7 \u0E41\u0E19\u0E27\u0E04\u0E34\u0E14\u0E40\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E21\u0E39\u0E25\u0E10\u0E32\u0E19\u0E41\u0E25\u0E30\u0E41\u0E1A\u0E1A\u0E08\u0E33\u0E25\u0E2D\u0E07\u0E21\u0E32\u0E15\u0E23\u0E10\u0E32\u0E19" }),
    Object.freeze({ id: "calculation", shortTh: "\u0E01\u0E32\u0E23\u0E04\u0E33\u0E19\u0E27\u0E13", titleTh: "\u0E2B\u0E21\u0E27\u0E14 2 \xB7 \u0E01\u0E32\u0E23\u0E04\u0E33\u0E19\u0E27\u0E13\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19 \u0E21\u0E27\u0E25 \u0E41\u0E25\u0E30\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E02\u0E2D\u0E07\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04" }),
    Object.freeze({ id: "application", shortTh: "\u0E01\u0E32\u0E23\u0E1B\u0E23\u0E30\u0E22\u0E38\u0E01\u0E15\u0E4C", titleTh: "\u0E2B\u0E21\u0E27\u0E14 3 \xB7 \u0E01\u0E32\u0E23\u0E1B\u0E23\u0E30\u0E22\u0E38\u0E01\u0E15\u0E4C\u0E41\u0E25\u0E30\u0E01\u0E32\u0E23\u0E27\u0E34\u0E40\u0E04\u0E23\u0E32\u0E30\u0E2B\u0E4C" })
  ]);
  var PART_LABELS = Object.freeze({ A: "PART A", B: "PART B", C: "PART C", D: "PART D", E: "PART E" });
  var QuestionGenerationError = class extends Error {
    /**
     * @param {string} templateId
     * @param {number} retries - Regenerations that were tried after the first candidate.
     */
    constructor(templateId, retries) {
      super(`Question ${templateId} could not be generated safely after ${retries} retries`);
      this.name = "QuestionGenerationError";
      this.templateId = templateId;
      this.retries = retries;
      this.code = "GENERATION_FAILED";
      this.messageTh = "\u0E44\u0E21\u0E48\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E42\u0E08\u0E17\u0E22\u0E4C\u0E02\u0E49\u0E2D\u0E19\u0E35\u0E49\u0E44\u0E14\u0E49\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E1B\u0E25\u0E2D\u0E14\u0E20\u0E31\u0E22 \u0E42\u0E1B\u0E23\u0E14\u0E41\u0E08\u0E49\u0E07\u0E04\u0E23\u0E39\u0E1C\u0E39\u0E49\u0E2A\u0E2D\u0E19\u0E2B\u0E23\u0E37\u0E2D\u0E40\u0E23\u0E34\u0E48\u0E21\u0E43\u0E2B\u0E21\u0E48\u0E2D\u0E35\u0E01\u0E04\u0E23\u0E31\u0E49\u0E07";
    }
  };
  function choiceTemplate(def) {
    return Object.freeze({ type: "choice", kind: "concept", ...def });
  }
  function numericTemplate(def) {
    return Object.freeze({ type: "numeric", kind: "calculation", check: () => true, ...def });
  }
  var BOOK = "\u0E2B\u0E19\u0E31\u0E07\u0E2A\u0E37\u0E2D\u0E40\u0E23\u0E35\u0E22\u0E19 \u0E2A\u0E2A\u0E27\u0E17. \u0E1F\u0E34\u0E2A\u0E34\u0E01\u0E2A\u0E4C \u0E40\u0E25\u0E48\u0E21 6";
  var provenance = (sourceTh, changeTh, book = BOOK) => ({ mode }) => mode === "standard" ? `${book} \xB7 ${sourceTh}` : `\u0E14\u0E31\u0E14\u0E41\u0E1B\u0E25\u0E07\u0E08\u0E32\u0E01${book} \xB7 ${sourceTh} \u0E42\u0E14\u0E22${changeTh}`;
  var MANUAL = "\u0E04\u0E39\u0E48\u0E21\u0E37\u0E2D\u0E04\u0E23\u0E39 \u0E2A\u0E2A\u0E27\u0E17. \u0E1F\u0E34\u0E2A\u0E34\u0E01\u0E2A\u0E4C \u0E40\u0E25\u0E48\u0E21 6";
  var math = (latex) => `\\(${latex}\\)`;
  var TEN = (value, figures = 3) => quantityLatex(value, figures);
  var THREE_FIGURES = "\u0E15\u0E2D\u0E1A\u0E40\u0E1B\u0E47\u0E19\u0E40\u0E25\u0E02\u0E19\u0E31\u0E22\u0E2A\u0E33\u0E04\u0E31\u0E0D 3 \u0E15\u0E31\u0E27";
  var EV_GIVEN = math(`1\\ \\text{eV} = ${TEN(ELEMENTARY_CHARGE_C, 4)}\\ \\text{J}`);
  var massLatex = (id) => getParticle(id).massLabel.replace(/^([\d.]+) (\w+)\/c²$/, "$1\\ \\text{$2}/c^2");
  var massMeVText = (id) => (/^([\d.]+) MeV/.exec(getParticle(id).massLabel) ?? [null, String(massOf(id))])[1];
  var PAIR_TH = Object.freeze({
    e: "\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E01\u0E31\u0E1A\u0E42\u0E1E\u0E0B\u0E34\u0E15\u0E23\u0E2D\u0E19",
    proton: "\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19\u0E01\u0E31\u0E1A\u0E41\u0E2D\u0E19\u0E15\u0E34\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19",
    mu: "\u0E21\u0E34\u0E27\u0E2D\u0E2D\u0E19\u0E01\u0E31\u0E1A\u0E1B\u0E0F\u0E34\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E02\u0E2D\u0E07\u0E21\u0E34\u0E27\u0E2D\u0E2D\u0E19",
    tau: "\u0E17\u0E32\u0E27\u0E01\u0E31\u0E1A\u0E1B\u0E0F\u0E34\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E02\u0E2D\u0E07\u0E17\u0E32\u0E27",
    pion: "\u0E44\u0E1E\u0E2D\u0E2D\u0E19\u0E1A\u0E27\u0E01\u0E01\u0E31\u0E1A\u0E44\u0E1E\u0E2D\u0E2D\u0E19\u0E25\u0E1A"
  });
  var FORCE_LETTER = Object.freeze({ strong: "\u0E40\u0E02\u0E49\u0E21", electromagnetic: "\u0E41\u0E21\u0E48\u0E40\u0E2B\u0E25\u0E47\u0E01\u0E44\u0E1F\u0E1F\u0E49\u0E32", weak: "\u0E2D\u0E48\u0E2D\u0E19", gravity: "\u0E42\u0E19\u0E49\u0E21\u0E16\u0E48\u0E27\u0E07" });
  var nameOf = (id) => id === "pion" ? "\u0E44\u0E1E\u0E2D\u0E2D\u0E19\u0E1A\u0E27\u0E01" : getParticle(id).nameTh;
  var TEMPLATES = Object.freeze([
    // ============================== Category 1 — concept ==============================
    choiceTemplate({
      id: "C1",
      category: "concept",
      part: "A",
      provenanceTh: `PART A \u0E41\u0E25\u0E30 PART C \xB7 \u0E14\u0E31\u0E14\u0E41\u0E1B\u0E25\u0E07\u0E08\u0E32\u0E01${BOOK} \u0E04\u0E33\u0E16\u0E32\u0E21\u0E17\u0E49\u0E32\u0E22\u0E1A\u0E17\u0E17\u0E35\u0E48 20 \u0E02\u0E49\u0E2D 27`,
      stemTh: "\u0E02\u0E49\u0E2D\u0E43\u0E14\u0E40\u0E1B\u0E47\u0E19\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E21\u0E39\u0E25\u0E10\u0E32\u0E19\u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14",
      options: [
        { id: "a", textTh: "\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19 \u0E41\u0E25\u0E30\u0E14\u0E31\u0E1A\u0E40\u0E1A\u0E34\u0E25\u0E22\u0E39\u0E42\u0E1A\u0E0B\u0E2D\u0E19" },
        { id: "b", textTh: "\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19 \u0E41\u0E25\u0E30\u0E44\u0E1E\u0E2D\u0E2D\u0E19" },
        { id: "c", textTh: "\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19 \u0E41\u0E25\u0E30\u0E14\u0E31\u0E1A\u0E40\u0E1A\u0E34\u0E25\u0E22\u0E39\u0E42\u0E1A\u0E0B\u0E2D\u0E19" },
        { id: "d", textTh: "\u0E14\u0E34\u0E27\u0E40\u0E17\u0E2D\u0E23\u0E2D\u0E19 \u0E41\u0E25\u0E30\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E19\u0E34\u0E27\u0E17\u0E23\u0E34\u0E42\u0E19" }
      ],
      correctOptionId: "c",
      explanationTh: "\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19 (\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E1A\u0E35\u0E15\u0E32\u0E25\u0E1A) \u0E40\u0E1B\u0E47\u0E19\u0E40\u0E25\u0E1B\u0E15\u0E2D\u0E19 \u0E41\u0E25\u0E30\u0E14\u0E31\u0E1A\u0E40\u0E1A\u0E34\u0E25\u0E22\u0E39\u0E42\u0E1A\u0E0B\u0E2D\u0E19\u0E40\u0E1B\u0E47\u0E19\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E2A\u0E37\u0E48\u0E2D\u0E41\u0E23\u0E07 \u0E17\u0E31\u0E49\u0E07\u0E2A\u0E2D\u0E07\u0E40\u0E1B\u0E47\u0E19\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E21\u0E39\u0E25\u0E10\u0E32\u0E19 \u0E2A\u0E48\u0E27\u0E19\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19\u0E41\u0E25\u0E30\u0E44\u0E1E\u0E2D\u0E2D\u0E19\u0E1B\u0E23\u0E30\u0E01\u0E2D\u0E1A\u0E14\u0E49\u0E27\u0E22\u0E04\u0E27\u0E32\u0E23\u0E4C\u0E01 \u0E41\u0E25\u0E30\u0E14\u0E34\u0E27\u0E40\u0E17\u0E2D\u0E23\u0E2D\u0E19\u0E1B\u0E23\u0E30\u0E01\u0E2D\u0E1A\u0E14\u0E49\u0E27\u0E22\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19\u0E01\u0E31\u0E1A\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19"
    }),
    choiceTemplate({
      id: "C2",
      category: "concept",
      part: "A",
      provenanceTh: `PART A \xB7 ${BOOK} \u0E04\u0E33\u0E16\u0E32\u0E21\u0E15\u0E23\u0E27\u0E08\u0E2A\u0E2D\u0E1A\u0E04\u0E27\u0E32\u0E21\u0E40\u0E02\u0E49\u0E32\u0E43\u0E08 20.5 \u0E02\u0E49\u0E2D 2`,
      stemTh: "\u0E2B\u0E25\u0E31\u0E01\u0E10\u0E32\u0E19\u0E43\u0E14\u0E22\u0E37\u0E19\u0E22\u0E31\u0E19\u0E01\u0E32\u0E23\u0E04\u0E49\u0E19\u0E1E\u0E1A\u0E42\u0E1E\u0E0B\u0E34\u0E15\u0E23\u0E2D\u0E19\u0E02\u0E2D\u0E07\u0E41\u0E2D\u0E19\u0E40\u0E14\u0E2D\u0E23\u0E4C\u0E2A\u0E31\u0E19",
      options: [
        { id: "a", textTh: "\u0E23\u0E2D\u0E22\u0E17\u0E32\u0E07\u0E40\u0E1B\u0E47\u0E19\u0E41\u0E19\u0E27\u0E42\u0E04\u0E49\u0E07\u0E43\u0E19\u0E2B\u0E49\u0E2D\u0E07\u0E2B\u0E21\u0E2D\u0E01\u0E17\u0E35\u0E48\u0E21\u0E35\u0E2A\u0E19\u0E32\u0E21\u0E41\u0E21\u0E48\u0E40\u0E2B\u0E25\u0E47\u0E01" },
        { id: "b", textTh: "\u0E2A\u0E31\u0E0D\u0E0D\u0E32\u0E13\u0E08\u0E32\u0E01\u0E16\u0E31\u0E07\u0E19\u0E49\u0E33\u0E1C\u0E2A\u0E21\u0E41\u0E04\u0E14\u0E40\u0E21\u0E35\u0E22\u0E21\u0E04\u0E25\u0E2D\u0E44\u0E23\u0E14\u0E4C\u0E43\u0E01\u0E25\u0E49\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E1B\u0E0F\u0E34\u0E01\u0E23\u0E13\u0E4C\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E23\u0E4C" },
        { id: "c", textTh: "\u0E01\u0E32\u0E23\u0E40\u0E1A\u0E19\u0E02\u0E2D\u0E07\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E2A\u0E39\u0E07\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E0A\u0E19\u0E01\u0E31\u0E1A\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19" },
        { id: "d", textTh: "\u0E23\u0E2D\u0E22\u0E17\u0E32\u0E07\u0E1A\u0E19\u0E41\u0E1C\u0E48\u0E19\u0E1F\u0E34\u0E25\u0E4C\u0E21\u0E17\u0E35\u0E48\u0E23\u0E31\u0E1A\u0E23\u0E31\u0E07\u0E2A\u0E35\u0E04\u0E2D\u0E2A\u0E21\u0E34\u0E01" }
      ],
      correctOptionId: "a",
      explanationTh: "\u0E41\u0E2D\u0E19\u0E40\u0E14\u0E2D\u0E23\u0E4C\u0E2A\u0E31\u0E19\u0E27\u0E34\u0E40\u0E04\u0E23\u0E32\u0E30\u0E2B\u0E4C\u0E20\u0E32\u0E1E\u0E23\u0E2D\u0E22\u0E17\u0E32\u0E07\u0E17\u0E35\u0E48\u0E42\u0E04\u0E49\u0E07\u0E43\u0E19\u0E2A\u0E19\u0E32\u0E21\u0E41\u0E21\u0E48\u0E40\u0E2B\u0E25\u0E47\u0E01\u0E02\u0E2D\u0E07\u0E2B\u0E49\u0E2D\u0E07\u0E2B\u0E21\u0E2D\u0E01 \u0E1E\u0E1A\u0E27\u0E48\u0E32\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E40\u0E2B\u0E21\u0E37\u0E2D\u0E19\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E41\u0E15\u0E48\u0E21\u0E35\u0E1B\u0E23\u0E30\u0E08\u0E38\u0E1A\u0E27\u0E01 \u0E2A\u0E48\u0E27\u0E19\u0E2A\u0E31\u0E0D\u0E0D\u0E32\u0E13\u0E08\u0E32\u0E01\u0E16\u0E31\u0E07\u0E19\u0E49\u0E33\u0E40\u0E1B\u0E47\u0E19\u0E2B\u0E25\u0E31\u0E01\u0E10\u0E32\u0E19\u0E02\u0E2D\u0E07\u0E19\u0E34\u0E27\u0E17\u0E23\u0E34\u0E42\u0E19 \u0E01\u0E32\u0E23\u0E40\u0E1A\u0E19\u0E02\u0E2D\u0E07\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E40\u0E1B\u0E47\u0E19\u0E2B\u0E25\u0E31\u0E01\u0E10\u0E32\u0E19\u0E02\u0E2D\u0E07\u0E04\u0E27\u0E32\u0E23\u0E4C\u0E01 \u0E41\u0E25\u0E30\u0E23\u0E2D\u0E22\u0E17\u0E32\u0E07\u0E1A\u0E19\u0E41\u0E1C\u0E48\u0E19\u0E1F\u0E34\u0E25\u0E4C\u0E21\u0E40\u0E1B\u0E47\u0E19\u0E2B\u0E25\u0E31\u0E01\u0E10\u0E32\u0E19\u0E02\u0E2D\u0E07\u0E44\u0E1E\u0E2D\u0E2D\u0E19"
    }),
    choiceTemplate({
      id: "C3",
      category: "concept",
      part: "B",
      provenanceTh: `PART B \xB7 ${BOOK} \u0E04\u0E33\u0E16\u0E32\u0E21\u0E15\u0E23\u0E27\u0E08\u0E2A\u0E2D\u0E1A\u0E04\u0E27\u0E32\u0E21\u0E40\u0E02\u0E49\u0E32\u0E43\u0E08 20.5 \u0E02\u0E49\u0E2D 3`,
      stemTh: "\u0E40\u0E1E\u0E23\u0E32\u0E30\u0E40\u0E2B\u0E15\u0E38\u0E43\u0E14\u0E40\u0E1E\u0E32\u0E25\u0E35\u0E08\u0E36\u0E07\u0E40\u0E2A\u0E19\u0E2D\u0E27\u0E48\u0E32\u0E21\u0E35\u0E19\u0E34\u0E27\u0E17\u0E23\u0E34\u0E42\u0E19",
      options: [
        { id: "a", textTh: "\u0E1B\u0E23\u0E30\u0E08\u0E38\u0E44\u0E1F\u0E1F\u0E49\u0E32\u0E01\u0E48\u0E2D\u0E19\u0E41\u0E25\u0E30\u0E2B\u0E25\u0E31\u0E07\u0E01\u0E32\u0E23\u0E2A\u0E25\u0E32\u0E22\u0E43\u0E2B\u0E49\u0E1A\u0E35\u0E15\u0E32\u0E44\u0E21\u0E48\u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E19" },
        { id: "b", textTh: "\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E2A\u0E48\u0E27\u0E19\u0E2B\u0E19\u0E36\u0E48\u0E07\u0E43\u0E19\u0E01\u0E32\u0E23\u0E2A\u0E25\u0E32\u0E22\u0E43\u0E2B\u0E49\u0E1A\u0E35\u0E15\u0E32\u0E2B\u0E32\u0E22\u0E44\u0E1B" },
        { id: "c", textTh: "\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19\u0E43\u0E19\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E1C\u0E25\u0E31\u0E01\u0E01\u0E31\u0E19\u0E41\u0E15\u0E48\u0E44\u0E21\u0E48\u0E41\u0E22\u0E01\u0E2D\u0E2D\u0E01\u0E08\u0E32\u0E01\u0E01\u0E31\u0E19" },
        { id: "d", textTh: "\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E17\u0E35\u0E48\u0E0A\u0E19\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19\u0E1A\u0E32\u0E07\u0E15\u0E31\u0E27\u0E40\u0E1A\u0E19\u0E2D\u0E2D\u0E01\u0E08\u0E32\u0E01\u0E41\u0E19\u0E27\u0E40\u0E14\u0E34\u0E21" }
      ],
      correctOptionId: "b",
      explanationTh: "\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E01\u0E48\u0E2D\u0E19\u0E41\u0E25\u0E30\u0E2B\u0E25\u0E31\u0E07\u0E01\u0E32\u0E23\u0E2A\u0E25\u0E32\u0E22\u0E43\u0E2B\u0E49\u0E1A\u0E35\u0E15\u0E32\u0E44\u0E21\u0E48\u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E19 \u0E40\u0E1E\u0E32\u0E25\u0E35\u0E08\u0E36\u0E07\u0E40\u0E2A\u0E19\u0E2D\u0E27\u0E48\u0E32\u0E21\u0E35\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E17\u0E35\u0E48\u0E44\u0E21\u0E48\u0E21\u0E35\u0E1B\u0E23\u0E30\u0E08\u0E38\u0E19\u0E33\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E2A\u0E48\u0E27\u0E19\u0E17\u0E35\u0E48\u0E2B\u0E32\u0E22\u0E44\u0E1B\u0E2D\u0E2D\u0E01\u0E44\u0E1B \u0E2A\u0E48\u0E27\u0E19\u0E1B\u0E23\u0E30\u0E08\u0E38\u0E44\u0E1F\u0E1F\u0E49\u0E32\u0E23\u0E27\u0E21\u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E19\u0E2D\u0E22\u0E39\u0E48\u0E41\u0E25\u0E49\u0E27 \u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E19\u0E35\u0E49\u0E08\u0E36\u0E07\u0E15\u0E49\u0E2D\u0E07\u0E40\u0E1B\u0E47\u0E19\u0E01\u0E25\u0E32\u0E07\u0E17\u0E32\u0E07\u0E44\u0E1F\u0E1F\u0E49\u0E32"
    }),
    choiceTemplate({
      id: "C4",
      category: "concept",
      part: "C",
      provenanceTh: `PART C \xB7 ${BOOK} \u0E04\u0E33\u0E16\u0E32\u0E21\u0E15\u0E23\u0E27\u0E08\u0E2A\u0E2D\u0E1A\u0E04\u0E27\u0E32\u0E21\u0E40\u0E02\u0E49\u0E32\u0E43\u0E08 20.5 \u0E02\u0E49\u0E2D 4`,
      stemTh: "\u0E41\u0E1A\u0E1A\u0E08\u0E33\u0E25\u0E2D\u0E07\u0E21\u0E32\u0E15\u0E23\u0E10\u0E32\u0E19\u0E41\u0E1A\u0E48\u0E07\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E21\u0E39\u0E25\u0E10\u0E32\u0E19\u0E2D\u0E2D\u0E01\u0E40\u0E1B\u0E47\u0E19\u0E01\u0E25\u0E38\u0E48\u0E21\u0E43\u0E14\u0E1A\u0E49\u0E32\u0E07",
      options: [
        { id: "a", textTh: "\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19 \u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19 \u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19 \u0E41\u0E25\u0E30\u0E42\u0E1F\u0E15\u0E2D\u0E19" },
        { id: "b", textTh: "\u0E04\u0E27\u0E32\u0E23\u0E4C\u0E01 \u0E21\u0E35\u0E0B\u0E2D\u0E19 \u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19 \u0E41\u0E25\u0E30\u0E2E\u0E34\u0E01\u0E2A\u0E4C\u0E42\u0E1A\u0E0B\u0E2D\u0E19" },
        { id: "c", textTh: "\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E2A\u0E2A\u0E32\u0E23 \u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E1B\u0E0F\u0E34\u0E2A\u0E2A\u0E32\u0E23 \u0E41\u0E25\u0E30\u0E2A\u0E2A\u0E32\u0E23\u0E21\u0E37\u0E14" },
        { id: "d", textTh: "\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E2A\u0E2A\u0E32\u0E23 \u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E2A\u0E37\u0E48\u0E2D\u0E41\u0E23\u0E07 \u0E41\u0E25\u0E30\u0E2E\u0E34\u0E01\u0E2A\u0E4C\u0E42\u0E1A\u0E0B\u0E2D\u0E19" }
      ],
      correctOptionId: "d",
      explanationTh: "\u0E41\u0E1A\u0E48\u0E07\u0E40\u0E1B\u0E47\u0E19 3 \u0E01\u0E25\u0E38\u0E48\u0E21 \u0E04\u0E37\u0E2D \u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E2A\u0E2A\u0E32\u0E23 (\u0E04\u0E27\u0E32\u0E23\u0E4C\u0E01\u0E41\u0E25\u0E30\u0E40\u0E25\u0E1B\u0E15\u0E2D\u0E19) \u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E2A\u0E37\u0E48\u0E2D\u0E41\u0E23\u0E07 (\u0E01\u0E25\u0E39\u0E2D\u0E2D\u0E19 \u0E42\u0E1F\u0E15\u0E2D\u0E19 \u0E14\u0E31\u0E1A\u0E40\u0E1A\u0E34\u0E25\u0E22\u0E39\u0E42\u0E1A\u0E0B\u0E2D\u0E19 \u0E0B\u0E35\u0E42\u0E1A\u0E0B\u0E2D\u0E19) \u0E41\u0E25\u0E30\u0E2E\u0E34\u0E01\u0E2A\u0E4C\u0E42\u0E1A\u0E0B\u0E2D\u0E19 \u0E2A\u0E48\u0E27\u0E19\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19 \u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19 \u0E41\u0E25\u0E30\u0E21\u0E35\u0E0B\u0E2D\u0E19\u0E40\u0E1B\u0E47\u0E19\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E1B\u0E23\u0E30\u0E01\u0E2D\u0E1A \u0E41\u0E25\u0E30\u0E41\u0E1A\u0E1A\u0E08\u0E33\u0E25\u0E2D\u0E07\u0E19\u0E35\u0E49\u0E22\u0E31\u0E07\u0E2D\u0E18\u0E34\u0E1A\u0E32\u0E22\u0E2A\u0E2A\u0E32\u0E23\u0E21\u0E37\u0E14\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49"
    }),
    choiceTemplate({
      id: "C5",
      category: "concept",
      part: "C",
      provenanceTh: `PART C \u0E41\u0E25\u0E30 PART D \xB7 \u0E14\u0E31\u0E14\u0E41\u0E1B\u0E25\u0E07\u0E08\u0E32\u0E01${BOOK} \u0E04\u0E33\u0E16\u0E32\u0E21\u0E17\u0E49\u0E32\u0E22\u0E1A\u0E17\u0E17\u0E35\u0E48 20 \u0E02\u0E49\u0E2D 30`,
      stemTh: "\u0E02\u0E49\u0E2D\u0E43\u0E14\u0E08\u0E31\u0E1A\u0E04\u0E39\u0E48\u0E2D\u0E31\u0E19\u0E15\u0E23\u0E01\u0E34\u0E23\u0E34\u0E22\u0E32\u0E01\u0E31\u0E1A\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E2A\u0E37\u0E48\u0E2D\u0E41\u0E23\u0E07\u0E44\u0E14\u0E49\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07",
      options: [
        { id: "a", textTh: "\u0E01\u0E32\u0E23\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27\u0E01\u0E31\u0E19\u0E02\u0E2D\u0E07\u0E04\u0E27\u0E32\u0E23\u0E4C\u0E01\u0E43\u0E19\u0E44\u0E1E\u0E2D\u0E2D\u0E19 \u2013 \u0E42\u0E1F\u0E15\u0E2D\u0E19" },
        { id: "b", textTh: "\u0E01\u0E32\u0E23\u0E1C\u0E25\u0E31\u0E01\u0E01\u0E31\u0E19\u0E23\u0E30\u0E2B\u0E27\u0E48\u0E32\u0E07\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E41\u0E2D\u0E25\u0E1F\u0E32\u0E01\u0E31\u0E1A\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A \u2013 \u0E01\u0E25\u0E39\u0E2D\u0E2D\u0E19" },
        { id: "c", textTh: "\u0E01\u0E32\u0E23\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E0A\u0E19\u0E34\u0E14\u0E02\u0E2D\u0E07\u0E04\u0E27\u0E32\u0E23\u0E4C\u0E01\u0E43\u0E19\u0E01\u0E32\u0E23\u0E2A\u0E25\u0E32\u0E22\u0E43\u0E2B\u0E49\u0E1A\u0E35\u0E15\u0E32\u0E25\u0E1A \u2013 \u0E14\u0E31\u0E1A\u0E40\u0E1A\u0E34\u0E25\u0E22\u0E39\u0E42\u0E1A\u0E0B\u0E2D\u0E19\u0E25\u0E1A" },
        { id: "d", textTh: "\u0E01\u0E32\u0E23\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27\u0E01\u0E31\u0E19\u0E23\u0E30\u0E2B\u0E27\u0E48\u0E32\u0E07\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19\u0E43\u0E19\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A \u2013 \u0E14\u0E31\u0E1A\u0E40\u0E1A\u0E34\u0E25\u0E22\u0E39\u0E42\u0E1A\u0E0B\u0E2D\u0E19\u0E25\u0E1A" }
      ],
      correctOptionId: "c",
      explanationTh: "\u0E01\u0E32\u0E23\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E0A\u0E19\u0E34\u0E14\u0E02\u0E2D\u0E07\u0E04\u0E27\u0E32\u0E23\u0E4C\u0E01\u0E40\u0E1B\u0E47\u0E19\u0E1C\u0E25\u0E02\u0E2D\u0E07\u0E41\u0E23\u0E07\u0E2D\u0E48\u0E2D\u0E19\u0E0B\u0E36\u0E48\u0E07\u0E21\u0E35\u0E14\u0E31\u0E1A\u0E40\u0E1A\u0E34\u0E25\u0E22\u0E39\u0E42\u0E1A\u0E0B\u0E2D\u0E19\u0E40\u0E1B\u0E47\u0E19\u0E2A\u0E37\u0E48\u0E2D \u0E2A\u0E48\u0E27\u0E19\u0E04\u0E27\u0E32\u0E23\u0E4C\u0E01\u0E43\u0E19\u0E44\u0E1E\u0E2D\u0E2D\u0E19\u0E22\u0E36\u0E14\u0E01\u0E31\u0E19\u0E14\u0E49\u0E27\u0E22\u0E01\u0E25\u0E39\u0E2D\u0E2D\u0E19 \u0E01\u0E32\u0E23\u0E1C\u0E25\u0E31\u0E01\u0E01\u0E31\u0E19\u0E23\u0E30\u0E2B\u0E27\u0E48\u0E32\u0E07\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E41\u0E2D\u0E25\u0E1F\u0E32\u0E01\u0E31\u0E1A\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E40\u0E1B\u0E47\u0E19\u0E41\u0E23\u0E07\u0E41\u0E21\u0E48\u0E40\u0E2B\u0E25\u0E47\u0E01\u0E44\u0E1F\u0E1F\u0E49\u0E32\u0E17\u0E35\u0E48\u0E21\u0E35\u0E42\u0E1F\u0E15\u0E2D\u0E19\u0E40\u0E1B\u0E47\u0E19\u0E2A\u0E37\u0E48\u0E2D \u0E41\u0E25\u0E30\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19\u0E22\u0E36\u0E14\u0E01\u0E31\u0E19\u0E42\u0E14\u0E22\u0E21\u0E35\u0E21\u0E35\u0E0B\u0E2D\u0E19\u0E40\u0E1B\u0E47\u0E19\u0E2A\u0E37\u0E48\u0E2D"
    }),
    choiceTemplate({
      id: "C6",
      category: "concept",
      part: "D",
      provenanceTh: `PART D \xB7 ${BOOK} \u0E04\u0E33\u0E16\u0E32\u0E21\u0E15\u0E23\u0E27\u0E08\u0E2A\u0E2D\u0E1A\u0E04\u0E27\u0E32\u0E21\u0E40\u0E02\u0E49\u0E32\u0E43\u0E08 20.5 \u0E02\u0E49\u0E2D 6 \xB7 \u0E40\u0E0A\u0E37\u0E48\u0E2D\u0E21\u0E01\u0E31\u0E1A SIM02`,
      stemTh: "\u0E43\u0E19\u0E01\u0E32\u0E23\u0E2A\u0E25\u0E32\u0E22\u0E43\u0E2B\u0E49\u0E1A\u0E35\u0E15\u0E32\u0E25\u0E1A \u0E04\u0E27\u0E32\u0E23\u0E4C\u0E01\u0E43\u0E19\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E41\u0E1B\u0E25\u0E07\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E44\u0E23",
      options: [
        { id: "a", textTh: "\u0E04\u0E27\u0E32\u0E23\u0E4C\u0E01\u0E14\u0E32\u0E27\u0E19\u0E4C 1 \u0E15\u0E31\u0E27\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E40\u0E1B\u0E47\u0E19\u0E04\u0E27\u0E32\u0E23\u0E4C\u0E01\u0E2D\u0E31\u0E1E \u0E41\u0E25\u0E49\u0E27\u0E1B\u0E25\u0E48\u0E2D\u0E22\u0E14\u0E31\u0E1A\u0E40\u0E1A\u0E34\u0E25\u0E22\u0E39\u0E42\u0E1A\u0E0B\u0E2D\u0E19\u0E25\u0E1A" },
        { id: "b", textTh: "\u0E04\u0E27\u0E32\u0E23\u0E4C\u0E01\u0E2D\u0E31\u0E1E 1 \u0E15\u0E31\u0E27\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E40\u0E1B\u0E47\u0E19\u0E04\u0E27\u0E32\u0E23\u0E4C\u0E01\u0E14\u0E32\u0E27\u0E19\u0E4C \u0E41\u0E25\u0E49\u0E27\u0E1B\u0E25\u0E48\u0E2D\u0E22\u0E14\u0E31\u0E1A\u0E40\u0E1A\u0E34\u0E25\u0E22\u0E39\u0E42\u0E1A\u0E0B\u0E2D\u0E19\u0E1A\u0E27\u0E01" },
        { id: "c", textTh: "\u0E04\u0E27\u0E32\u0E23\u0E4C\u0E01\u0E14\u0E32\u0E27\u0E19\u0E4C 1 \u0E15\u0E31\u0E27\u0E41\u0E15\u0E01\u0E2D\u0E2D\u0E01\u0E40\u0E1B\u0E47\u0E19\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E01\u0E31\u0E1A\u0E01\u0E25\u0E39\u0E2D\u0E2D\u0E19\u0E42\u0E14\u0E22\u0E44\u0E21\u0E48\u0E43\u0E0A\u0E49\u0E41\u0E23\u0E07\u0E2D\u0E48\u0E2D\u0E19" },
        { id: "d", textTh: "\u0E04\u0E27\u0E32\u0E23\u0E4C\u0E01\u0E17\u0E31\u0E49\u0E07 3 \u0E15\u0E31\u0E27\u0E04\u0E07\u0E40\u0E14\u0E34\u0E21 \u0E41\u0E15\u0E48\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19\u0E1B\u0E25\u0E48\u0E2D\u0E22\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E17\u0E35\u0E48\u0E2D\u0E22\u0E39\u0E48\u0E20\u0E32\u0E22\u0E43\u0E19\u0E2D\u0E2D\u0E01\u0E21\u0E32" }
      ],
      correctOptionId: "a",
      explanationTh: `${math("\\text{d} \\rightarrow \\text{u} + \\text{W}^-")} \u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19 (udd) \u0E08\u0E36\u0E07\u0E01\u0E25\u0E32\u0E22\u0E40\u0E1B\u0E47\u0E19\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19 (uud) \u0E08\u0E32\u0E01\u0E19\u0E31\u0E49\u0E19\u0E14\u0E31\u0E1A\u0E40\u0E1A\u0E34\u0E25\u0E22\u0E39\u0E42\u0E1A\u0E0B\u0E2D\u0E19\u0E25\u0E1A\u0E2A\u0E25\u0E32\u0E22\u0E40\u0E1B\u0E47\u0E19\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E41\u0E25\u0E30\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E41\u0E2D\u0E19\u0E15\u0E34\u0E19\u0E34\u0E27\u0E17\u0E23\u0E34\u0E42\u0E19 \u0E43\u0E19\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19\u0E44\u0E21\u0E48\u0E21\u0E35\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E2D\u0E22\u0E39\u0E48\u0E01\u0E48\u0E2D\u0E19`
    }),
    choiceTemplate({
      id: "C7",
      category: "concept",
      part: "D",
      provenanceTh: `PART D \xB7 ${BOOK} \u0E04\u0E33\u0E16\u0E32\u0E21\u0E17\u0E49\u0E32\u0E22\u0E1A\u0E17\u0E17\u0E35\u0E48 20 \u0E02\u0E49\u0E2D 28 \u0E41\u0E25\u0E30${MANUAL} \u0E2B\u0E31\u0E27\u0E02\u0E49\u0E2D 20.5 \u0E04\u0E27\u0E32\u0E21\u0E40\u0E02\u0E49\u0E32\u0E43\u0E08\u0E04\u0E25\u0E32\u0E14\u0E40\u0E04\u0E25\u0E37\u0E48\u0E2D\u0E19`,
      stemTh: "\u0E02\u0E49\u0E2D\u0E43\u0E14\u0E01\u0E25\u0E48\u0E32\u0E27\u0E16\u0E36\u0E07\u0E41\u0E23\u0E07\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E23\u0E4C\u0E44\u0E14\u0E49\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07",
      options: [
        { id: "a", textTh: "\u0E40\u0E1B\u0E47\u0E19\u0E41\u0E23\u0E07\u0E1E\u0E37\u0E49\u0E19\u0E10\u0E32\u0E19 \u0E40\u0E1E\u0E23\u0E32\u0E30\u0E40\u0E1B\u0E47\u0E19\u0E41\u0E23\u0E07\u0E40\u0E14\u0E35\u0E22\u0E27\u0E01\u0E31\u0E1A\u0E41\u0E23\u0E07\u0E40\u0E02\u0E49\u0E21" },
        { id: "b", textTh: "\u0E40\u0E1B\u0E47\u0E19\u0E41\u0E23\u0E07\u0E1E\u0E37\u0E49\u0E19\u0E10\u0E32\u0E19 \u0E40\u0E1E\u0E23\u0E32\u0E30\u0E21\u0E35\u0E21\u0E35\u0E0B\u0E2D\u0E19\u0E40\u0E1B\u0E47\u0E19\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E2A\u0E37\u0E48\u0E2D\u0E41\u0E23\u0E07" },
        { id: "c", textTh: "\u0E44\u0E21\u0E48\u0E40\u0E1B\u0E47\u0E19\u0E41\u0E23\u0E07\u0E1E\u0E37\u0E49\u0E19\u0E10\u0E32\u0E19 \u0E40\u0E1E\u0E23\u0E32\u0E30\u0E40\u0E1B\u0E47\u0E19\u0E1C\u0E25\u0E02\u0E2D\u0E07\u0E41\u0E23\u0E07\u0E42\u0E19\u0E49\u0E21\u0E16\u0E48\u0E27\u0E07\u0E23\u0E30\u0E2B\u0E27\u0E48\u0E32\u0E07\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19" },
        { id: "d", textTh: "\u0E44\u0E21\u0E48\u0E40\u0E1B\u0E47\u0E19\u0E41\u0E23\u0E07\u0E1E\u0E37\u0E49\u0E19\u0E10\u0E32\u0E19 \u0E40\u0E1E\u0E23\u0E32\u0E30\u0E40\u0E1B\u0E47\u0E19\u0E1C\u0E25\u0E02\u0E49\u0E32\u0E07\u0E40\u0E04\u0E35\u0E22\u0E07\u0E02\u0E2D\u0E07\u0E41\u0E23\u0E07\u0E40\u0E02\u0E49\u0E21\u0E23\u0E30\u0E2B\u0E27\u0E48\u0E32\u0E07\u0E04\u0E27\u0E32\u0E23\u0E4C\u0E01" }
      ],
      correctOptionId: "d",
      explanationTh: "\u0E41\u0E23\u0E07\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E23\u0E4C\u0E40\u0E1B\u0E47\u0E19\u0E41\u0E23\u0E07\u0E23\u0E30\u0E2B\u0E27\u0E48\u0E32\u0E07\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19\u0E0B\u0E36\u0E48\u0E07\u0E44\u0E21\u0E48\u0E43\u0E0A\u0E48\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E21\u0E39\u0E25\u0E10\u0E32\u0E19 \u0E41\u0E25\u0E30\u0E40\u0E1B\u0E47\u0E19\u0E1C\u0E25\u0E02\u0E49\u0E32\u0E07\u0E40\u0E04\u0E35\u0E22\u0E07\u0E02\u0E2D\u0E07\u0E41\u0E23\u0E07\u0E40\u0E02\u0E49\u0E21\u0E17\u0E35\u0E48\u0E22\u0E36\u0E14\u0E40\u0E2B\u0E19\u0E35\u0E48\u0E22\u0E27\u0E04\u0E27\u0E32\u0E23\u0E4C\u0E01\u0E20\u0E32\u0E22\u0E43\u0E19\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19 \u0E41\u0E23\u0E07\u0E40\u0E02\u0E49\u0E21\u0E01\u0E31\u0E1A\u0E41\u0E23\u0E07\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E23\u0E4C\u0E08\u0E36\u0E07\u0E40\u0E1B\u0E47\u0E19\u0E04\u0E19\u0E25\u0E30\u0E41\u0E23\u0E07\u0E01\u0E31\u0E19"
    }),
    choiceTemplate({
      id: "C8",
      category: "concept",
      part: "D",
      provenanceTh: `PART D \xB7 \u0E2A\u0E23\u0E49\u0E32\u0E07\u0E08\u0E32\u0E01\u0E40\u0E19\u0E37\u0E49\u0E2D\u0E2B\u0E32${BOOK} \u0E2B\u0E19\u0E49\u0E32 195 \u0E41\u0E25\u0E30 198 \xB7 \u0E40\u0E0A\u0E37\u0E48\u0E2D\u0E21\u0E01\u0E31\u0E1A SIM01`,
      stemTh: "\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E17\u0E35\u0E48\u0E1B\u0E23\u0E30\u0E01\u0E2D\u0E1A\u0E14\u0E49\u0E27\u0E22\u0E41\u0E2D\u0E19\u0E15\u0E34\u0E04\u0E27\u0E32\u0E23\u0E4C\u0E01\u0E2D\u0E31\u0E1E 2 \u0E15\u0E31\u0E27 \u0E41\u0E25\u0E30\u0E41\u0E2D\u0E19\u0E15\u0E34\u0E04\u0E27\u0E32\u0E23\u0E4C\u0E01\u0E14\u0E32\u0E27\u0E19\u0E4C 1 \u0E15\u0E31\u0E27 \u0E21\u0E35\u0E1B\u0E23\u0E30\u0E08\u0E38\u0E23\u0E27\u0E21\u0E40\u0E17\u0E48\u0E32\u0E43\u0E14",
      options: [
        { id: "a", textTh: "+1/3 e" },
        { id: "b", textTh: "\u2212e" },
        { id: "c", textTh: "0" },
        { id: "d", textTh: "+e" }
      ],
      correctOptionId: "b",
      explanationTh: `\u0E41\u0E2D\u0E19\u0E15\u0E34\u0E04\u0E27\u0E32\u0E23\u0E4C\u0E01\u0E21\u0E35\u0E1B\u0E23\u0E30\u0E08\u0E38\u0E15\u0E23\u0E07\u0E02\u0E49\u0E32\u0E21\u0E01\u0E31\u0E1A\u0E04\u0E27\u0E32\u0E23\u0E4C\u0E01 \u0E1B\u0E23\u0E30\u0E08\u0E38\u0E23\u0E27\u0E21\u0E08\u0E36\u0E07\u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E1A ${math("-\\tfrac{2}{3}e - \\tfrac{2}{3}e + \\tfrac{1}{3}e = -e")} \u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E19\u0E35\u0E49\u0E04\u0E37\u0E2D\u0E41\u0E2D\u0E19\u0E15\u0E34\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19`
    }),
    choiceTemplate({
      id: "C9",
      category: "concept",
      part: "C",
      provenanceTh: `PART C \xB7 ${BOOK} \u0E2B\u0E19\u0E49\u0E32 195\u2013196 \u0E41\u0E25\u0E30${MANUAL} \u0E2B\u0E31\u0E27\u0E02\u0E49\u0E2D 20.5 \u0E04\u0E27\u0E32\u0E21\u0E40\u0E02\u0E49\u0E32\u0E43\u0E08\u0E04\u0E25\u0E32\u0E14\u0E40\u0E04\u0E25\u0E37\u0E48\u0E2D\u0E19`,
      stemTh: "\u0E02\u0E49\u0E2D\u0E43\u0E14\u0E40\u0E23\u0E35\u0E22\u0E07\u0E41\u0E23\u0E07\u0E1E\u0E37\u0E49\u0E19\u0E10\u0E32\u0E19\u0E08\u0E32\u0E01\u0E04\u0E27\u0E32\u0E21\u0E41\u0E23\u0E07\u0E21\u0E32\u0E01\u0E44\u0E1B\u0E19\u0E49\u0E2D\u0E22\u0E44\u0E14\u0E49\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07",
      options: [
        { id: "a", textTh: "\u0E41\u0E23\u0E07\u0E42\u0E19\u0E49\u0E21\u0E16\u0E48\u0E27\u0E07 \u0E41\u0E23\u0E07\u0E40\u0E02\u0E49\u0E21 \u0E41\u0E23\u0E07\u0E41\u0E21\u0E48\u0E40\u0E2B\u0E25\u0E47\u0E01\u0E44\u0E1F\u0E1F\u0E49\u0E32 \u0E41\u0E23\u0E07\u0E2D\u0E48\u0E2D\u0E19" },
        { id: "b", textTh: "\u0E41\u0E23\u0E07\u0E40\u0E02\u0E49\u0E21 \u0E41\u0E23\u0E07\u0E2D\u0E48\u0E2D\u0E19 \u0E41\u0E23\u0E07\u0E41\u0E21\u0E48\u0E40\u0E2B\u0E25\u0E47\u0E01\u0E44\u0E1F\u0E1F\u0E49\u0E32 \u0E41\u0E23\u0E07\u0E42\u0E19\u0E49\u0E21\u0E16\u0E48\u0E27\u0E07" },
        { id: "c", textTh: "\u0E41\u0E23\u0E07\u0E40\u0E02\u0E49\u0E21 \u0E41\u0E23\u0E07\u0E41\u0E21\u0E48\u0E40\u0E2B\u0E25\u0E47\u0E01\u0E44\u0E1F\u0E1F\u0E49\u0E32 \u0E41\u0E23\u0E07\u0E2D\u0E48\u0E2D\u0E19 \u0E41\u0E23\u0E07\u0E42\u0E19\u0E49\u0E21\u0E16\u0E48\u0E27\u0E07" },
        { id: "d", textTh: "\u0E41\u0E23\u0E07\u0E41\u0E21\u0E48\u0E40\u0E2B\u0E25\u0E47\u0E01\u0E44\u0E1F\u0E1F\u0E49\u0E32 \u0E41\u0E23\u0E07\u0E40\u0E02\u0E49\u0E21 \u0E41\u0E23\u0E07\u0E42\u0E19\u0E49\u0E21\u0E16\u0E48\u0E27\u0E07 \u0E41\u0E23\u0E07\u0E2D\u0E48\u0E2D\u0E19" }
      ],
      correctOptionId: "c",
      explanationTh: `\u0E16\u0E49\u0E32\u0E43\u0E2B\u0E49\u0E41\u0E23\u0E07\u0E40\u0E02\u0E49\u0E21\u0E21\u0E35\u0E04\u0E27\u0E32\u0E21\u0E41\u0E23\u0E07\u0E40\u0E1B\u0E47\u0E19 1 \u0E41\u0E23\u0E07\u0E41\u0E21\u0E48\u0E40\u0E2B\u0E25\u0E47\u0E01\u0E44\u0E1F\u0E1F\u0E49\u0E32\u0E21\u0E35\u0E04\u0E48\u0E32\u0E1B\u0E23\u0E30\u0E21\u0E32\u0E13 ${math("10^{-2}")} \u0E41\u0E23\u0E07\u0E2D\u0E48\u0E2D\u0E19\u0E1B\u0E23\u0E30\u0E21\u0E32\u0E13 ${math("10^{-5}")} \u0E41\u0E25\u0E30\u0E41\u0E23\u0E07\u0E42\u0E19\u0E49\u0E21\u0E16\u0E48\u0E27\u0E07\u0E1B\u0E23\u0E30\u0E21\u0E32\u0E13 ${math("10^{-39}")}`
    }),
    choiceTemplate({
      id: "C10",
      category: "concept",
      part: "B",
      provenanceTh: `PART B \xB7 \u0E2A\u0E23\u0E49\u0E32\u0E07\u0E08\u0E32\u0E01\u0E40\u0E19\u0E37\u0E49\u0E2D\u0E2B\u0E32${BOOK} \u0E2B\u0E19\u0E49\u0E32 192`,
      stemTh: "\u0E01\u0E32\u0E23\u0E17\u0E14\u0E25\u0E2D\u0E07\u0E43\u0E14\u0E41\u0E2A\u0E14\u0E07\u0E27\u0E48\u0E32\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19\u0E41\u0E25\u0E30\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19\u0E21\u0E35\u0E2D\u0E07\u0E04\u0E4C\u0E1B\u0E23\u0E30\u0E01\u0E2D\u0E1A\u0E20\u0E32\u0E22\u0E43\u0E19",
      options: [
        { id: "a", textTh: "\u0E22\u0E34\u0E07\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E41\u0E2D\u0E25\u0E1F\u0E32\u0E44\u0E1B\u0E0A\u0E19\u0E41\u0E1C\u0E48\u0E19\u0E17\u0E2D\u0E07\u0E04\u0E33\u0E1A\u0E32\u0E07 \u0E41\u0E25\u0E49\u0E27\u0E14\u0E39\u0E01\u0E32\u0E23\u0E40\u0E1A\u0E19\u0E02\u0E2D\u0E07\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E41\u0E2D\u0E25\u0E1F\u0E32" },
        { id: "b", textTh: "\u0E40\u0E23\u0E48\u0E07\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E2A\u0E39\u0E07\u0E44\u0E1B\u0E0A\u0E19\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19\u0E41\u0E25\u0E30\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19 \u0E41\u0E25\u0E49\u0E27\u0E14\u0E39\u0E01\u0E32\u0E23\u0E40\u0E1A\u0E19" },
        { id: "c", textTh: "\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E23\u0E2D\u0E22\u0E17\u0E32\u0E07\u0E02\u0E2D\u0E07\u0E23\u0E31\u0E07\u0E2A\u0E35\u0E04\u0E2D\u0E2A\u0E21\u0E34\u0E01\u0E1A\u0E19\u0E41\u0E1C\u0E48\u0E19\u0E1F\u0E34\u0E25\u0E4C\u0E21 \u0E41\u0E25\u0E49\u0E27\u0E1E\u0E1A\u0E44\u0E1E\u0E2D\u0E2D\u0E19" },
        { id: "d", textTh: "\u0E40\u0E23\u0E48\u0E07\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19\u0E43\u0E2B\u0E49\u0E0A\u0E19\u0E01\u0E31\u0E19\u0E17\u0E35\u0E48\u0E41\u0E2D\u0E25\u0E40\u0E2D\u0E0A\u0E0B\u0E35 \u0E41\u0E25\u0E49\u0E27\u0E1E\u0E1A\u0E2E\u0E34\u0E01\u0E2A\u0E4C\u0E42\u0E1A\u0E0B\u0E2D\u0E19" }
      ],
      correctOptionId: "b",
      explanationTh: "\u0E1E.\u0E28. 2512 \u0E04\u0E13\u0E30\u0E19\u0E31\u0E01\u0E1F\u0E34\u0E2A\u0E34\u0E01\u0E2A\u0E4C\u0E43\u0E0A\u0E49\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E40\u0E23\u0E48\u0E07\u0E40\u0E0A\u0E34\u0E07\u0E40\u0E2A\u0E49\u0E19\u0E40\u0E23\u0E48\u0E07\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E44\u0E1B\u0E0A\u0E19\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19\u0E41\u0E25\u0E30\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19 \u0E23\u0E39\u0E1B\u0E41\u0E1A\u0E1A\u0E01\u0E32\u0E23\u0E40\u0E1A\u0E19\u0E41\u0E2A\u0E14\u0E07\u0E27\u0E48\u0E32\u0E20\u0E32\u0E22\u0E43\u0E19\u0E21\u0E35\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E17\u0E35\u0E48\u0E40\u0E25\u0E47\u0E01\u0E01\u0E27\u0E48\u0E32 3 \u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04 \u0E2A\u0E48\u0E27\u0E19\u0E01\u0E32\u0E23\u0E22\u0E34\u0E07\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E41\u0E2D\u0E25\u0E1F\u0E32\u0E43\u0E2A\u0E48\u0E41\u0E1C\u0E48\u0E19\u0E17\u0E2D\u0E07\u0E04\u0E33\u0E02\u0E2D\u0E07\u0E23\u0E31\u0E17\u0E40\u0E17\u0E2D\u0E23\u0E4C\u0E1F\u0E2D\u0E23\u0E4C\u0E14\u0E41\u0E2A\u0E14\u0E07\u0E27\u0E48\u0E32\u0E2D\u0E30\u0E15\u0E2D\u0E21\u0E21\u0E35\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A"
    }),
    // ============================== Category 2 — calculation ==============================
    numericTemplate({
      id: "N1",
      category: "calculation",
      part: "A",
      standard: Object.freeze({ pairs: 1 }),
      grid: Object.freeze({ pairs: [2, 3, 4, 5, 6, 8, 10] }),
      provenanceTh: provenance("\u0E1B\u0E31\u0E0D\u0E2B\u0E32\u0E17\u0E49\u0E32\u0E22\u0E1A\u0E17\u0E17\u0E35\u0E48 20 \u0E02\u0E49\u0E2D 38 \u0E01", "\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E08\u0E33\u0E19\u0E27\u0E19\u0E04\u0E39\u0E48"),
      unitLabel: "\u0E08\u0E39\u0E25 (J)",
      build: ({ pairs }) => {
        const pairMeV = annihilationEnergyMeV("e");
        const energy = joulesFromMeV(pairs * pairMeV);
        const total = (pairs * pairMeV).toFixed(3);
        return {
          stemTh: `\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E01\u0E31\u0E1A\u0E42\u0E1E\u0E0B\u0E34\u0E15\u0E23\u0E2D\u0E19 ${pairs} \u0E04\u0E39\u0E48\u0E40\u0E01\u0E34\u0E14\u0E01\u0E32\u0E23\u0E1B\u0E23\u0E30\u0E25\u0E31\u0E22\u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14 \u0E44\u0E14\u0E49\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E23\u0E27\u0E21\u0E01\u0E35\u0E48\u0E08\u0E39\u0E25 \u0E42\u0E14\u0E22\u0E44\u0E21\u0E48\u0E1E\u0E34\u0E08\u0E32\u0E23\u0E13\u0E32\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E08\u0E25\u0E19\u0E4C\u0E40\u0E23\u0E34\u0E48\u0E21\u0E15\u0E49\u0E19 \u0E01\u0E33\u0E2B\u0E19\u0E14\u0E21\u0E27\u0E25\u0E02\u0E2D\u0E07\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19 ${math("0.511\\ \\text{MeV}/c^2")} \u0E41\u0E25\u0E30 ${EV_GIVEN} (${THREE_FIGURES})`,
          expected: energy,
          solution: {
            given: ["m = 0.511\\ \\text{MeV}/c^2", `N = ${pairs}`],
            steps: [
              { labelTh: "\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E08\u0E32\u0E01\u0E01\u0E32\u0E23\u0E1B\u0E23\u0E30\u0E25\u0E31\u0E22 1 \u0E04\u0E39\u0E48", latex: `E_1 = 2mc^2 = 2(0.511\\ \\text{MeV}) = ${pairMeV.toFixed(3)}\\ \\text{MeV}` },
              { labelTh: "\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E23\u0E27\u0E21 \u0E41\u0E25\u0E49\u0E27\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E2B\u0E19\u0E48\u0E27\u0E22\u0E40\u0E1B\u0E47\u0E19\u0E08\u0E39\u0E25", latex: `E = NE_1 = (${total} \\times 10^{6})(${TEN(ELEMENTARY_CHARGE_C, 4)}\\ \\text{J}) = ${TEN(energy)}\\ \\text{J}` }
            ],
            answerLatex: `E = ${TEN(energy)}\\ \\text{J}`,
            notes: pairs === 1 ? [{ kind: "info", textTh: "\u0E04\u0E39\u0E48\u0E21\u0E37\u0E2D\u0E04\u0E23\u0E39\u0E43\u0E0A\u0E49\u0E04\u0E48\u0E32\u0E17\u0E35\u0E48\u0E1B\u0E31\u0E14\u0E40\u0E28\u0E29\u0E41\u0E25\u0E49\u0E27 \u0E44\u0E14\u0E49 1.6 \xD7 10\u207B\xB9\xB3 \u0E08\u0E39\u0E25 \u0E0B\u0E36\u0E48\u0E07\u0E2D\u0E22\u0E39\u0E48\u0E43\u0E19\u0E0A\u0E48\u0E27\u0E07\u0E17\u0E35\u0E48\u0E22\u0E2D\u0E21\u0E23\u0E31\u0E1A" }] : []
          }
        };
      }
    }),
    numericTemplate({
      id: "N2",
      category: "calculation",
      part: "A",
      standard: Object.freeze({ particle: "proton", pairs: 1 }),
      grid: Object.freeze({ particle: ["mu", "pion", "tau"], pairs: [1, 2, 3, 4, 5] }),
      provenanceTh: provenance("\u0E1B\u0E31\u0E0D\u0E2B\u0E32\u0E17\u0E49\u0E32\u0E22\u0E1A\u0E17\u0E17\u0E35\u0E48 20 \u0E02\u0E49\u0E2D 38 \u0E02", "\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E0A\u0E19\u0E34\u0E14\u0E02\u0E2D\u0E07\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E41\u0E25\u0E30\u0E08\u0E33\u0E19\u0E27\u0E19\u0E04\u0E39\u0E48"),
      unitLabel: "MeV",
      build: ({ particle: particle2, pairs }) => {
        const mass = massMeVText(particle2);
        const energy = pairs * annihilationEnergyMeV(particle2);
        const pairStep = `E_1 = 2mc^2 = 2(${mass}\\ \\text{MeV}) = ${TEN(energy / pairs, 5)}\\ \\text{MeV}`;
        return {
          stemTh: `${PAIR_TH[particle2]} ${pairs} \u0E04\u0E39\u0E48\u0E40\u0E01\u0E34\u0E14\u0E01\u0E32\u0E23\u0E1B\u0E23\u0E30\u0E25\u0E31\u0E22\u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14 \u0E44\u0E14\u0E49\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E23\u0E27\u0E21\u0E02\u0E2D\u0E07\u0E17\u0E38\u0E01\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E17\u0E35\u0E48\u0E40\u0E01\u0E34\u0E14\u0E02\u0E36\u0E49\u0E19\u0E01\u0E35\u0E48\u0E40\u0E21\u0E01\u0E30\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E42\u0E27\u0E25\u0E15\u0E4C \u0E42\u0E14\u0E22\u0E44\u0E21\u0E48\u0E1E\u0E34\u0E08\u0E32\u0E23\u0E13\u0E32\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E08\u0E25\u0E19\u0E4C\u0E40\u0E23\u0E34\u0E48\u0E21\u0E15\u0E49\u0E19 \u0E01\u0E33\u0E2B\u0E19\u0E14\u0E21\u0E27\u0E25\u0E02\u0E2D\u0E07${nameOf(particle2)} ${math(massLatex(particle2))} (${THREE_FIGURES})`,
          expected: energy,
          solution: {
            given: [`m = ${massLatex(particle2)}`, `N = ${pairs}`],
            steps: [
              { labelTh: "\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E08\u0E32\u0E01\u0E01\u0E32\u0E23\u0E1B\u0E23\u0E30\u0E25\u0E31\u0E22 1 \u0E04\u0E39\u0E48", latex: pairStep },
              { labelTh: "\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E23\u0E27\u0E21", latex: `E = NE_1 = ${pairs}(${TEN(energy / pairs, 5)}\\ \\text{MeV}) = ${TEN(energy)}\\ \\text{MeV}` }
            ],
            answerLatex: `E = ${TEN(energy)}\\ \\text{MeV}`,
            notes: particle2 === "proton" ? [{ kind: "info", textTh: "\u0E04\u0E39\u0E48\u0E21\u0E37\u0E2D\u0E04\u0E23\u0E39\u0E44\u0E14\u0E49 1878 MeV \u0E40\u0E1E\u0E23\u0E32\u0E30\u0E1B\u0E31\u0E14\u0E40\u0E28\u0E29\u0E21\u0E27\u0E25 \u0E04\u0E48\u0E32\u0E19\u0E35\u0E49\u0E2D\u0E22\u0E39\u0E48\u0E43\u0E19\u0E0A\u0E48\u0E27\u0E07\u0E17\u0E35\u0E48\u0E22\u0E2D\u0E21\u0E23\u0E31\u0E1A \u0E01\u0E32\u0E23\u0E1B\u0E23\u0E30\u0E25\u0E31\u0E22\u0E04\u0E39\u0E48\u0E19\u0E35\u0E49\u0E21\u0E31\u0E01\u0E43\u0E2B\u0E49\u0E44\u0E1E\u0E2D\u0E2D\u0E19\u0E2B\u0E25\u0E32\u0E22\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E14\u0E49\u0E27\u0E22" }] : []
          }
        };
      }
    }),
    numericTemplate({
      id: "N3",
      category: "calculation",
      part: "A",
      standard: Object.freeze({ energy: 1e-3 }),
      grid: Object.freeze({ energy: [2e-3, 3e-3, 4e-3, 5e-3, 6e-3, 8e-3] }),
      provenanceTh: ({ mode }) => `\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E08\u0E32\u0E01\u0E40\u0E19\u0E37\u0E49\u0E2D\u0E2B\u0E32${BOOK} \u0E2B\u0E19\u0E49\u0E32 188${mode === "random" ? " \u0E42\u0E14\u0E22\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E23\u0E27\u0E21" : ""}`,
      unitLabel: "\u0E04\u0E39\u0E48",
      build: ({ energy }) => {
        const pairMeV = annihilationEnergyMeV("e");
        const pairJ = joulesFromMeV(pairMeV);
        const pairs = pairsForEnergy("e", energy);
        return {
          stemTh: `\u0E01\u0E32\u0E23\u0E1B\u0E23\u0E30\u0E25\u0E31\u0E22\u0E02\u0E2D\u0E07\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E01\u0E31\u0E1A\u0E42\u0E1E\u0E0B\u0E34\u0E15\u0E23\u0E2D\u0E19\u0E43\u0E2B\u0E49\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E23\u0E27\u0E21 ${math(`${TEN(energy, 2)}\\ \\text{J}`)} \u0E21\u0E35\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E41\u0E25\u0E30\u0E42\u0E1E\u0E0B\u0E34\u0E15\u0E23\u0E2D\u0E19\u0E1B\u0E23\u0E30\u0E25\u0E31\u0E22\u0E44\u0E1B\u0E01\u0E35\u0E48\u0E04\u0E39\u0E48 \u0E42\u0E14\u0E22\u0E44\u0E21\u0E48\u0E1E\u0E34\u0E08\u0E32\u0E23\u0E13\u0E32\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E08\u0E25\u0E19\u0E4C\u0E40\u0E23\u0E34\u0E48\u0E21\u0E15\u0E49\u0E19 \u0E01\u0E33\u0E2B\u0E19\u0E14\u0E21\u0E27\u0E25\u0E02\u0E2D\u0E07\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19 ${math("0.511\\ \\text{MeV}/c^2")} \u0E41\u0E25\u0E30 ${EV_GIVEN} (${THREE_FIGURES})`,
          expected: pairs,
          solution: {
            given: [`E = ${TEN(energy, 2)}\\ \\text{J}`, "m = 0.511\\ \\text{MeV}/c^2"],
            steps: [
              { labelTh: "\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E08\u0E32\u0E01\u0E01\u0E32\u0E23\u0E1B\u0E23\u0E30\u0E25\u0E31\u0E22 1 \u0E04\u0E39\u0E48", latex: `E_1 = 2mc^2 = ${pairMeV.toFixed(3)}\\ \\text{MeV} = ${TEN(pairJ, 4)}\\ \\text{J}` },
              { labelTh: "\u0E08\u0E33\u0E19\u0E27\u0E19\u0E04\u0E39\u0E48", latex: `N = \\dfrac{E}{E_1} = \\dfrac{${TEN(energy, 2)}}{${TEN(pairJ, 4)}} = ${TEN(pairs)}` }
            ],
            answerLatex: `N = ${TEN(pairs)}`,
            notes: []
          }
        };
      }
    }),
    numericTemplate({
      id: "N4",
      category: "calculation",
      part: "C",
      standard: Object.freeze({ particle: "mu" }),
      grid: Object.freeze({ particle: ["pion", "proton", "tau", "b", "W", "Z", "H"] }),
      provenanceTh: ({ mode }) => `\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E08\u0E32\u0E01\u0E02\u0E49\u0E2D\u0E2A\u0E31\u0E07\u0E40\u0E01\u0E15\u0E40\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E2B\u0E19\u0E48\u0E27\u0E22\u0E21\u0E27\u0E25\u0E43\u0E19${BOOK} \u0E2B\u0E19\u0E49\u0E32 194${mode === "random" ? " \u0E42\u0E14\u0E22\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E0A\u0E19\u0E34\u0E14\u0E02\u0E2D\u0E07\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04" : ""}`,
      unitLabel: "\u0E01\u0E34\u0E42\u0E25\u0E01\u0E23\u0E31\u0E21 (kg)",
      build: ({ particle: particle2 }) => {
        const massMeV = massOf(particle2);
        const energyJ = joulesFromMeV(massMeV);
        const massKg = massKgFromMeV(massMeV);
        const [value, unit] = getParticle(particle2).massLabel.split("/")[0].split(" ");
        return {
          stemTh: `${nameOf(particle2)}\u0E21\u0E35\u0E21\u0E27\u0E25 ${math(massLatex(particle2))} \u0E04\u0E34\u0E14\u0E40\u0E1B\u0E47\u0E19\u0E01\u0E35\u0E48\u0E01\u0E34\u0E42\u0E25\u0E01\u0E23\u0E31\u0E21 \u0E01\u0E33\u0E2B\u0E19\u0E14 ${EV_GIVEN} \u0E41\u0E25\u0E30 ${math(`c = ${TEN(SPEED_OF_LIGHT, 4)}\\ \\text{m/s}`)} (${THREE_FIGURES})`,
          expected: massKg,
          solution: {
            given: [`mc^2 = ${value}\\ \\text{${unit}}`, `c = ${TEN(SPEED_OF_LIGHT, 4)}\\ \\text{m/s}`],
            steps: [
              { labelTh: "\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E40\u0E1B\u0E47\u0E19\u0E08\u0E39\u0E25", latex: `mc^2 = (${value} \\times 10^{${unit === "GeV" ? 9 : 6}})(${TEN(ELEMENTARY_CHARGE_C, 4)}\\ \\text{J}) = ${TEN(energyJ, 4)}\\ \\text{J}` },
              { labelTh: "\u0E2B\u0E32\u0E23\u0E14\u0E49\u0E27\u0E22\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E40\u0E23\u0E47\u0E27\u0E41\u0E2A\u0E07\u0E22\u0E01\u0E01\u0E33\u0E25\u0E31\u0E07\u0E2A\u0E2D\u0E07", latex: `m = \\dfrac{${TEN(energyJ, 4)}}{(${TEN(SPEED_OF_LIGHT, 4)})^2} = ${TEN(massKg)}\\ \\text{kg}` }
            ],
            answerLatex: `m = ${TEN(massKg)}\\ \\text{kg}`,
            notes: []
          }
        };
      }
    }),
    numericTemplate({
      id: "N5",
      category: "calculation",
      part: "B",
      standard: Object.freeze({ momentum: 1e-18 }),
      grid: Object.freeze({ momentum: [2e-18, 25e-19, 4e-18, 5e-18, 8e-18, 2e-17] }),
      provenanceTh: ({ mode }) => `\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E08\u0E32\u0E01${BOOK} \u0E04\u0E33\u0E16\u0E32\u0E21\u0E17\u0E49\u0E32\u0E22\u0E1A\u0E17\u0E17\u0E35\u0E48 20 \u0E02\u0E49\u0E2D 26${mode === "random" ? " \u0E42\u0E14\u0E22\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E42\u0E21\u0E40\u0E21\u0E19\u0E15\u0E31\u0E21" : ""}`,
      unitLabel: "\u0E40\u0E21\u0E15\u0E23 (m)",
      build: ({ momentum }) => {
        const wavelength = deBroglieWavelength(momentum);
        return {
          stemTh: `\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E43\u0E19\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E40\u0E23\u0E48\u0E07\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E21\u0E35\u0E42\u0E21\u0E40\u0E21\u0E19\u0E15\u0E31\u0E21 ${math(`${TEN(momentum, 2)}\\ \\text{kg}\\cdot\\text{m/s}`)} \u0E21\u0E35\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E40\u0E14\u0E2D\u0E1A\u0E23\u0E2D\u0E22\u0E25\u0E4C\u0E01\u0E35\u0E48\u0E40\u0E21\u0E15\u0E23 \u0E01\u0E33\u0E2B\u0E19\u0E14 ${math(`h = ${TEN(PLANCK_CONSTANT, 4)}\\ \\text{J}\\cdot\\text{s}`)} (${THREE_FIGURES})`,
          expected: wavelength,
          solution: {
            given: [`p = ${TEN(momentum, 2)}\\ \\text{kg}\\cdot\\text{m/s}`, `h = ${TEN(PLANCK_CONSTANT, 4)}\\ \\text{J}\\cdot\\text{s}`],
            steps: [
              { labelTh: "\u0E2A\u0E21\u0E01\u0E32\u0E23\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E40\u0E14\u0E2D\u0E1A\u0E23\u0E2D\u0E22\u0E25\u0E4C", latex: "\\lambda = \\dfrac{h}{p}" },
              { labelTh: "\u0E41\u0E17\u0E19\u0E04\u0E48\u0E32", latex: `\\lambda = \\dfrac{${TEN(PLANCK_CONSTANT, 4)}}{${TEN(momentum, 2)}} = ${TEN(wavelength)}\\ \\text{m}` }
            ],
            answerLatex: `\\lambda = ${TEN(wavelength)}\\ \\text{m}`,
            notes: [{ kind: "info", textTh: "\u0E42\u0E21\u0E40\u0E21\u0E19\u0E15\u0E31\u0E21\u0E22\u0E34\u0E48\u0E07\u0E2A\u0E39\u0E07 \u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E22\u0E34\u0E48\u0E07\u0E2A\u0E31\u0E49\u0E19 \u0E08\u0E36\u0E07\u0E43\u0E0A\u0E49\u0E28\u0E36\u0E01\u0E29\u0E32\u0E2A\u0E34\u0E48\u0E07\u0E17\u0E35\u0E48\u0E40\u0E25\u0E47\u0E01\u0E25\u0E07\u0E44\u0E14\u0E49" }]
          }
        };
      }
    }),
    // ============================== Category 3 — application ==============================
    choiceTemplate({
      id: "A1",
      category: "application",
      part: "E",
      provenanceTh: `PART E \xB7 \u0E2A\u0E23\u0E49\u0E32\u0E07\u0E08\u0E32\u0E01\u0E40\u0E19\u0E37\u0E49\u0E2D\u0E2B\u0E32${BOOK} \u0E2B\u0E19\u0E49\u0E32 201 \u0E41\u0E25\u0E30\u0E23\u0E39\u0E1B 20.55 \xB7 \u0E40\u0E0A\u0E37\u0E48\u0E2D\u0E21\u0E01\u0E31\u0E1A SIM03`,
      stemTh: "\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E40\u0E1E\u0E17\u0E2B\u0E32\u0E15\u0E33\u0E41\u0E2B\u0E19\u0E48\u0E07\u0E02\u0E2D\u0E07\u0E40\u0E0B\u0E25\u0E25\u0E4C\u0E21\u0E30\u0E40\u0E23\u0E47\u0E07\u0E44\u0E14\u0E49\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E44\u0E23",
      options: [
        { id: "a", textTh: "\u0E27\u0E31\u0E14\u0E04\u0E27\u0E32\u0E21\u0E40\u0E02\u0E49\u0E21\u0E02\u0E2D\u0E07\u0E23\u0E31\u0E07\u0E2A\u0E35\u0E40\u0E2D\u0E01\u0E0B\u0E4C\u0E17\u0E35\u0E48\u0E17\u0E30\u0E25\u0E38\u0E1C\u0E48\u0E32\u0E19\u0E40\u0E19\u0E37\u0E49\u0E2D\u0E40\u0E22\u0E37\u0E48\u0E2D\u0E41\u0E15\u0E48\u0E25\u0E30\u0E0A\u0E19\u0E34\u0E14\u0E43\u0E19\u0E41\u0E19\u0E27\u0E40\u0E14\u0E35\u0E22\u0E27" },
        { id: "b", textTh: "\u0E2B\u0E32\u0E08\u0E38\u0E14\u0E15\u0E31\u0E14\u0E02\u0E2D\u0E07\u0E41\u0E19\u0E27\u0E2B\u0E31\u0E27\u0E27\u0E31\u0E14\u0E2B\u0E25\u0E32\u0E22\u0E04\u0E39\u0E48\u0E17\u0E35\u0E48\u0E23\u0E31\u0E1A\u0E42\u0E1F\u0E15\u0E2D\u0E19\u0E0B\u0E36\u0E48\u0E07\u0E44\u0E1B\u0E43\u0E19\u0E17\u0E34\u0E28\u0E15\u0E23\u0E07\u0E02\u0E49\u0E32\u0E21\u0E01\u0E31\u0E19" },
        { id: "c", textTh: "\u0E16\u0E48\u0E32\u0E22\u0E20\u0E32\u0E1E\u0E42\u0E1E\u0E0B\u0E34\u0E15\u0E23\u0E2D\u0E19\u0E17\u0E35\u0E48\u0E27\u0E34\u0E48\u0E07\u0E08\u0E32\u0E01\u0E40\u0E0B\u0E25\u0E25\u0E4C\u0E21\u0E30\u0E40\u0E23\u0E47\u0E07\u0E2D\u0E2D\u0E01\u0E21\u0E32\u0E16\u0E36\u0E07\u0E2B\u0E31\u0E27\u0E27\u0E31\u0E14\u0E42\u0E14\u0E22\u0E15\u0E23\u0E07" },
        { id: "d", textTh: "\u0E27\u0E31\u0E14\u0E40\u0E27\u0E25\u0E32\u0E17\u0E35\u0E48\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19\u0E43\u0E0A\u0E49\u0E40\u0E04\u0E25\u0E37\u0E48\u0E2D\u0E19\u0E17\u0E35\u0E48\u0E08\u0E32\u0E01\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E40\u0E23\u0E48\u0E07\u0E44\u0E1B\u0E16\u0E36\u0E07\u0E40\u0E0B\u0E25\u0E25\u0E4C\u0E21\u0E30\u0E40\u0E23\u0E47\u0E07" }
      ],
      correctOptionId: "b",
      explanationTh: "\u0E42\u0E1E\u0E0B\u0E34\u0E15\u0E23\u0E2D\u0E19\u0E1B\u0E23\u0E30\u0E25\u0E31\u0E22\u0E01\u0E31\u0E1A\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E43\u0E19\u0E40\u0E19\u0E37\u0E49\u0E2D\u0E40\u0E22\u0E37\u0E48\u0E2D \u0E44\u0E14\u0E49\u0E42\u0E1F\u0E15\u0E2D\u0E19\u0E2A\u0E2D\u0E07\u0E15\u0E31\u0E27\u0E44\u0E1B\u0E43\u0E19\u0E17\u0E34\u0E28\u0E15\u0E23\u0E07\u0E02\u0E49\u0E32\u0E21\u0E01\u0E31\u0E19\u0E16\u0E36\u0E07\u0E2B\u0E31\u0E27\u0E27\u0E31\u0E14\u0E2B\u0E19\u0E36\u0E48\u0E07\u0E04\u0E39\u0E48 \u0E41\u0E19\u0E27\u0E02\u0E2D\u0E07\u0E2B\u0E31\u0E27\u0E27\u0E31\u0E14\u0E2B\u0E25\u0E32\u0E22\u0E04\u0E39\u0E48\u0E15\u0E31\u0E14\u0E01\u0E31\u0E19\u0E17\u0E35\u0E48\u0E15\u0E33\u0E41\u0E2B\u0E19\u0E48\u0E07\u0E40\u0E01\u0E34\u0E14\u0E01\u0E32\u0E23\u0E1B\u0E23\u0E30\u0E25\u0E31\u0E22 \u0E40\u0E0B\u0E25\u0E25\u0E4C\u0E21\u0E30\u0E40\u0E23\u0E47\u0E07\u0E14\u0E39\u0E14\u0E01\u0E25\u0E37\u0E19\u0E01\u0E25\u0E39\u0E42\u0E04\u0E2A\u0E21\u0E32\u0E01 \u0E08\u0E36\u0E07\u0E40\u0E01\u0E34\u0E14\u0E01\u0E32\u0E23\u0E1B\u0E23\u0E30\u0E25\u0E31\u0E22\u0E17\u0E35\u0E48\u0E19\u0E31\u0E48\u0E19\u0E21\u0E32\u0E01"
    }),
    choiceTemplate({
      id: "A2",
      category: "application",
      part: "E",
      provenanceTh: `PART E \xB7 ${BOOK} \u0E04\u0E33\u0E16\u0E32\u0E21\u0E17\u0E49\u0E32\u0E22\u0E1A\u0E17\u0E17\u0E35\u0E48 20 \u0E02\u0E49\u0E2D 31`,
      stemTh: "\u0E02\u0E49\u0E2D\u0E43\u0E14\u0E40\u0E1B\u0E47\u0E19\u0E02\u0E49\u0E2D\u0E14\u0E35\u0E02\u0E2D\u0E07\u0E01\u0E32\u0E23\u0E1A\u0E33\u0E1A\u0E31\u0E14\u0E14\u0E49\u0E27\u0E22\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E40\u0E17\u0E35\u0E22\u0E1A\u0E01\u0E31\u0E1A\u0E01\u0E32\u0E23\u0E43\u0E0A\u0E49\u0E23\u0E31\u0E07\u0E2A\u0E35\u0E40\u0E2D\u0E01\u0E0B\u0E4C\u0E23\u0E31\u0E01\u0E29\u0E32\u0E21\u0E30\u0E40\u0E23\u0E47\u0E07\u0E17\u0E35\u0E48\u0E2D\u0E22\u0E39\u0E48\u0E25\u0E36\u0E01",
      options: [
        { id: "a", textTh: "\u0E40\u0E19\u0E37\u0E49\u0E2D\u0E40\u0E22\u0E37\u0E48\u0E2D\u0E14\u0E35\u0E23\u0E2D\u0E1A\u0E40\u0E0B\u0E25\u0E25\u0E4C\u0E21\u0E30\u0E40\u0E23\u0E47\u0E07\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E1B\u0E23\u0E34\u0E21\u0E32\u0E13\u0E23\u0E31\u0E07\u0E2A\u0E35\u0E19\u0E49\u0E2D\u0E22\u0E01\u0E27\u0E48\u0E32" },
        { id: "b", textTh: "\u0E1C\u0E34\u0E27\u0E2B\u0E19\u0E31\u0E07\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E2A\u0E48\u0E27\u0E19\u0E43\u0E2B\u0E0D\u0E48\u0E02\u0E2D\u0E07\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19\u0E41\u0E17\u0E19\u0E40\u0E0B\u0E25\u0E25\u0E4C\u0E21\u0E30\u0E40\u0E23\u0E47\u0E07" },
        { id: "c", textTh: "\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19\u0E17\u0E30\u0E25\u0E38\u0E1C\u0E48\u0E32\u0E19\u0E23\u0E48\u0E32\u0E07\u0E01\u0E32\u0E22\u0E2D\u0E2D\u0E01\u0E44\u0E1B\u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14 \u0E08\u0E36\u0E07\u0E44\u0E21\u0E48\u0E21\u0E35\u0E1C\u0E25\u0E15\u0E48\u0E2D\u0E40\u0E0B\u0E25\u0E25\u0E4C" },
        { id: "d", textTh: "\u0E43\u0E0A\u0E49\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E15\u0E48\u0E33 \u0E08\u0E36\u0E07\u0E44\u0E21\u0E48\u0E15\u0E49\u0E2D\u0E07\u0E43\u0E0A\u0E49\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E40\u0E23\u0E48\u0E07\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04" }
      ],
      correctOptionId: "a",
      explanationTh: "\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19\u0E16\u0E48\u0E32\u0E22\u0E42\u0E2D\u0E19\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E2A\u0E48\u0E27\u0E19\u0E43\u0E2B\u0E0D\u0E48\u0E43\u0E2B\u0E49\u0E40\u0E0B\u0E25\u0E25\u0E4C\u0E21\u0E30\u0E40\u0E23\u0E47\u0E07 \u0E40\u0E19\u0E37\u0E49\u0E2D\u0E40\u0E22\u0E37\u0E48\u0E2D\u0E14\u0E35\u0E01\u0E48\u0E2D\u0E19\u0E16\u0E36\u0E07\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A\u0E23\u0E31\u0E07\u0E2A\u0E35\u0E04\u0E48\u0E2D\u0E19\u0E02\u0E49\u0E32\u0E07\u0E19\u0E49\u0E2D\u0E22\u0E41\u0E25\u0E30\u0E14\u0E49\u0E32\u0E19\u0E2B\u0E25\u0E31\u0E07\u0E41\u0E17\u0E1A\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E23\u0E31\u0E1A \u0E2A\u0E48\u0E27\u0E19\u0E23\u0E31\u0E07\u0E2A\u0E35\u0E40\u0E2D\u0E01\u0E0B\u0E4C\u0E43\u0E2B\u0E49\u0E1B\u0E23\u0E34\u0E21\u0E32\u0E13\u0E23\u0E31\u0E07\u0E2A\u0E35\u0E21\u0E32\u0E01\u0E17\u0E31\u0E49\u0E07\u0E01\u0E48\u0E2D\u0E19\u0E16\u0E36\u0E07\u0E41\u0E25\u0E30\u0E2B\u0E25\u0E31\u0E07\u0E40\u0E0B\u0E25\u0E25\u0E4C\u0E21\u0E30\u0E40\u0E23\u0E47\u0E07 \u0E01\u0E32\u0E23\u0E1A\u0E33\u0E1A\u0E31\u0E14\u0E19\u0E35\u0E49\u0E15\u0E49\u0E2D\u0E07\u0E43\u0E0A\u0E49\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E40\u0E23\u0E48\u0E07\u0E43\u0E2B\u0E49\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19\u0E21\u0E35\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E2A\u0E39\u0E07"
    }),
    choiceTemplate({
      id: "A3",
      category: "application",
      part: "E",
      provenanceTh: `PART E \xB7 \u0E14\u0E31\u0E14\u0E41\u0E1B\u0E25\u0E07\u0E08\u0E32\u0E01${BOOK} \u0E04\u0E33\u0E16\u0E32\u0E21\u0E17\u0E49\u0E32\u0E22\u0E1A\u0E17\u0E17\u0E35\u0E48 20 \u0E02\u0E49\u0E2D 32`,
      stemTh: "\u0E02\u0E49\u0E2D\u0E43\u0E14\u0E08\u0E31\u0E1A\u0E04\u0E39\u0E48\u0E01\u0E32\u0E23\u0E43\u0E0A\u0E49\u0E1B\u0E23\u0E30\u0E42\u0E22\u0E0A\u0E19\u0E4C\u0E01\u0E31\u0E1A\u0E2B\u0E25\u0E31\u0E01\u0E01\u0E32\u0E23\u0E17\u0E32\u0E07\u0E1F\u0E34\u0E2A\u0E34\u0E01\u0E2A\u0E4C\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E44\u0E14\u0E49\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07",
      options: [
        { id: "a", textTh: "\u0E01\u0E32\u0E23\u0E1C\u0E25\u0E34\u0E15\u0E0A\u0E34\u0E1B \u2013 \u0E43\u0E0A\u0E49\u0E19\u0E34\u0E27\u0E17\u0E23\u0E34\u0E42\u0E19\u0E1D\u0E31\u0E07\u0E25\u0E07\u0E43\u0E19\u0E40\u0E19\u0E37\u0E49\u0E2D\u0E02\u0E2D\u0E07\u0E2A\u0E32\u0E23\u0E01\u0E36\u0E48\u0E07\u0E15\u0E31\u0E27\u0E19\u0E33" },
        { id: "b", textTh: "\u0E01\u0E32\u0E23\u0E40\u0E0A\u0E37\u0E48\u0E2D\u0E21\u0E42\u0E25\u0E2B\u0E30\u0E07\u0E32\u0E19\u0E1B\u0E23\u0E30\u0E13\u0E35\u0E15 \u2013 \u0E43\u0E0A\u0E49\u0E42\u0E1F\u0E15\u0E2D\u0E19\u0E08\u0E32\u0E01\u0E01\u0E32\u0E23\u0E1B\u0E23\u0E30\u0E25\u0E31\u0E22\u0E02\u0E2D\u0E07\u0E42\u0E1E\u0E0B\u0E34\u0E15\u0E23\u0E2D\u0E19" },
        { id: "c", textTh: "\u0E41\u0E2A\u0E07\u0E0B\u0E34\u0E19\u0E42\u0E04\u0E23\u0E15\u0E23\u0E2D\u0E19 \u2013 \u0E44\u0E14\u0E49\u0E08\u0E32\u0E01\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19\u0E17\u0E35\u0E48\u0E2B\u0E22\u0E38\u0E14\u0E19\u0E34\u0E48\u0E07\u0E2D\u0E22\u0E39\u0E48\u0E43\u0E19\u0E2A\u0E19\u0E32\u0E21\u0E41\u0E21\u0E48\u0E40\u0E2B\u0E25\u0E47\u0E01\u0E04\u0E07\u0E15\u0E31\u0E27" },
        { id: "d", textTh: "\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E2A\u0E41\u0E01\u0E19\u0E01\u0E23\u0E30\u0E40\u0E1B\u0E4B\u0E32 \u2013 \u0E43\u0E0A\u0E49\u0E23\u0E31\u0E07\u0E2A\u0E35\u0E40\u0E2D\u0E01\u0E0B\u0E4C\u0E08\u0E32\u0E01\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E17\u0E35\u0E48\u0E0A\u0E19\u0E40\u0E1B\u0E49\u0E32\u0E42\u0E25\u0E2B\u0E30" }
      ],
      correctOptionId: "d",
      explanationTh: "\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E2A\u0E41\u0E01\u0E19\u0E01\u0E23\u0E30\u0E40\u0E1B\u0E4B\u0E32\u0E43\u0E0A\u0E49\u0E23\u0E31\u0E07\u0E2A\u0E35\u0E40\u0E2D\u0E01\u0E0B\u0E4C\u0E17\u0E35\u0E48\u0E40\u0E01\u0E34\u0E14\u0E08\u0E32\u0E01\u0E01\u0E32\u0E23\u0E40\u0E23\u0E48\u0E07\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E43\u0E2B\u0E49\u0E0A\u0E19\u0E40\u0E1B\u0E49\u0E32\u0E42\u0E25\u0E2B\u0E30 \u0E2A\u0E48\u0E27\u0E19\u0E01\u0E32\u0E23\u0E1C\u0E25\u0E34\u0E15\u0E0A\u0E34\u0E1B\u0E40\u0E23\u0E48\u0E07\u0E44\u0E2D\u0E2D\u0E2D\u0E19\u0E1D\u0E31\u0E07\u0E25\u0E07\u0E43\u0E19\u0E2A\u0E32\u0E23\u0E01\u0E36\u0E48\u0E07\u0E15\u0E31\u0E27\u0E19\u0E33 \u0E01\u0E32\u0E23\u0E40\u0E0A\u0E37\u0E48\u0E2D\u0E21\u0E42\u0E25\u0E2B\u0E30\u0E43\u0E0A\u0E49\u0E25\u0E33\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19 \u0E41\u0E25\u0E30\u0E41\u0E2A\u0E07\u0E0B\u0E34\u0E19\u0E42\u0E04\u0E23\u0E15\u0E23\u0E2D\u0E19\u0E44\u0E14\u0E49\u0E08\u0E32\u0E01\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E04\u0E27\u0E32\u0E21\u0E40\u0E23\u0E47\u0E27\u0E2A\u0E39\u0E07\u0E17\u0E35\u0E48\u0E40\u0E25\u0E35\u0E49\u0E22\u0E27\u0E42\u0E04\u0E49\u0E07"
    }),
    numericTemplate({
      id: "A4",
      category: "application",
      part: "B",
      standard: Object.freeze({ particle: "mu" }),
      grid: Object.freeze({ particle: ["pion", "proton", "tau", "s", "c"] }),
      provenanceTh: ({ mode }) => `\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E08\u0E32\u0E01\u0E40\u0E19\u0E37\u0E49\u0E2D\u0E2B\u0E32${BOOK} \u0E2B\u0E19\u0E49\u0E32 189 (\u0E22\u0E38\u0E01\u0E30\u0E27\u0E30\u0E17\u0E33\u0E19\u0E32\u0E22\u0E21\u0E35\u0E0B\u0E2D\u0E19\u0E21\u0E27\u0E25\u0E1B\u0E23\u0E30\u0E21\u0E32\u0E13 200 \u0E40\u0E17\u0E48\u0E32\u0E02\u0E2D\u0E07\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19)${mode === "random" ? " \u0E42\u0E14\u0E22\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E0A\u0E19\u0E34\u0E14\u0E02\u0E2D\u0E07\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04" : ""}`,
      unitLabel: "\u0E40\u0E17\u0E48\u0E32",
      build: ({ particle: particle2 }) => {
        const ratio = massOf(particle2) / massOf("e");
        const mass = massMeVText(particle2);
        return {
          stemTh: `${nameOf(particle2)}\u0E21\u0E35\u0E21\u0E27\u0E25 ${math(`${mass}\\ \\text{MeV}/c^2`)} \u0E04\u0E34\u0E14\u0E40\u0E1B\u0E47\u0E19\u0E01\u0E35\u0E48\u0E40\u0E17\u0E48\u0E32\u0E02\u0E2D\u0E07\u0E21\u0E27\u0E25\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19 \u0E01\u0E33\u0E2B\u0E19\u0E14\u0E21\u0E27\u0E25\u0E02\u0E2D\u0E07\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19 ${math("0.511\\ \\text{MeV}/c^2")} (${THREE_FIGURES})`,
          expected: ratio,
          solution: {
            given: [`m = ${mass}\\ \\text{MeV}/c^2`, "m_{\\text{e}} = 0.511\\ \\text{MeV}/c^2"],
            steps: [
              { labelTh: "\u0E2B\u0E19\u0E48\u0E27\u0E22\u0E40\u0E2B\u0E21\u0E37\u0E2D\u0E19\u0E01\u0E31\u0E19 \u0E08\u0E36\u0E07\u0E2B\u0E32\u0E23\u0E01\u0E31\u0E19\u0E44\u0E14\u0E49\u0E42\u0E14\u0E22\u0E44\u0E21\u0E48\u0E15\u0E49\u0E2D\u0E07\u0E41\u0E1B\u0E25\u0E07\u0E40\u0E1B\u0E47\u0E19\u0E01\u0E34\u0E42\u0E25\u0E01\u0E23\u0E31\u0E21", latex: "\\dfrac{m}{m_{\\text{e}}}" },
              { labelTh: "\u0E41\u0E17\u0E19\u0E04\u0E48\u0E32", latex: `\\dfrac{m}{m_{\\text{e}}} = \\dfrac{${mass}}{0.511} = ${TEN(ratio)}` }
            ],
            answerLatex: `\\dfrac{m}{m_{\\text{e}}} = ${TEN(ratio)}`,
            notes: particle2 === "mu" ? [{ kind: "info", textTh: "\u0E04\u0E48\u0E32\u0E19\u0E35\u0E49\u0E43\u0E01\u0E25\u0E49\u0E01\u0E31\u0E1A\u0E17\u0E35\u0E48\u0E22\u0E38\u0E01\u0E30\u0E27\u0E30\u0E17\u0E33\u0E19\u0E32\u0E22\u0E44\u0E27\u0E49\u0E2A\u0E33\u0E2B\u0E23\u0E31\u0E1A\u0E21\u0E35\u0E0B\u0E2D\u0E19 (\u0E1B\u0E23\u0E30\u0E21\u0E32\u0E13 200 \u0E40\u0E17\u0E48\u0E32) \u0E41\u0E15\u0E48\u0E2A\u0E21\u0E1A\u0E31\u0E15\u0E34\u0E2D\u0E37\u0E48\u0E19\u0E02\u0E2D\u0E07\u0E21\u0E34\u0E27\u0E2D\u0E2D\u0E19\u0E44\u0E21\u0E48\u0E15\u0E23\u0E07\u0E01\u0E31\u0E1A\u0E17\u0E24\u0E29\u0E0E\u0E35" }] : []
          }
        };
      }
    }),
    numericTemplate({
      id: "A5",
      category: "application",
      part: "C",
      standard: Object.freeze({ pair: "electromagnetic-weak" }),
      grid: Object.freeze({ pair: ["strong-weak", "strong-electromagnetic", "weak-gravity", "electromagnetic-gravity"] }),
      provenanceTh: ({ mode }) => `\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E08\u0E32\u0E01\u0E04\u0E27\u0E32\u0E21\u0E41\u0E23\u0E07\u0E02\u0E2D\u0E07\u0E41\u0E23\u0E07\u0E1E\u0E37\u0E49\u0E19\u0E10\u0E32\u0E19\u0E43\u0E19${BOOK} \u0E2B\u0E19\u0E49\u0E32 195\u2013196${mode === "random" ? " \u0E42\u0E14\u0E22\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E04\u0E39\u0E48\u0E02\u0E2D\u0E07\u0E41\u0E23\u0E07" : ""}`,
      unitLabel: "\u0E40\u0E17\u0E48\u0E32",
      build: ({ pair }) => {
        const [strong, weak] = pair.split("-").map((id) => FORCES[id]);
        const exponent = (force) => Math.round(Math.log10(force.relativeStrength));
        const power = (force) => exponent(force) === 0 ? "1" : `10^{${exponent(force)}}`;
        const difference = exponent(strong) - exponent(weak);
        const relative = [strong, weak].filter((force) => force.id !== "strong").map((force) => `${force.nameTh}\u0E21\u0E35\u0E04\u0E27\u0E32\u0E21\u0E41\u0E23\u0E07\u0E1B\u0E23\u0E30\u0E21\u0E32\u0E13 ${math(power(force))} \u0E40\u0E17\u0E48\u0E32\u0E02\u0E2D\u0E07\u0E41\u0E23\u0E07\u0E40\u0E02\u0E49\u0E21`).join(" \u0E41\u0E25\u0E30");
        return {
          stemTh: `${relative} ${strong.nameTh}\u0E21\u0E35\u0E04\u0E27\u0E32\u0E21\u0E41\u0E23\u0E07\u0E1B\u0E23\u0E30\u0E21\u0E32\u0E13\u0E01\u0E35\u0E48\u0E40\u0E17\u0E48\u0E32\u0E02\u0E2D\u0E07${weak.nameTh} (\u0E1E\u0E34\u0E21\u0E1E\u0E4C\u0E01\u0E33\u0E25\u0E31\u0E07\u0E02\u0E2D\u0E07\u0E2A\u0E34\u0E1A\u0E44\u0E14\u0E49 \u0E40\u0E0A\u0E48\u0E19 10^6)`,
          expected: 10 ** difference,
          expectedText: difference < 4 ? `${10 ** difference} \u0E40\u0E17\u0E48\u0E32` : void 0,
          solution: {
            given: [strong, weak].map((force) => `F_{\\text{${FORCE_LETTER[force.id]}}} = ${power(force)}\\,F_{\\text{${FORCE_LETTER.strong}}}`),
            steps: [
              { labelTh: "\u0E40\u0E17\u0E35\u0E22\u0E1A\u0E04\u0E27\u0E32\u0E21\u0E41\u0E23\u0E07\u0E01\u0E31\u0E1A\u0E41\u0E23\u0E07\u0E40\u0E02\u0E49\u0E21\u0E40\u0E2B\u0E21\u0E37\u0E2D\u0E19\u0E01\u0E31\u0E19 \u0E08\u0E36\u0E07\u0E2B\u0E32\u0E23\u0E01\u0E31\u0E19\u0E44\u0E14\u0E49", latex: `\\dfrac{F_{\\text{${FORCE_LETTER[strong.id]}}}}{F_{\\text{${FORCE_LETTER[weak.id]}}}}` },
              { labelTh: "\u0E41\u0E17\u0E19\u0E04\u0E48\u0E32", latex: `\\dfrac{${power(strong)}}{${power(weak)}} = 10^{${difference}}` }
            ],
            answerLatex: `\\dfrac{F_{\\text{${FORCE_LETTER[strong.id]}}}}{F_{\\text{${FORCE_LETTER[weak.id]}}}} \\approx 10^{${difference}}`,
            notes: []
          }
        };
      }
    })
  ]);
  var TEMPLATE_BY_ID = new Map(TEMPLATES.map((template) => [template.id, template]));
  var STUDENT_STRIDES = Object.freeze([1, 2, 3, 5]);
  var PRACTICE_TEMPLATE_IDS = Object.freeze(TEMPLATES.map((template) => template.id));
  var STANDARD_ANSWERS = /* @__PURE__ */ new Map();
  function standardAnswerOf(template) {
    if (!STANDARD_ANSWERS.has(template.id)) {
      STANDARD_ANSWERS.set(template.id, template.build({ ...template.standard }).expected);
    }
    return STANDARD_ANSWERS.get(template.id);
  }
  var toleranceOf = (template) => template.tolerance ?? APP_CONFIG.numericAnswerTolerance;
  function acceptsStandardAnswer(template, params) {
    return isWithinRelativeTolerance(standardAnswerOf(template), template.build(params).expected, toleranceOf(template));
  }
  function generateRandomParams(template, studentNumber, seed) {
    const keys = Object.keys(template.grid);
    const retries = ASSESSMENT_SETTINGS.maxGenerationRetries;
    for (let attempt = 0; attempt <= retries; attempt += 1) {
      const random = createSeededRandom(hashSeed(seed, template.id, attempt));
      const params = {};
      keys.forEach((key, k) => {
        const values = template.grid[key];
        const base = randomIndex(random, values.length);
        params[key] = values[(base + studentNumber * STUDENT_STRIDES[k]) % values.length];
      });
      if (template.check(params) && !acceptsStandardAnswer(template, params)) return params;
    }
    throw new QuestionGenerationError(template.id, retries);
  }
  function formatRangeLimit(value, inwards) {
    const exponent = Math.floor(Math.log10(value));
    const figures = exponent >= 3 && exponent < 4 ? 4 : 3;
    let shown = Number(value.toPrecision(figures));
    if (inwards * (shown - value) < -1e-9 * value) shown += inwards * 10 ** (exponent - figures + 1);
    return formatSignificant(shown, figures);
  }
  function acceptedRangeText(expected, tolerance, unitLabel) {
    if (tolerance === 0) return String(expected);
    const low = formatRangeLimit(expected * (1 - tolerance), 1);
    const high = formatRangeLimit(expected * (1 + tolerance), -1);
    return `${low} \u2013 ${high} ${unitLabel}`;
  }
  function buildQuestion(templateId, { mode, studentNumber, seed } = {}) {
    const template = TEMPLATE_BY_ID.get(templateId);
    if (!template) throw new RangeError(`Unknown question template: "${templateId}"`);
    if (mode !== "standard" && mode !== "random") {
      throw new RangeError(`mode must be "standard" or "random" (received: ${String(mode)})`);
    }
    if (mode === "random") {
      const { min, max } = ASSESSMENT_SETTINGS.studentNumberRange;
      if (!Number.isInteger(studentNumber) || studentNumber < min || studentNumber > max) {
        throw new RangeError(`studentNumber must be an integer from ${min} to ${max} (received: ${String(studentNumber)})`);
      }
      if (!Number.isInteger(seed)) throw new TypeError(`seed must be an integer (received: ${String(seed)})`);
    }
    const base = {
      id: template.id,
      category: template.category,
      kind: template.kind,
      type: template.type,
      part: template.part,
      mode
    };
    if (template.type === "choice") {
      const options = mode === "random" ? seededShuffle(template.options, createSeededRandom(hashSeed(seed, template.id, "options"))) : [...template.options];
      return Object.freeze({
        ...base,
        provenanceTh: template.provenanceTh,
        stemTh: template.stemTh,
        options: Object.freeze(options.map((option) => Object.freeze({ ...option }))),
        correctOptionId: template.correctOptionId,
        explanationTh: template.explanationTh,
        params: Object.freeze({})
      });
    }
    const params = mode === "standard" ? { ...template.standard } : generateRandomParams(template, studentNumber, seed);
    const built = template.build(params);
    const tolerance = toleranceOf(template);
    const decimals = built.decimals;
    return Object.freeze({
      ...base,
      provenanceTh: template.provenanceTh({ mode }),
      stemTh: built.stemTh,
      unitLabel: template.unitLabel,
      expected: built.expected,
      tolerance,
      expectedText: built.expectedText ?? `${formatSignificant(built.expected, decimals)} ${template.unitLabel}`,
      acceptedRangeText: acceptedRangeText(built.expected, tolerance, template.unitLabel),
      solution: Object.freeze(built.solution),
      params: Object.freeze({ ...params })
    });
  }
  function buildPracticePaper(context) {
    return PRACTICE_TEMPLATE_IDS.map((id) => buildQuestion(id, context));
  }
  function buildExamPaper({ studentNumber, seed }) {
    const concept = TEMPLATES.filter((template) => template.kind === "concept").map((template) => template.id);
    const calculation = TEMPLATES.filter((template) => template.kind === "calculation").map((template) => template.id);
    const pick = (pool, label, count) => seededShuffle(pool, createSeededRandom(hashSeed(seed, "exam", label))).slice(0, count);
    const ids = [
      ...pick(concept, "concept", ASSESSMENT_SETTINGS.examConceptQuestions),
      ...pick(calculation, "calculation", ASSESSMENT_SETTINGS.examCalculationQuestions)
    ];
    return ids.map((id) => buildQuestion(id, { mode: "random", studentNumber, seed }));
  }

  // src/application/assessment-rules.js
  var THAI_DIGIT_ZERO2 = 3664;
  function formatAttemptCode(seed) {
    return seed.toString(16).toUpperCase().padStart(8, "0");
  }
  function toAsciiDigits(text) {
    let out = "";
    for (const ch of text) {
      const code = ch.codePointAt(0);
      out += code >= THAI_DIGIT_ZERO2 && code <= THAI_DIGIT_ZERO2 + 9 ? String(code - THAI_DIGIT_ZERO2) : ch;
    }
    return out;
  }
  function validateStudentNumber(raw) {
    const { min, max } = ASSESSMENT_SETTINGS.studentNumberRange;
    const rangeMessage = `\u0E40\u0E25\u0E02\u0E17\u0E35\u0E48\u0E15\u0E49\u0E2D\u0E07\u0E40\u0E1B\u0E47\u0E19\u0E08\u0E33\u0E19\u0E27\u0E19\u0E40\u0E15\u0E47\u0E21\u0E15\u0E31\u0E49\u0E07\u0E41\u0E15\u0E48 ${min} \u0E16\u0E36\u0E07 ${max}`;
    let value;
    if (typeof raw === "number") {
      value = raw;
    } else if (typeof raw === "string") {
      const text = toAsciiDigits(raw.trim());
      if (text === "") return { ok: false, messageTh: `\u0E01\u0E23\u0E38\u0E13\u0E32\u0E23\u0E30\u0E1A\u0E38\u0E40\u0E25\u0E02\u0E17\u0E35\u0E48 (${min}\u2013${max})` };
      if (!/^\d{1,3}$/.test(text)) return { ok: false, messageTh: rangeMessage };
      value = Number(text);
    } else {
      return { ok: false, messageTh: `\u0E01\u0E23\u0E38\u0E13\u0E32\u0E23\u0E30\u0E1A\u0E38\u0E40\u0E25\u0E02\u0E17\u0E35\u0E48 (${min}\u2013${max})` };
    }
    if (!Number.isInteger(value) || value < min || value > max) {
      return { ok: false, messageTh: rangeMessage };
    }
    return { ok: true, value };
  }
  function validateFullName(raw) {
    const { min, max } = ASSESSMENT_SETTINGS.fullNameLength;
    if (typeof raw !== "string" || raw.trim() === "") {
      return { ok: false, messageTh: "\u0E01\u0E23\u0E38\u0E13\u0E32\u0E23\u0E30\u0E1A\u0E38\u0E0A\u0E37\u0E48\u0E2D-\u0E19\u0E32\u0E21\u0E2A\u0E01\u0E38\u0E25" };
    }
    const value = raw.trim().replace(/\s+/gu, " ");
    if (value.length < min || value.length > max) {
      return { ok: false, messageTh: `\u0E0A\u0E37\u0E48\u0E2D-\u0E19\u0E32\u0E21\u0E2A\u0E01\u0E38\u0E25\u0E15\u0E49\u0E2D\u0E07\u0E22\u0E32\u0E27 ${min}\u2013${max} \u0E15\u0E31\u0E27\u0E2D\u0E31\u0E01\u0E29\u0E23` };
    }
    if (!/^[\p{L}\p{M} .'-]+$/u.test(value)) {
      return { ok: false, messageTh: "\u0E0A\u0E37\u0E48\u0E2D-\u0E19\u0E32\u0E21\u0E2A\u0E01\u0E38\u0E25\u0E43\u0E0A\u0E49\u0E44\u0E14\u0E49\u0E40\u0E09\u0E1E\u0E32\u0E30\u0E15\u0E31\u0E27\u0E2D\u0E31\u0E01\u0E29\u0E23 \u0E0A\u0E48\u0E2D\u0E07\u0E27\u0E48\u0E32\u0E07 \u0E08\u0E38\u0E14 \u0E02\u0E35\u0E14\u0E01\u0E25\u0E32\u0E07 \u0E41\u0E25\u0E30\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E2B\u0E21\u0E32\u0E22\u0E2D\u0E31\u0E0D\u0E1B\u0E23\u0E30\u0E01\u0E32\u0E28\u0E40\u0E14\u0E35\u0E48\u0E22\u0E27" };
    }
    return { ok: true, value };
  }
  function validateClassroom(raw) {
    const { min, max } = ASSESSMENT_SETTINGS.classroomLength;
    if (typeof raw !== "string" || raw.trim() === "") {
      return { ok: false, messageTh: "\u0E01\u0E23\u0E38\u0E13\u0E32\u0E23\u0E30\u0E1A\u0E38\u0E0A\u0E31\u0E49\u0E19/\u0E2B\u0E49\u0E2D\u0E07 \u0E40\u0E0A\u0E48\u0E19 \u0E21.6/1" };
    }
    const value = raw.trim().replace(/\s+/gu, " ");
    if (value.length < min || value.length > max) {
      return { ok: false, messageTh: `\u0E0A\u0E31\u0E49\u0E19/\u0E2B\u0E49\u0E2D\u0E07\u0E15\u0E49\u0E2D\u0E07\u0E22\u0E32\u0E27 ${min}\u2013${max} \u0E15\u0E31\u0E27\u0E2D\u0E31\u0E01\u0E29\u0E23` };
    }
    if (!/^[\p{L}\p{M}\p{N} ./-]+$/u.test(value)) {
      return { ok: false, messageTh: "\u0E0A\u0E31\u0E49\u0E19/\u0E2B\u0E49\u0E2D\u0E07\u0E43\u0E0A\u0E49\u0E44\u0E14\u0E49\u0E40\u0E09\u0E1E\u0E32\u0E30\u0E15\u0E31\u0E27\u0E2D\u0E31\u0E01\u0E29\u0E23 \u0E15\u0E31\u0E27\u0E40\u0E25\u0E02 \u0E0A\u0E48\u0E2D\u0E07\u0E27\u0E48\u0E32\u0E07 \u0E08\u0E38\u0E14 \u0E02\u0E35\u0E14\u0E40\u0E09\u0E35\u0E22\u0E07 \u0E41\u0E25\u0E30\u0E02\u0E35\u0E14\u0E01\u0E25\u0E32\u0E07" };
    }
    return { ok: true, value };
  }
  function validateLearner(input = {}) {
    const name = validateFullName(input.fullName);
    const classroom = validateClassroom(input.classroom);
    const number = validateStudentNumber(input.studentNumber);
    if (name.ok && classroom.ok && number.ok) {
      return { ok: true, value: { fullName: name.value, classroom: classroom.value, studentNumber: number.value } };
    }
    const errors = {};
    if (!name.ok) errors.fullName = name.messageTh;
    if (!classroom.ok) errors.classroom = classroom.messageTh;
    if (!number.ok) errors.studentNumber = number.messageTh;
    return { ok: false, errors };
  }
  var NUMERIC_FORMAT_HELP = "\u0E1B\u0E49\u0E2D\u0E19\u0E40\u0E1B\u0E47\u0E19\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02 \u0E40\u0E0A\u0E48\u0E19 12.5 \u0E2B\u0E23\u0E37\u0E2D 2.5e-6 \u0E2B\u0E23\u0E37\u0E2D 2.5\xD710^-6 (\u0E43\u0E0A\u0E49\u0E08\u0E38\u0E14\u0E40\u0E1B\u0E47\u0E19\u0E08\u0E38\u0E14\u0E17\u0E28\u0E19\u0E34\u0E22\u0E21 \u0E44\u0E21\u0E48\u0E43\u0E2A\u0E48\u0E08\u0E38\u0E25\u0E20\u0E32\u0E04\u0E41\u0E25\u0E30\u0E2B\u0E19\u0E48\u0E27\u0E22)";
  function gradeAnswer(question, rawAnswer) {
    if (typeof rawAnswer !== "string" || rawAnswer.trim() === "") {
      return { status: "blank", isCorrect: false, messageTh: "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E15\u0E2D\u0E1A" };
    }
    if (rawAnswer.length > ASSESSMENT_SETTINGS.maxAnswerLength) {
      return { status: "invalid", isCorrect: false, messageTh: "\u0E04\u0E33\u0E15\u0E2D\u0E1A\u0E22\u0E32\u0E27\u0E40\u0E01\u0E34\u0E19\u0E44\u0E1B" };
    }
    if (question.type === "choice") {
      const known = question.options.some((option) => option.id === rawAnswer);
      if (!known) return { status: "invalid", isCorrect: false, messageTh: "\u0E15\u0E31\u0E27\u0E40\u0E25\u0E37\u0E2D\u0E01\u0E17\u0E35\u0E48\u0E40\u0E25\u0E37\u0E2D\u0E01\u0E44\u0E21\u0E48\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07" };
      const isCorrect2 = rawAnswer === question.correctOptionId;
      return { status: isCorrect2 ? "correct" : "incorrect", isCorrect: isCorrect2 };
    }
    const parsed = parseNumericAnswer(rawAnswer);
    if (!parsed.ok) {
      return {
        status: "invalid",
        isCorrect: false,
        messageTh: parsed.reason === "range" ? "\u0E04\u0E48\u0E32\u0E19\u0E35\u0E49\u0E43\u0E2B\u0E0D\u0E48\u0E2B\u0E23\u0E37\u0E2D\u0E40\u0E25\u0E47\u0E01\u0E40\u0E01\u0E34\u0E19\u0E44\u0E1B \u0E2B\u0E23\u0E37\u0E2D\u0E2B\u0E32\u0E23\u0E14\u0E49\u0E27\u0E22\u0E28\u0E39\u0E19\u0E22\u0E4C" : NUMERIC_FORMAT_HELP
      };
    }
    const isCorrect = isWithinRelativeTolerance(parsed.value, question.expected, question.tolerance);
    return { status: isCorrect ? "correct" : "incorrect", isCorrect, value: parsed.value };
  }
  function scorePaper(questions, answers) {
    const perQuestion = APP_CONFIG.exam.scorePerQuestion;
    const items = questions.map((question) => {
      const graded = gradeAnswer(question, answers[question.id]);
      return {
        questionId: question.id,
        status: graded.status,
        isCorrect: graded.isCorrect,
        score: graded.isCorrect ? perQuestion : 0,
        maxScore: perQuestion
      };
    });
    const score = items.reduce((sum, item) => sum + item.score, 0);
    const maxScore = items.length * perQuestion;
    return {
      items,
      score,
      maxScore,
      correctCount: items.filter((item) => item.isCorrect).length,
      percent: maxScore === 0 ? 0 : score / maxScore * 100,
      passed: score >= APP_CONFIG.exam.passingScore
    };
  }

  // src/application/practice-session.js
  var PracticeSession = class {
    /**
     * @param {{ mode?: 'standard'|'random', studentNumber?: unknown, seed?: number }} [options]
     *   Random mode needs a valid student number (1–40) and an integer seed.
     * @throws {RangeError|TypeError} For an unknown mode, a bad student number or a missing seed.
     * @throws {import('./assessment-bank.js').QuestionGenerationError} When a question cannot be generated safely.
     */
    constructor({ mode = "standard", studentNumber, seed } = {}) {
      if (mode !== "standard" && mode !== "random") {
        throw new RangeError(`mode must be "standard" or "random" (received: ${String(mode)})`);
      }
      this.mode = mode;
      this.studentNumber = null;
      this.seed = null;
      if (mode === "random") {
        const checked = validateStudentNumber(studentNumber);
        if (!checked.ok) throw new RangeError(checked.messageTh);
        if (!Number.isInteger(seed)) throw new TypeError("seed must be an integer in random mode");
        this.studentNumber = checked.value;
        this.seed = seed;
      }
      this.questions = Object.freeze(
        buildPracticePaper(mode === "random" ? { mode, studentNumber: this.studentNumber, seed } : { mode })
      );
      this.results = /* @__PURE__ */ new Map();
    }
    /**
     * @param {string} questionId
     * @returns {Readonly<object>}
     * @throws {RangeError} For an unknown id.
     */
    getQuestion(questionId) {
      const question = this.questions.find((item) => item.id === questionId);
      if (!question) throw new RangeError(`Unknown question: "${questionId}"`);
      return question;
    }
    /**
     * Check an answer. A blank or unreadable answer is returned as such and is NOT recorded, so a typo
     * never counts as a wrong attempt.
     * @param {string} questionId
     * @param {string} rawAnswer
     * @returns {ReturnType<typeof gradeAnswer>}
     */
    check(questionId, rawAnswer) {
      const question = this.getQuestion(questionId);
      const graded = gradeAnswer(question, rawAnswer);
      if (graded.status === "correct" || graded.status === "incorrect") {
        this.results.set(questionId, { status: graded.status, answer: rawAnswer });
      }
      return graded;
    }
    /** Forget the result of one question so it can be answered again (the numbers stay the same). */
    retry(questionId) {
      this.getQuestion(questionId);
      this.results.delete(questionId);
    }
    /**
     * @param {string} questionId
     * @returns {{ status: QuestionStatus, answer: string }}
     */
    getState(questionId) {
      this.getQuestion(questionId);
      const result = this.results.get(questionId);
      return result ? { status: result.status, answer: result.answer } : { status: "unanswered", answer: "" };
    }
    /**
     * @returns {{ total: number, answered: number, correct: number,
     *             categories: { id: string, shortTh: string, titleTh: string, total: number, answered: number, correct: number }[] }}
     */
    getProgress() {
      const categories = QUESTION_CATEGORIES.map((category) => {
        const members = this.questions.filter((question) => question.category === category.id);
        const answered = members.filter((question) => this.results.has(question.id)).length;
        const correct = members.filter((question) => this.results.get(question.id)?.status === "correct").length;
        return { ...category, total: members.length, answered, correct };
      });
      return {
        total: this.questions.length,
        answered: categories.reduce((sum, item) => sum + item.answered, 0),
        correct: categories.reduce((sum, item) => sum + item.correct, 0),
        categories
      };
    }
  };

  // src/adapters/ui/assessment-view.js
  var OPTION_LETTERS = Object.freeze(["\u0E01", "\u0E02", "\u0E04", "\u0E07", "\u0E08"]);
  var NOTE_STYLES2 = Object.freeze({
    info: { box: "bg-sky-50 border-sky-200 text-sky-900", icon: "fa-solid fa-circle-info text-sky-600" },
    warning: { box: "bg-amber-50 border-amber-300 text-amber-900", icon: "fa-solid fa-triangle-exclamation text-amber-600" }
  });
  function el2(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== void 0) node.textContent = text;
    return node;
  }
  function icon(classes) {
    const node = el2("i", classes);
    node.setAttribute("aria-hidden", "true");
    return node;
  }
  function createAttemptSeed() {
    const cryptoApi = globalThis.crypto;
    if (cryptoApi && typeof cryptoApi.getRandomValues === "function") {
      return cryptoApi.getRandomValues(new Uint32Array(1))[0];
    }
    return Math.floor(Math.random() * 4294967296) >>> 0;
  }
  function renderMath(container) {
    KaTeXAdapter.renderAllMath(container);
  }
  function categoryLabel(question) {
    const category = QUESTION_CATEGORIES.find((item) => item.id === question.category);
    return category ? category.shortTh : question.category;
  }
  function createQuestionForm(question, { idPrefix, number, value = "", disabled = false, onChange, onEnter }) {
    const root = el2("div", "space-y-3");
    const heading = el2("h4", "text-base md:text-lg font-bold text-slate-900 focus:outline-none", `\u0E02\u0E49\u0E2D ${number}`);
    heading.id = `${idPrefix}-heading`;
    heading.tabIndex = -1;
    const chips = el2("div", "flex flex-wrap items-center gap-1.5");
    chips.append(
      el2("span", "text-[11px] font-bold bg-indigo-100 text-indigo-900 border border-indigo-300 rounded-full px-2 py-0.5", categoryLabel(question)),
      el2("span", "text-[11px] font-bold bg-cyan-100 text-cyan-900 border border-cyan-300 rounded-full px-2 py-0.5", PART_LABELS[question.part]),
      el2(
        "span",
        "text-[11px] font-bold bg-slate-100 text-slate-800 border border-slate-300 rounded-full px-2 py-0.5",
        question.type === "choice" ? "\u0E40\u0E25\u0E37\u0E2D\u0E01\u0E04\u0E33\u0E15\u0E2D\u0E1A" : "\u0E04\u0E33\u0E19\u0E27\u0E13"
      )
    );
    const headRow = el2("div", "flex flex-wrap items-center justify-between gap-2");
    headRow.append(heading, chips);
    const provenance2 = el2("p", "text-[11px] text-slate-600 leading-relaxed", `\u0E17\u0E35\u0E48\u0E21\u0E32: ${question.provenanceTh}`);
    const stem = el2("p", "text-sm md:text-base text-slate-900 leading-relaxed", question.stemTh);
    stem.id = `${idPrefix}-stem`;
    root.append(headRow, provenance2, stem);
    const error = el2("p", "hidden text-xs font-bold text-red-700 flex items-start gap-1");
    error.id = `${idPrefix}-error`;
    error.setAttribute("role", "alert");
    let getValue;
    let setValue;
    let setDisabled;
    let focus;
    if (question.type === "choice") {
      const fieldset = el2("fieldset", "space-y-2");
      fieldset.setAttribute("aria-describedby", stem.id);
      fieldset.append(el2("legend", "sr-only", `\u0E02\u0E49\u0E2D ${number} \u0E40\u0E25\u0E37\u0E2D\u0E01\u0E04\u0E33\u0E15\u0E2D\u0E1A\u0E40\u0E1E\u0E35\u0E22\u0E07\u0E02\u0E49\u0E2D\u0E40\u0E14\u0E35\u0E22\u0E27`));
      const radios = [];
      question.options.forEach((option, index) => {
        const label = el2(
          "label",
          "flex items-start gap-3 rounded-xl border border-slate-300 bg-white px-3 py-2.5 min-h-[44px] cursor-pointer hover:bg-slate-50 has-[:checked]:border-blue-600 has-[:checked]:bg-blue-50 has-[:disabled]:cursor-default"
        );
        const radio = el2("input", "mt-1 h-5 w-5 shrink-0 accent-blue-600");
        radio.type = "radio";
        radio.name = `${idPrefix}-choice`;
        radio.value = option.id;
        radio.id = `${idPrefix}-option-${option.id}`;
        radio.addEventListener("change", () => {
          error.classList.add("hidden");
          if (onChange) onChange(option.id);
        });
        radios.push(radio);
        label.append(
          radio,
          el2("span", "font-bold text-slate-700 shrink-0", `${OPTION_LETTERS[index]}.`),
          el2("span", "text-sm md:text-base text-slate-900 leading-relaxed min-w-0", option.textTh)
        );
        fieldset.append(label);
      });
      root.append(fieldset);
      getValue = () => radios.find((radio) => radio.checked)?.value ?? "";
      setValue = (next) => radios.forEach((radio) => {
        radio.checked = radio.value === next;
      });
      setDisabled = (state) => radios.forEach((radio) => {
        radio.disabled = state;
      });
      focus = () => (radios.find((radio) => radio.checked) ?? radios[0]).focus();
    } else {
      const field = el2("div", "space-y-1.5");
      const label = el2("label", "text-sm font-bold text-slate-800", "\u0E04\u0E33\u0E15\u0E2D\u0E1A\u0E02\u0E2D\u0E07\u0E04\u0E38\u0E13");
      label.htmlFor = `${idPrefix}-answer`;
      const row = el2("div", "flex items-center gap-2 flex-wrap");
      const input = el2(
        "input",
        "w-full max-w-xs rounded-lg border-2 border-slate-300 bg-white px-3 py-2 min-h-[44px] font-mono text-base text-slate-900 focus:border-blue-600 disabled:bg-slate-100"
      );
      input.type = "text";
      input.id = `${idPrefix}-answer`;
      input.inputMode = question.tolerance === 0 ? "numeric" : "text";
      input.autocomplete = "off";
      input.spellcheck = false;
      input.setAttribute("autocapitalize", "off");
      input.maxLength = ASSESSMENT_SETTINGS.maxAnswerLength;
      input.setAttribute("aria-describedby", `${idPrefix}-hint ${error.id}`);
      input.addEventListener("input", () => {
        error.classList.add("hidden");
        if (onChange) onChange(input.value);
      });
      input.addEventListener("keydown", (event) => {
        if (event.key === "Enter" && onEnter) {
          event.preventDefault();
          onEnter();
        }
      });
      const unit = el2("span", "font-mono font-bold text-slate-800", question.unitLabel);
      unit.id = `${idPrefix}-unit`;
      row.append(input, unit);
      const hint = el2(
        "p",
        "text-xs text-slate-600 leading-relaxed",
        numericHint(question)
      );
      hint.id = `${idPrefix}-hint`;
      field.append(label, row, hint);
      root.append(field);
      getValue = () => input.value;
      setValue = (next) => {
        input.value = next;
      };
      setDisabled = (state) => {
        input.disabled = state;
      };
      focus = () => input.focus();
    }
    root.append(error);
    setValue(value);
    setDisabled(disabled);
    const showError = (message) => {
      error.replaceChildren(icon("fa-solid fa-circle-exclamation mt-0.5"), el2("span", "", message));
      error.classList.remove("hidden");
    };
    const clearError = () => error.classList.add("hidden");
    return { root, heading, getValue, setValue, setDisabled, showError, clearError, focus };
  }
  function toleranceLabel({ tolerance }) {
    return tolerance === 0 ? "\u0E15\u0E49\u0E2D\u0E07\u0E15\u0E23\u0E07\u0E17\u0E38\u0E01\u0E2B\u0E25\u0E31\u0E01" : `\xB1${Math.round(tolerance * 100)}%`;
  }
  function numericHint(question) {
    if (question.tolerance === 0) return "\u0E15\u0E2D\u0E1A\u0E40\u0E1B\u0E47\u0E19\u0E08\u0E33\u0E19\u0E27\u0E19\u0E40\u0E15\u0E47\u0E21 (\u0E04\u0E33\u0E15\u0E2D\u0E1A\u0E15\u0E49\u0E2D\u0E07\u0E15\u0E23\u0E07\u0E17\u0E38\u0E01\u0E2B\u0E25\u0E31\u0E01)";
    const unit = question.unitLabel.startsWith("(") ? "" : `\u0E43\u0E19\u0E2B\u0E19\u0E48\u0E27\u0E22 ${question.unitLabel} `;
    return `\u0E15\u0E2D\u0E1A\u0E40\u0E1B\u0E47\u0E19\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02${unit === "" ? " " : unit}\u0E43\u0E0A\u0E49\u0E08\u0E38\u0E14\u0E40\u0E1B\u0E47\u0E19\u0E08\u0E38\u0E14\u0E17\u0E28\u0E19\u0E34\u0E22\u0E21 \u0E44\u0E21\u0E48\u0E43\u0E2A\u0E48\u0E08\u0E38\u0E25\u0E20\u0E32\u0E04 \u0E40\u0E0A\u0E48\u0E19 12.5 \u0E2B\u0E23\u0E37\u0E2D 2.5e-6 \u0E2B\u0E23\u0E37\u0E2D 2.5\xD710^-6 (\u0E22\u0E2D\u0E21\u0E23\u0E31\u0E1A\u0E04\u0E27\u0E32\u0E21\u0E04\u0E25\u0E32\u0E14\u0E40\u0E04\u0E25\u0E37\u0E48\u0E2D\u0E19\u0E44\u0E21\u0E48\u0E40\u0E01\u0E34\u0E19 ${toleranceLabel(question)} \u0E08\u0E32\u0E01\u0E04\u0E48\u0E32\u0E17\u0E35\u0E48\u0E04\u0E33\u0E19\u0E27\u0E13\u0E44\u0E14\u0E49)`;
  }
  function noteBox(note) {
    const style = NOTE_STYLES2[note.kind] ?? NOTE_STYLES2.info;
    const box = el2("div", `flex items-start gap-2 rounded-xl border px-3 py-2 text-xs leading-relaxed ${style.box}`);
    box.append(icon(`${style.icon} mt-0.5`), el2("span", "", note.textTh));
    return box;
  }
  function createSolution(question) {
    const box = el2("div", "space-y-3");
    if (question.type === "choice") {
      const position = question.options.findIndex((option) => option.id === question.correctOptionId);
      const correct = question.options[position];
      const answer2 = el2("div", "rounded-xl bg-emerald-50 border border-emerald-300 px-4 py-2");
      answer2.append(
        el2("div", "text-xs font-bold text-emerald-800", "\u0E04\u0E33\u0E15\u0E2D\u0E1A\u0E17\u0E35\u0E48\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07"),
        el2("div", "text-sm text-emerald-950", `${OPTION_LETTERS[position]}. ${correct.textTh}`)
      );
      const why = el2("div", "rounded-xl bg-slate-50 border border-slate-200 px-4 py-2");
      why.append(el2("div", "text-xs font-bold text-slate-600", "\u0E40\u0E2B\u0E15\u0E38\u0E1C\u0E25"), el2("p", "text-sm text-slate-900 leading-relaxed", question.explanationTh));
      box.append(answer2, why);
      return box;
    }
    const { solution } = question;
    const given = el2("ul", "flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-800");
    solution.given.forEach((latex) => given.append(el2("li", "", `\\(${latex}\\)`)));
    const givenBlock = el2("div", "space-y-1");
    givenBlock.append(el2("div", "text-xs font-bold text-slate-500 uppercase tracking-wide", "\u0E01\u0E33\u0E2B\u0E19\u0E14\u0E43\u0E2B\u0E49"), given);
    const steps = el2("ol", "space-y-2");
    solution.steps.forEach((step, index) => {
      const item = el2("li", "rounded-xl bg-slate-50 border border-slate-200 px-3 py-2");
      item.append(
        el2("div", "text-xs font-bold text-slate-600", `${index + 1}. ${step.labelTh}`),
        el2("div", "text-sm text-slate-900 overflow-x-auto", `\\[${step.latex}\\]`)
      );
      steps.append(item);
    });
    const answer = el2("div", "rounded-xl bg-emerald-50 border border-emerald-300 px-4 py-2");
    answer.append(
      el2("div", "text-xs font-bold text-emerald-800", "\u0E04\u0E33\u0E15\u0E2D\u0E1A"),
      el2("div", "text-sm text-emerald-950 overflow-x-auto", `\\[${solution.answerLatex}\\]`),
      el2("div", "text-xs text-emerald-900", `\u0E04\u0E48\u0E32\u0E17\u0E35\u0E48\u0E22\u0E2D\u0E21\u0E23\u0E31\u0E1A (${toleranceLabel(question)}): ${question.acceptedRangeText}`)
    );
    box.append(givenBlock, steps, answer, ...solution.notes.map(noteBox));
    return box;
  }
  function correctAnswerText(question) {
    if (question.type === "choice") {
      const position = question.options.findIndex((option) => option.id === question.correctOptionId);
      return `${OPTION_LETTERS[position]}.`;
    }
    return question.expectedText;
  }

  // src/adapters/ui/practice-ui.js
  var CHIP_BASE = "relative min-w-[44px] min-h-[44px] px-2 rounded-lg border-2 text-sm font-bold flex items-center justify-center gap-1 cursor-pointer transition";
  var CHIP_STATE = Object.freeze({
    unanswered: "bg-white border-slate-300 text-slate-800 hover:bg-slate-50",
    correct: "bg-emerald-100 border-emerald-600 text-emerald-950",
    incorrect: "bg-rose-100 border-rose-600 text-rose-950"
  });
  var CHIP_CURRENT = "ring-2 ring-offset-2 ring-blue-600";
  var STATUS_TEXT = Object.freeze({ unanswered: "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E15\u0E2D\u0E1A", correct: "\u0E15\u0E2D\u0E1A\u0E16\u0E39\u0E01", incorrect: "\u0E15\u0E2D\u0E1A\u0E44\u0E21\u0E48\u0E16\u0E39\u0E01" });
  var BUTTON_PRIMARY = "min-h-[44px] px-5 py-2 rounded-lg text-sm font-bold bg-blue-600 text-white hover:bg-blue-700 border border-blue-700 cursor-pointer flex items-center justify-center gap-1.5";
  var BUTTON_SECONDARY = "min-h-[44px] px-5 py-2 rounded-lg text-sm font-bold bg-white text-slate-700 border border-slate-300 hover:bg-slate-100 cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed";
  var PracticeUIAdapter = class {
    /**
     * Wire PRA01 if its markup is present.
     * @param {Document} [root=document]
     * @returns {{ getSession: () => PracticeSession | null } | null} null when `#practice-setup` is absent.
     */
    static init(root = document) {
      const host = root.getElementById("sec-practice");
      const setup = host?.querySelector("#practice-setup");
      if (!host || !setup) return null;
      const q = (selector) => {
        const node = host.querySelector(selector);
        if (!node) throw new Error(`PracticeUIAdapter: missing ${selector}`);
        return node;
      };
      const workspace = q("#practice-workspace");
      const modeRadios = [...host.querySelectorAll('input[name="practice-mode"]')];
      const numberField = q("#practice-number-field");
      const numberInput = q("#practice-number");
      const numberError = q("#practice-number-error");
      const startButton = q("#practice-start");
      const scoreText = q("#practice-score");
      const modeLabel = q("#practice-mode-label");
      const newSetButton = q("#practice-new-set");
      const changeButton = q("#practice-change");
      const navigator = q("#practice-navigator");
      const panel = q("#practice-question");
      const liveStatus = q("#practice-status");
      let session = null;
      let index = 0;
      let form = null;
      const selectedMode = () => modeRadios.find((radio) => radio.checked)?.value ?? "standard";
      const syncModeFields = () => {
        numberField.classList.toggle("hidden", selectedMode() !== "random");
        numberError.classList.add("hidden");
      };
      modeRadios.forEach((radio) => radio.addEventListener("change", syncModeFields));
      numberInput.addEventListener("input", () => numberError.classList.add("hidden"));
      numberInput.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          start2();
        }
      });
      syncModeFields();
      function announce(message) {
        liveStatus.textContent = message;
      }
      function updateSummary() {
        const progress = session.getProgress();
        scoreText.textContent = `\u0E15\u0E2D\u0E1A\u0E16\u0E39\u0E01 ${progress.correct} \u0E08\u0E32\u0E01 ${progress.total} \u0E02\u0E49\u0E2D (\u0E15\u0E2D\u0E1A\u0E41\u0E25\u0E49\u0E27 ${progress.answered} \u0E02\u0E49\u0E2D)`;
        const base = session.mode === "random" ? `\u0E42\u0E2B\u0E21\u0E14\u0E2A\u0E38\u0E48\u0E21\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02 \xB7 \u0E40\u0E25\u0E02\u0E17\u0E35\u0E48 ${session.studentNumber} \xB7 \u0E23\u0E2B\u0E31\u0E2A\u0E0A\u0E38\u0E14 ${formatAttemptCode(session.seed)}` : "\u0E42\u0E2B\u0E21\u0E14\u0E21\u0E32\u0E15\u0E23\u0E10\u0E32\u0E19 \xB7 \u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E15\u0E32\u0E21\u0E15\u0E33\u0E23\u0E32\u0E41\u0E25\u0E30\u0E15\u0E31\u0E27\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E43\u0E19\u0E1A\u0E17\u0E40\u0E23\u0E35\u0E22\u0E19";
        modeLabel.textContent = base;
        newSetButton.classList.toggle("hidden", session.mode !== "random");
      }
      function renderNavigator() {
        const progress = session.getProgress();
        const groups = QUESTION_CATEGORIES.map((category) => {
          const info = progress.categories.find((item) => item.id === category.id);
          const group = el2("div", "space-y-1.5");
          group.setAttribute("role", "group");
          group.setAttribute("aria-label", category.titleTh);
          group.append(
            el2("div", "text-xs font-bold text-slate-700", `${category.titleTh} (\u0E15\u0E2D\u0E1A\u0E16\u0E39\u0E01 ${info.correct}/${info.total})`)
          );
          const chips = el2("div", "flex flex-wrap gap-2");
          session.questions.forEach((question, position) => {
            if (question.category !== category.id) return;
            const state = session.getState(question.id).status;
            const chip = el2("button", `${CHIP_BASE} ${CHIP_STATE[state]} ${position === index ? CHIP_CURRENT : ""}`);
            chip.type = "button";
            chip.dataset.questionId = question.id;
            chip.dataset.state = state;
            chip.setAttribute("aria-label", `\u0E02\u0E49\u0E2D ${position + 1} ${STATUS_TEXT[state]}`);
            if (position === index) chip.setAttribute("aria-current", "step");
            chip.append(el2("span", "", String(position + 1)));
            if (state !== "unanswered") {
              chip.append(icon(state === "correct" ? "fa-solid fa-check text-xs" : "fa-solid fa-xmark text-xs"));
            }
            chip.addEventListener("click", () => goTo(position));
            chips.append(chip);
          });
          group.append(chips);
          return group;
        });
        navigator.replaceChildren(...groups);
      }
      function feedbackNode(question, graded, answer) {
        const correct = graded.status === "correct";
        const box = el2(
          "div",
          `space-y-3 rounded-2xl border-2 p-4 ${correct ? "border-emerald-500 bg-emerald-50" : "border-rose-400 bg-rose-50"}`
        );
        box.dataset.feedback = graded.status;
        if (question.type === "numeric") box.dataset.expected = String(question.expected);
        box.tabIndex = -1;
        box.setAttribute("role", "group");
        box.setAttribute("aria-label", `\u0E1C\u0E25\u0E01\u0E32\u0E23\u0E15\u0E23\u0E27\u0E08\u0E02\u0E49\u0E2D ${index + 1}: ${correct ? "\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07" : "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07"}`);
        const title = el2("div", `flex items-center gap-2 text-base font-extrabold ${correct ? "text-emerald-900" : "text-rose-900"}`);
        title.append(
          icon(correct ? "fa-solid fa-circle-check" : "fa-solid fa-circle-xmark"),
          el2("span", "", correct ? "\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07" : "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07")
        );
        box.append(title);
        if (question.type === "numeric") {
          box.append(
            el2("p", "text-sm text-slate-900", `\u0E04\u0E33\u0E15\u0E2D\u0E1A\u0E02\u0E2D\u0E07\u0E04\u0E38\u0E13: ${answer} ${question.unitLabel}`),
            el2("p", "text-sm text-slate-900", `\u0E04\u0E33\u0E15\u0E2D\u0E1A\u0E17\u0E35\u0E48\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07: ${correctAnswerText(question)}`)
          );
        }
        const details = el2("details", "rounded-xl bg-white border border-slate-200 p-3");
        details.open = true;
        const body = el2("div", "mt-3");
        body.append(createSolution(question));
        details.append(el2("summary", "cursor-pointer text-sm font-bold text-blue-700", "\u0E04\u0E33\u0E2D\u0E18\u0E34\u0E1A\u0E32\u0E22\u0E41\u0E25\u0E30\u0E27\u0E34\u0E18\u0E35\u0E04\u0E34\u0E14"), body);
        box.append(details);
        return box;
      }
      function renderQuestion({ focus = false } = {}) {
        const question = session.questions[index];
        const state = session.getState(question.id);
        const answered = state.status !== "unanswered";
        const feedbackHost = el2("div", "space-y-3");
        form = createQuestionForm(question, {
          idPrefix: "practice-q",
          number: index + 1,
          value: state.answer,
          disabled: answered,
          onEnter: () => check()
        });
        const checkButton = el2("button", BUTTON_PRIMARY);
        checkButton.type = "button";
        checkButton.id = "practice-check";
        checkButton.append(icon("fa-solid fa-circle-check"), el2("span", "", "\u0E15\u0E23\u0E27\u0E08\u0E04\u0E33\u0E15\u0E2D\u0E1A"));
        checkButton.addEventListener("click", () => check());
        checkButton.classList.toggle("hidden", answered);
        const retryButton = el2("button", BUTTON_SECONDARY);
        retryButton.type = "button";
        retryButton.id = "practice-retry";
        retryButton.append(icon("fa-solid fa-rotate-left"), el2("span", "", "\u0E25\u0E2D\u0E07\u0E15\u0E2D\u0E1A\u0E43\u0E2B\u0E21\u0E48"));
        retryButton.addEventListener("click", () => {
          session.retry(question.id);
          refresh({ focusForm: true });
        });
        retryButton.classList.toggle("hidden", !answered);
        const prev = el2("button", BUTTON_SECONDARY);
        prev.type = "button";
        prev.id = "practice-prev";
        prev.append(icon("fa-solid fa-chevron-left"), el2("span", "", "\u0E02\u0E49\u0E2D\u0E01\u0E48\u0E2D\u0E19\u0E2B\u0E19\u0E49\u0E32"));
        prev.disabled = index === 0;
        prev.addEventListener("click", () => goTo(index - 1));
        const next = el2("button", BUTTON_SECONDARY);
        next.type = "button";
        next.id = "practice-next";
        next.append(el2("span", "", "\u0E02\u0E49\u0E2D\u0E16\u0E31\u0E14\u0E44\u0E1B"), icon("fa-solid fa-chevron-right"));
        next.disabled = index === session.questions.length - 1;
        next.addEventListener("click", () => goTo(index + 1));
        const actions = el2("div", "flex flex-wrap items-center gap-2");
        actions.append(checkButton, retryButton, prev, next);
        if (answered) {
          feedbackHost.append(feedbackNode(question, { status: state.status }, state.answer));
        }
        panel.replaceChildren(form.root, actions, feedbackHost);
        renderMath(panel);
        if (focus) form.heading.focus();
      }
      function refresh({ focusForm = false, focusHeading = false } = {}) {
        updateSummary();
        renderNavigator();
        renderQuestion({ focus: focusHeading });
        if (focusForm) form.focus();
      }
      function goTo(position) {
        if (position < 0 || position >= session.questions.length) return;
        index = position;
        refresh({ focusHeading: true });
      }
      function check() {
        const question = session.questions[index];
        if (session.getState(question.id).status !== "unanswered") return;
        const graded = session.check(question.id, form.getValue());
        if (graded.status === "blank") {
          form.showError(question.type === "choice" ? "\u0E01\u0E23\u0E38\u0E13\u0E32\u0E40\u0E25\u0E37\u0E2D\u0E01\u0E04\u0E33\u0E15\u0E2D\u0E1A\u0E01\u0E48\u0E2D\u0E19\u0E15\u0E23\u0E27\u0E08" : "\u0E01\u0E23\u0E38\u0E13\u0E32\u0E1E\u0E34\u0E21\u0E1E\u0E4C\u0E04\u0E33\u0E15\u0E2D\u0E1A\u0E01\u0E48\u0E2D\u0E19\u0E15\u0E23\u0E27\u0E08");
          return;
        }
        if (graded.status === "invalid") {
          form.showError(graded.messageTh);
          return;
        }
        refresh();
        const progress = session.getProgress();
        announce(`\u0E02\u0E49\u0E2D ${index + 1} ${STATUS_TEXT[graded.status]} \xB7 \u0E15\u0E2D\u0E1A\u0E16\u0E39\u0E01\u0E2A\u0E30\u0E2A\u0E21 ${progress.correct} \u0E08\u0E32\u0E01 ${progress.total} \u0E02\u0E49\u0E2D`);
        panel.querySelector("[data-feedback]")?.focus();
      }
      function begin(options) {
        try {
          session = new PracticeSession(options);
        } catch (err) {
          console.error("[PracticeUIAdapter]", err);
          numberError.textContent = err.messageTh ?? "\u0E44\u0E21\u0E48\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E0A\u0E38\u0E14\u0E42\u0E08\u0E17\u0E22\u0E4C\u0E44\u0E14\u0E49 \u0E42\u0E1B\u0E23\u0E14\u0E25\u0E2D\u0E07\u0E43\u0E2B\u0E21\u0E48\u0E2D\u0E35\u0E01\u0E04\u0E23\u0E31\u0E49\u0E07";
          numberError.classList.remove("hidden");
          return;
        }
        index = 0;
        setup.classList.add("hidden");
        workspace.classList.remove("hidden");
        refresh({ focusHeading: true });
        announce(`\u0E40\u0E23\u0E34\u0E48\u0E21\u0E0A\u0E38\u0E14\u0E42\u0E08\u0E17\u0E22\u0E4C ${session.questions.length} \u0E02\u0E49\u0E2D`);
      }
      function start2() {
        const mode = selectedMode();
        if (mode === "random") {
          const checked = validateStudentNumber(numberInput.value);
          if (!checked.ok) {
            numberError.textContent = checked.messageTh;
            numberError.classList.remove("hidden");
            numberInput.focus();
            return;
          }
          begin({ mode, studentNumber: checked.value, seed: createAttemptSeed() });
        } else {
          begin({ mode });
        }
      }
      startButton.addEventListener("click", start2);
      newSetButton.addEventListener("click", () => {
        begin({ mode: "random", studentNumber: session.studentNumber, seed: createAttemptSeed() });
      });
      changeButton.addEventListener("click", () => {
        workspace.classList.add("hidden");
        setup.classList.remove("hidden");
        announce("\u0E01\u0E25\u0E31\u0E1A\u0E44\u0E1B\u0E40\u0E25\u0E37\u0E2D\u0E01\u0E42\u0E2B\u0E21\u0E14");
        (selectedMode() === "random" ? numberInput : startButton).focus();
      });
      return { getSession: () => session };
    }
  };

  // src/adapters/storage/local-storage.js
  var LocalStorageAdapter = class {
    /**
     * Stores the result record exactly as given. Nothing is added: the record carries its own times
     * (startedAt / submittedAt) and assessment-session.schema.json allows no extra properties.
     */
    static saveExamResult(result) {
      try {
        const key = APP_CONFIG.storageKeys.examResult;
        localStorage.setItem(key, JSON.stringify(result));
        return true;
      } catch (err) {
        console.warn("[LocalStorageAdapter] Failed to save exam result:", err);
        return false;
      }
    }
    static loadExamResult() {
      try {
        const key = APP_CONFIG.storageKeys.examResult;
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : null;
      } catch (err) {
        console.warn("[LocalStorageAdapter] Failed to load exam result:", err);
        return null;
      }
    }
    static clearExamResult() {
      try {
        localStorage.removeItem(APP_CONFIG.storageKeys.examResult);
        return true;
      } catch (err) {
        console.warn("[LocalStorageAdapter] Failed to clear exam result:", err);
        return false;
      }
    }
    static saveExamSession(sessionData) {
      try {
        const key = APP_CONFIG.storageKeys.examSession;
        localStorage.setItem(key, JSON.stringify(sessionData));
        return true;
      } catch (err) {
        console.warn("[LocalStorageAdapter] Failed to save exam session:", err);
        return false;
      }
    }
    static loadExamSession() {
      try {
        const key = APP_CONFIG.storageKeys.examSession;
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : null;
      } catch (err) {
        console.warn("[LocalStorageAdapter] Failed to load exam session:", err);
        return null;
      }
    }
    static clearExamSession() {
      try {
        localStorage.removeItem(APP_CONFIG.storageKeys.examSession);
        return true;
      } catch (err) {
        console.warn("[LocalStorageAdapter] Failed to clear exam session:", err);
        return false;
      }
    }
    static saveUserPreferences(prefs) {
      try {
        localStorage.setItem(APP_CONFIG.storageKeys.userPreferences, JSON.stringify(prefs));
        return true;
      } catch (err) {
        console.warn("[LocalStorageAdapter] Failed to save user preferences:", err);
        return false;
      }
    }
    static loadUserPreferences() {
      try {
        const item = localStorage.getItem(APP_CONFIG.storageKeys.userPreferences);
        return item ? JSON.parse(item) : null;
      } catch (err) {
        console.warn("[LocalStorageAdapter] Failed to load user preferences:", err);
        return null;
      }
    }
  };

  // src/application/timed-assessment.js
  var EXAM = APP_CONFIG.exam;
  var SECONDS = 1e3;
  var SESSION_VERSION = 1;
  var MAX_DATE_MS = 864e13;
  var EXAM_RULES = Object.freeze({
    id: "EXAM01",
    titleTh: "\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A\u0E08\u0E31\u0E1A\u0E40\u0E27\u0E25\u0E32 (Practice Exam)",
    subtitleTh: "\u0E1A\u0E17\u0E17\u0E35\u0E48 20.5 \u0E1F\u0E34\u0E2A\u0E34\u0E01\u0E2A\u0E4C\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04",
    gradeTh: "\u0E21.6",
    unitTh: "20.5",
    topicTh: "\u0E1F\u0E34\u0E2A\u0E34\u0E01\u0E2A\u0E4C\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04",
    contentScopeTh: Object.freeze([
      "\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E21\u0E39\u0E25\u0E10\u0E32\u0E19 \u0E1B\u0E0F\u0E34\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04 \u0E41\u0E25\u0E30\u0E01\u0E32\u0E23\u0E1B\u0E23\u0E30\u0E25\u0E31\u0E22",
      "\u0E21\u0E35\u0E0B\u0E2D\u0E19 \u0E19\u0E34\u0E27\u0E17\u0E23\u0E34\u0E42\u0E19 \u0E41\u0E25\u0E30\u0E04\u0E27\u0E32\u0E23\u0E4C\u0E01",
      "\u0E41\u0E1A\u0E1A\u0E08\u0E33\u0E25\u0E2D\u0E07\u0E21\u0E32\u0E15\u0E23\u0E10\u0E32\u0E19\u0E41\u0E25\u0E30\u0E41\u0E23\u0E07\u0E1E\u0E37\u0E49\u0E19\u0E10\u0E32\u0E19",
      "\u0E01\u0E32\u0E23\u0E2D\u0E18\u0E34\u0E1A\u0E32\u0E22\u0E18\u0E23\u0E23\u0E21\u0E0A\u0E32\u0E15\u0E34\u0E14\u0E49\u0E27\u0E22\u0E04\u0E27\u0E32\u0E23\u0E4C\u0E01 \u0E41\u0E25\u0E30\u0E1B\u0E23\u0E30\u0E42\u0E22\u0E0A\u0E19\u0E4C\u0E08\u0E32\u0E01\u0E01\u0E32\u0E23\u0E27\u0E34\u0E08\u0E31\u0E22\u0E1F\u0E34\u0E2A\u0E34\u0E01\u0E2A\u0E4C\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04"
    ]),
    questionCount: EXAM.totalQuestions,
    pointsPerQuestion: EXAM.scorePerQuestion,
    totalScore: EXAM.maxScore,
    passingScore: EXAM.passingScore,
    passingPercent: EXAM.passingScore / EXAM.maxScore * 100,
    durationMinutes: EXAM.durationMinutes,
    timeLimitSeconds: EXAM.durationMinutes * 60,
    conceptQuestions: ASSESSMENT_SETTINGS.examConceptQuestions,
    calculationQuestions: ASSESSMENT_SETTINGS.examCalculationQuestions,
    conceptPercent: ASSESSMENT_SETTINGS.examConceptQuestions / EXAM.totalQuestions * 100,
    calculationPercent: ASSESSMENT_SETTINGS.examCalculationQuestions / EXAM.totalQuestions * 100,
    tolerancePercent: EXAM.tolerancePercent
  });
  var ASSESSMENT_STATUS = Object.freeze({
    IN_PROGRESS: "in-progress",
    SUBMITTED: "submitted",
    AUTO_SUBMITTED: "auto-submitted"
  });
  var AssessmentInputError = class extends Error {
    /** @param {Record<string, string>} errors - Thai message per invalid field. */
    constructor(errors) {
      super("Invalid learner details");
      this.name = "AssessmentInputError";
      this.errors = errors;
    }
  };
  function makeAttemptId(seed, startedAt) {
    return `exam01-${formatAttemptCode(seed)}-${startedAt.toString(36)}`;
  }
  function numericalAnswerRule(items) {
    const tolerances = new Set(
      items.filter((item) => item.question.type === "numeric").map((item) => item.question.tolerance)
    );
    return tolerances.size === 1 ? { tolerance: [...tolerances][0], unitRequired: false } : { unitRequired: false };
  }
  function isoFromMs(ms) {
    return new Date(ms).toISOString();
  }
  var isPlainObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
  var isUint32 = (value) => Number.isInteger(value) && value >= 0 && value <= 4294967295;
  var isValidTime = (value) => Number.isFinite(value) && value > 0 && value < MAX_DATE_MS;
  function readSessionRecord(record) {
    const bad = (reasonTh = "\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A\u0E17\u0E35\u0E48\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E44\u0E27\u0E49\u0E44\u0E21\u0E48\u0E2A\u0E21\u0E1A\u0E39\u0E23\u0E13\u0E4C\u0E2B\u0E23\u0E37\u0E2D\u0E40\u0E1B\u0E47\u0E19\u0E23\u0E38\u0E48\u0E19\u0E40\u0E01\u0E48\u0E32") => ({ ok: false, reasonTh });
    if (!isPlainObject(record)) return bad();
    if (record.version !== SESSION_VERSION || record.examId !== EXAM_RULES.id) return bad();
    if (!isUint32(record.seed) || !isValidTime(record.startedAt)) return bad();
    if (record.timeLimitSeconds !== EXAM_RULES.timeLimitSeconds) return bad();
    if (record.attemptId !== makeAttemptId(record.seed, record.startedAt)) return bad();
    if (!Array.isArray(record.questionIds) || !isPlainObject(record.answers) || !isPlainObject(record.learner)) return bad();
    const learner = validateLearner({
      fullName: record.learner.fullName,
      classroom: record.learner.classroom,
      studentNumber: record.studentNumber
    });
    if (!learner.ok) return bad();
    let questions;
    try {
      questions = buildExamPaper({ studentNumber: learner.value.studentNumber, seed: record.seed });
    } catch {
      return bad();
    }
    const ids = questions.map((question) => question.id);
    if (ids.length !== record.questionIds.length || ids.some((id, i) => id !== record.questionIds[i])) return bad();
    const answers = {};
    for (const id of ids) {
      const value = record.answers[id];
      if (typeof value === "string") answers[id] = value.slice(0, ASSESSMENT_SETTINGS.maxAnswerLength);
    }
    return {
      ok: true,
      state: { learner: learner.value, seed: record.seed, startedAt: record.startedAt, questions, answers }
    };
  }
  var TimedAssessment = class _TimedAssessment {
    /** @private Use `TimedAssessment.start` or `TimedAssessment.restore`. */
    constructor({ learner, seed, startedAt, questions, answers = {} }) {
      this.learner = Object.freeze({ ...learner });
      this.seed = seed;
      this.startedAt = startedAt;
      this.questions = Object.freeze([...questions]);
      this.attemptId = makeAttemptId(seed, startedAt);
      this.timeLimitSeconds = EXAM_RULES.timeLimitSeconds;
      this.deadline = startedAt + this.timeLimitSeconds * SECONDS;
      this.status = ASSESSMENT_STATUS.IN_PROGRESS;
      this.lockReason = "not-applicable";
      this.recoveryAction = "not-applicable";
      this.recoveredAt = null;
      this.submittedAt = null;
      this.answers = { ...answers };
      this.result = null;
    }
    /**
     * Start a new attempt. Questions are generated BEFORE the clock starts, so a generation failure is
     * a setup error and costs the learner no time.
     * @param {{ learner: { fullName: unknown, classroom: unknown, studentNumber: unknown }, seed: number, now: number }} options
     * @returns {TimedAssessment}
     * @throws {AssessmentInputError} For invalid identity input.
     * @throws {TypeError} For a bad seed or clock value.
     * @throws {import('./assessment-bank.js').QuestionGenerationError} When a question cannot be generated safely.
     */
    static start({ learner, seed, now }) {
      const checked = validateLearner(learner);
      if (!checked.ok) throw new AssessmentInputError(checked.errors);
      if (!isUint32(seed)) throw new TypeError("seed must be an unsigned 32-bit integer");
      if (!isValidTime(now)) throw new TypeError("now must be a valid time in milliseconds");
      const questions = buildExamPaper({ studentNumber: checked.value.studentNumber, seed });
      return new _TimedAssessment({ learner: checked.value, seed, startedAt: now, questions });
    }
    /**
     * Resume an attempt from its saved session record.
     * @param {unknown} record - Value read from storage (never trusted).
     * @param {number} now
     * @returns {{ ok: true, assessment: TimedAssessment, expired: boolean } | { ok: false, reasonTh: string }}
     *   When the time ran out while the learner was away, `assessment` is already submitted as a timeout.
     */
    static restore(record, now) {
      if (!isValidTime(now)) throw new TypeError("now must be a valid time in milliseconds");
      const read = readSessionRecord(record);
      if (!read.ok) return read;
      const assessment = new _TimedAssessment(read.state);
      assessment.recoveredAt = now;
      assessment.recoveryAction = "resume";
      if (now >= assessment.deadline) {
        assessment.finalize(assessment.deadline, "timeout");
        assessment.recoveryAction = "submit-expired";
      }
      return { ok: true, assessment, expired: assessment.status !== ASSESSMENT_STATUS.IN_PROGRESS };
    }
    get isInProgress() {
      return this.status === ASSESSMENT_STATUS.IN_PROGRESS;
    }
    /** @returns {string} The exam code shown to the learner. */
    get examCode() {
      return formatAttemptCode(this.seed);
    }
    /**
     * Whole seconds left, never negative and never above the limit (a clock that moved backwards cannot
     * give extra time). Zero once the attempt is submitted.
     */
    remainingSeconds(now) {
      if (!this.isInProgress) return 0;
      const left = Math.ceil((this.deadline - now) / SECONDS);
      return Math.max(0, Math.min(this.timeLimitSeconds, left));
    }
    /** True when the attempt is still open but its time is up. */
    isExpired(now) {
      return this.isInProgress && now >= this.deadline;
    }
    /**
     * Record (or change) an answer. Ignored once the attempt is over; an answer sent after the deadline
     * triggers the timeout submission instead of being accepted.
     * @param {string} questionId
     * @param {string} rawAnswer - Option id or typed text.
     * @param {number} now
     * @returns {boolean} true when the answer was stored.
     * @throws {RangeError} For a question that is not part of this exam.
     */
    setAnswer(questionId, rawAnswer, now) {
      if (!this.questions.some((question) => question.id === questionId)) {
        throw new RangeError(`Unknown question: "${questionId}"`);
      }
      if (!this.isInProgress) return false;
      if (this.isExpired(now)) {
        this.finalize(this.deadline, "timeout");
        return false;
      }
      this.answers[questionId] = typeof rawAnswer === "string" ? rawAnswer.slice(0, ASSESSMENT_SETTINGS.maxAnswerLength) : "";
      return true;
    }
    /**
     * Why a typed answer cannot be read as a number, or null when it is readable or blank. It says
     * nothing about whether the answer is right, so it may be shown during the exam.
     * @param {string} questionId
     * @returns {string | null} Thai message.
     */
    formatProblem(questionId) {
      const question = this.questions.find((item) => item.id === questionId);
      if (!question) throw new RangeError(`Unknown question: "${questionId}"`);
      const graded = gradeAnswer(question, this.answers[questionId] ?? "");
      return graded.status === "invalid" ? graded.messageTh : null;
    }
    /** @returns {number[]} Numbers (from 1) of the questions whose answer cannot be read. */
    unreadableQuestionNumbers() {
      return this.questions.flatMap((question, i) => this.formatProblem(question.id) ? [i + 1] : []);
    }
    /**
     * Submit automatically if the time is up.
     * @returns {boolean} true when this call submitted the attempt.
     */
    autoSubmitIfExpired(now) {
      if (!this.isExpired(now)) return false;
      this.finalize(this.deadline, "timeout");
      return true;
    }
    /**
     * Submit the attempt (the learner pressed the button). If the deadline has already passed the
     * attempt is recorded as a timeout instead.
     * @returns {ReturnType<TimedAssessment['getResult']>}
     */
    submit(now) {
      if (this.isInProgress) {
        this.finalize(Math.min(now, this.deadline), now >= this.deadline ? "timeout" : "manual");
      }
      return this.getResult();
    }
    /** @private */
    finalize(at, reason) {
      const submittedAt = Math.max(this.startedAt, at);
      this.submittedAt = submittedAt;
      this.status = reason === "timeout" ? ASSESSMENT_STATUS.AUTO_SUBMITTED : ASSESSMENT_STATUS.SUBMITTED;
      this.lockReason = reason === "timeout" ? "timeout" : "not-applicable";
      this.result = scorePaper(this.questions, this.answers);
    }
    /**
     * The score and a per-question review, or null while the attempt is in progress.
     * @returns {null | { status: string, lockReason: string, recoveryAction: string, startedAt: number, submittedAt: number,
     *   durationSeconds: number, score: number, maxScore: number, percent: number, passed: boolean, correctCount: number,
     *   items: { question: object, answer: string, status: string, isCorrect: boolean, score: number, maxScore: number }[] }}
     */
    getResult() {
      if (this.isInProgress || !this.result) return null;
      const { items, ...totals } = this.result;
      return {
        status: this.status,
        lockReason: this.lockReason,
        recoveryAction: this.recoveryAction,
        startedAt: this.startedAt,
        submittedAt: this.submittedAt,
        durationSeconds: this.durationSeconds(),
        ...totals,
        items: items.map((item, index) => ({
          ...item,
          question: this.questions[index],
          answer: this.answers[item.questionId] ?? ""
        }))
      };
    }
    /** @private */
    durationSeconds() {
      const seconds = Math.round((this.submittedAt - this.startedAt) / SECONDS);
      return Math.max(0, Math.min(this.timeLimitSeconds, seconds));
    }
    /**
     * The record the adapter saves while the attempt is open.
     * @param {number} now - Time of saving.
     */
    toSessionRecord(now) {
      return {
        version: SESSION_VERSION,
        attemptId: this.attemptId,
        examId: EXAM_RULES.id,
        seed: this.seed,
        studentNumber: this.learner.studentNumber,
        learner: { fullName: this.learner.fullName, classroom: this.learner.classroom },
        questionIds: this.questions.map((question) => question.id),
        startedAt: this.startedAt,
        timeLimitSeconds: this.timeLimitSeconds,
        answers: { ...this.answers },
        savedAt: now
      };
    }
    /**
     * The finished attempt as an `assessment-session` record (schema 1.0.0, local-only).
     * @returns {object}
     * @throws {Error} While the attempt is still in progress.
     */
    toResultRecord() {
      const result = this.getResult();
      if (!result) throw new Error("The attempt has not been submitted yet");
      const record = {
        schemaVersion: "1.0.0",
        exam: {
          id: EXAM_RULES.id,
          title: `${EXAM_RULES.titleTh} ${EXAM_RULES.subtitleTh}`,
          grade: EXAM_RULES.gradeTh,
          unit: EXAM_RULES.unitTh,
          topic: EXAM_RULES.topicTh,
          contentScope: [...EXAM_RULES.contentScopeTh],
          questionCount: EXAM_RULES.questionCount,
          pointsPerQuestion: EXAM_RULES.pointsPerQuestion,
          totalScore: EXAM_RULES.totalScore,
          timeLimitSeconds: EXAM_RULES.timeLimitSeconds,
          numericalAnswerRule: numericalAnswerRule(result.items)
        },
        learner: {
          fullName: this.learner.fullName,
          classroom: this.learner.classroom,
          studentNumber: this.learner.studentNumber
        },
        startedAt: isoFromMs(this.startedAt),
        submittedAt: isoFromMs(this.submittedAt),
        answers: result.items.map((item) => {
          const entry = {
            questionId: item.questionId,
            value: item.answer.trim() === "" ? null : item.answer,
            score: item.score,
            maxScore: item.maxScore,
            isCorrect: item.isCorrect
          };
          if (item.question.type === "numeric") entry.unit = item.question.unitLabel;
          return entry;
        }),
        score: result.score,
        maxScore: result.maxScore,
        status: this.status,
        syncStatus: "local-only",
        lockReason: this.lockReason,
        recoveryAction: this.recoveryAction,
        durationSeconds: result.durationSeconds
      };
      if (this.recoveredAt !== null) record.recoveredAt = isoFromMs(this.recoveredAt);
      return record;
    }
  };

  // src/adapters/ui/timed-assessment-ui.js
  var TIMER_TICK_MS = 500;
  var URGENT_SECONDS = 60;
  var FORMAT_CHECK_DELAY_MS = 800;
  var ANNOUNCE_AT_SECONDS = Object.freeze([300, 60, 30]);
  var CHIP_BASE2 = "min-w-[44px] min-h-[44px] px-2 rounded-lg border-2 text-sm font-bold flex items-center justify-center gap-1 cursor-pointer transition";
  var BUTTON_SECONDARY2 = "min-h-[44px] px-5 py-2 rounded-lg text-sm font-bold bg-white text-slate-700 border border-slate-300 hover:bg-slate-100 cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed";
  function formatClock(totalSeconds) {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }
  function formatDateTime(iso) {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleString("th-TH", { dateStyle: "medium", timeStyle: "short" });
  }
  var LOCK_TEXT = Object.freeze({
    timeout: "\u0E2A\u0E48\u0E07\u0E2D\u0E31\u0E15\u0E42\u0E19\u0E21\u0E31\u0E15\u0E34\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E2B\u0E21\u0E14\u0E40\u0E27\u0E25\u0E32",
    "not-applicable": "\u0E2A\u0E48\u0E07\u0E42\u0E14\u0E22\u0E1C\u0E39\u0E49\u0E2A\u0E2D\u0E1A"
  });
  var TimedAssessmentUIAdapter = class {
    /**
     * Wire EXAM01 if its markup is present.
     * @param {Document} [root=document]
     * @returns {{ getAssessment: () => TimedAssessment | null } | null} null when `#exam-start-view` is absent.
     */
    static init(root = document) {
      const host = root.getElementById("sec-exam");
      const startView = host?.querySelector("#exam-start-view");
      if (!host || !startView) return null;
      const q = (selector) => {
        const node = host.querySelector(selector);
        if (!node) throw new Error(`TimedAssessmentUIAdapter: missing ${selector}`);
        return node;
      };
      const runningView = q("#exam-running-view");
      const resultView = q("#exam-result-view");
      const recoveryBox = q("#exam-recovery");
      const recoveryText = q("#exam-recovery-text");
      const resumeButton = q("#exam-resume");
      const lastResultBox = q("#exam-last-result");
      const lastResultText = q("#exam-last-result-text");
      const clearResultButton = q("#exam-clear-result");
      const storageWarning = q("#exam-storage-warning");
      const nameInput = q("#exam-name");
      const classInput = q("#exam-class");
      const numberInput = q("#exam-number");
      const fieldErrors = {
        fullName: q("#exam-name-error"),
        classroom: q("#exam-class-error"),
        studentNumber: q("#exam-number-error")
      };
      const startError = q("#exam-start-error");
      const startButton = q("#exam-start");
      const timerText = q("#exam-timer");
      const timerBox = q("#exam-timer-box");
      const timerUrgent = q("#exam-timer-urgent");
      const progressText = q("#exam-progress");
      const codeText = q("#exam-code");
      const navigator = q("#exam-navigator");
      const panel = q("#exam-question");
      const submitButton = q("#exam-submit");
      const confirmBox = q("#exam-confirm");
      const confirmText = q("#exam-confirm-text");
      const confirmYes = q("#exam-confirm-yes");
      const confirmNo = q("#exam-confirm-no");
      const liveStatus = q("#exam-status");
      const runningStorageWarning = q("#exam-running-storage-warning");
      const resultSummary = q("#exam-result-summary");
      const resultReview = q("#exam-result-review");
      const resultAgain = q("#exam-again");
      const resultNotice = q("#exam-result-notice");
      fillRuleSlots(host);
      let assessment = null;
      let index = 0;
      let form = null;
      let timerId = null;
      let formatCheckId = null;
      let announced = /* @__PURE__ */ new Set();
      const now = () => Date.now();
      function show(view) {
        startView.classList.toggle("hidden", view !== "start");
        runningView.classList.toggle("hidden", view !== "running");
        resultView.classList.toggle("hidden", view !== "result");
      }
      function announce(message) {
        liveStatus.textContent = message;
      }
      function saveSession() {
        if (!assessment || !assessment.isInProgress) return;
        const ok = LocalStorageAdapter.saveExamSession(assessment.toSessionRecord(now()));
        runningStorageWarning.classList.toggle("hidden", ok);
      }
      function refreshStartView() {
        recoveryBox.classList.add("hidden");
        const saved = LocalStorageAdapter.loadExamSession();
        if (saved) {
          const restored = TimedAssessment.restore(saved, now());
          if (restored.ok && restored.expired) {
            finishRecoveredAttempt(restored.assessment);
            return;
          }
          recoveryBox.classList.remove("hidden");
          if (restored.ok) {
            const left = formatClock(restored.assessment.remainingSeconds(now()));
            recoveryText.textContent = `\u0E1E\u0E1A\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A\u0E17\u0E35\u0E48\u0E17\u0E33\u0E04\u0E49\u0E32\u0E07\u0E44\u0E27\u0E49\u0E02\u0E2D\u0E07 ${restored.assessment.learner.fullName} \u0E40\u0E27\u0E25\u0E32\u0E17\u0E35\u0E48\u0E40\u0E2B\u0E25\u0E37\u0E2D ${left} \u0E19\u0E32\u0E17\u0E35 (\u0E40\u0E27\u0E25\u0E32\u0E22\u0E31\u0E07\u0E40\u0E14\u0E34\u0E19\u0E15\u0E48\u0E2D\u0E41\u0E21\u0E49\u0E1B\u0E34\u0E14\u0E2B\u0E19\u0E49\u0E32\u0E19\u0E35\u0E49\u0E44\u0E27\u0E49)`;
            resumeButton.disabled = false;
            resumeButton.onclick = () => {
              assessment = restored.assessment;
              saveSession();
              enterRunning();
            };
          } else {
            recoveryText.textContent = `${restored.reasonTh} \u0E44\u0E21\u0E48\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E17\u0E33\u0E15\u0E48\u0E2D\u0E44\u0E14\u0E49 \u0E23\u0E30\u0E1A\u0E1A\u0E08\u0E30\u0E44\u0E21\u0E48\u0E25\u0E1A\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E19\u0E35\u0E49\u0E08\u0E19\u0E01\u0E27\u0E48\u0E32\u0E04\u0E38\u0E13\u0E08\u0E30\u0E40\u0E23\u0E34\u0E48\u0E21\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A\u0E43\u0E2B\u0E21\u0E48`;
            resumeButton.disabled = true;
            resumeButton.onclick = null;
          }
        }
        const last = LocalStorageAdapter.loadExamResult();
        lastResultBox.classList.toggle("hidden", !last);
        if (last) {
          const passed = last.score >= EXAM_RULES.passingScore;
          lastResultText.textContent = `\u0E1C\u0E25\u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14\u0E17\u0E35\u0E48\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E43\u0E19\u0E40\u0E1A\u0E23\u0E32\u0E27\u0E4C\u0E40\u0E0B\u0E2D\u0E23\u0E4C\u0E19\u0E35\u0E49: ${last.score}/${last.maxScore} \u0E04\u0E30\u0E41\u0E19\u0E19 (${passed ? "\u0E1C\u0E48\u0E32\u0E19" : "\u0E44\u0E21\u0E48\u0E1C\u0E48\u0E32\u0E19"}) \u0E42\u0E14\u0E22 ${last.learner?.fullName ?? "-"} \xB7 ${formatDateTime(last.submittedAt)}`;
        }
      }
      function clearFieldErrors() {
        Object.values(fieldErrors).forEach((node) => node.classList.add("hidden"));
        startError.classList.add("hidden");
      }
      function showFieldErrors(errors) {
        let firstInvalid = null;
        const order = [["fullName", nameInput], ["classroom", classInput], ["studentNumber", numberInput]];
        for (const [field, input] of order) {
          const message = errors[field];
          const node = fieldErrors[field];
          input.setAttribute("aria-invalid", String(Boolean(message)));
          if (message) {
            node.textContent = message;
            node.classList.remove("hidden");
            firstInvalid ??= input;
          }
        }
        firstInvalid?.focus();
      }
      function start2() {
        clearFieldErrors();
        [nameInput, classInput, numberInput].forEach((input) => input.setAttribute("aria-invalid", "false"));
        if (LocalStorageAdapter.loadExamSession()) {
          startError.textContent = '\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A\u0E17\u0E35\u0E48\u0E17\u0E33\u0E04\u0E49\u0E32\u0E07\u0E44\u0E27\u0E49 \u0E42\u0E1B\u0E23\u0E14\u0E01\u0E14 "\u0E17\u0E33\u0E15\u0E48\u0E2D" \u0E14\u0E49\u0E32\u0E19\u0E1A\u0E19\u0E01\u0E48\u0E2D\u0E19 (\u0E2B\u0E23\u0E37\u0E2D\u0E23\u0E2D\u0E08\u0E19\u0E2B\u0E21\u0E14\u0E40\u0E27\u0E25\u0E32) \u0E41\u0E25\u0E49\u0E27\u0E08\u0E36\u0E07\u0E40\u0E23\u0E34\u0E48\u0E21\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A\u0E43\u0E2B\u0E21\u0E48\u0E44\u0E14\u0E49';
          startError.classList.remove("hidden");
          const restorable = TimedAssessment.restore(LocalStorageAdapter.loadExamSession(), now());
          if (restorable.ok) return;
          LocalStorageAdapter.clearExamSession();
          startError.classList.add("hidden");
        }
        try {
          assessment = TimedAssessment.start({
            learner: { fullName: nameInput.value, classroom: classInput.value, studentNumber: numberInput.value },
            seed: createAttemptSeed(),
            now: now()
          });
        } catch (err) {
          if (err instanceof AssessmentInputError) {
            showFieldErrors(err.errors);
          } else {
            console.error("[TimedAssessmentUIAdapter]", err);
            startError.textContent = err.messageTh ?? "\u0E44\u0E21\u0E48\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E40\u0E23\u0E34\u0E48\u0E21\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A\u0E44\u0E14\u0E49 \u0E42\u0E1B\u0E23\u0E14\u0E25\u0E2D\u0E07\u0E43\u0E2B\u0E21\u0E48\u0E2D\u0E35\u0E01\u0E04\u0E23\u0E31\u0E49\u0E07 (\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E40\u0E23\u0E34\u0E48\u0E21\u0E08\u0E31\u0E1A\u0E40\u0E27\u0E25\u0E32)";
            startError.classList.remove("hidden");
          }
          assessment = null;
          return;
        }
        saveSession();
        enterRunning();
      }
      function enterRunning() {
        index = 0;
        announced = /* @__PURE__ */ new Set();
        confirmBox.classList.add("hidden");
        show("running");
        codeText.textContent = `\u0E23\u0E2B\u0E31\u0E2A\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A ${assessment.examCode} \xB7 \u0E40\u0E25\u0E02\u0E17\u0E35\u0E48 ${assessment.learner.studentNumber}`;
        refreshRunning({ focusHeading: true });
        startTimer();
      }
      function startTimer() {
        stopTimer();
        tick();
        timerId = setInterval(tick, TIMER_TICK_MS);
      }
      function stopTimer() {
        if (timerId !== null) clearInterval(timerId);
        timerId = null;
      }
      function tick() {
        if (!assessment || !assessment.isInProgress) {
          stopTimer();
          return;
        }
        const current = now();
        if (assessment.autoSubmitIfExpired(current)) {
          concludeAttempt();
          return;
        }
        const left = assessment.remainingSeconds(current);
        timerText.textContent = formatClock(left);
        const urgent = left <= URGENT_SECONDS;
        timerBox.classList.toggle("border-rose-600", urgent);
        timerBox.classList.toggle("bg-rose-50", urgent);
        timerBox.classList.toggle("border-slate-300", !urgent);
        timerBox.classList.toggle("bg-slate-50", !urgent);
        timerUrgent.classList.toggle("hidden", !urgent);
        for (const mark of ANNOUNCE_AT_SECONDS) {
          if (left <= mark && !announced.has(mark)) {
            announced.add(mark);
            announce(mark >= 60 ? `\u0E40\u0E2B\u0E25\u0E37\u0E2D\u0E40\u0E27\u0E25\u0E32\u0E44\u0E21\u0E48\u0E40\u0E01\u0E34\u0E19 ${mark / 60} \u0E19\u0E32\u0E17\u0E35` : `\u0E40\u0E2B\u0E25\u0E37\u0E2D\u0E40\u0E27\u0E25\u0E32\u0E44\u0E21\u0E48\u0E40\u0E01\u0E34\u0E19 ${mark} \u0E27\u0E34\u0E19\u0E32\u0E17\u0E35`);
          }
        }
      }
      function answeredCount() {
        return assessment.questions.filter((question) => (assessment.answers[question.id] ?? "").trim() !== "").length;
      }
      function renderNavigator() {
        const chips = assessment.questions.map((question, position) => {
          const answered = (assessment.answers[question.id] ?? "").trim() !== "";
          const unreadable = position !== index && assessment.formatProblem(question.id) !== null;
          const chip = el2(
            "button",
            `${CHIP_BASE2} ${unreadable ? "bg-amber-50 border-amber-500 text-amber-950" : answered ? "bg-blue-100 border-blue-600 text-blue-950" : "bg-white border-slate-300 text-slate-800"} ${position === index ? "ring-2 ring-offset-2 ring-blue-600" : ""}`
          );
          chip.type = "button";
          chip.dataset.questionId = question.id;
          chip.dataset.answered = String(answered);
          chip.setAttribute("aria-label", `\u0E02\u0E49\u0E2D ${position + 1} ${unreadable ? "\u0E15\u0E2D\u0E1A\u0E41\u0E25\u0E49\u0E27 \u0E41\u0E15\u0E48\u0E23\u0E30\u0E1A\u0E1A\u0E2D\u0E48\u0E32\u0E19\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49" : answered ? "\u0E15\u0E2D\u0E1A\u0E41\u0E25\u0E49\u0E27" : "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E15\u0E2D\u0E1A"}`);
          if (position === index) chip.setAttribute("aria-current", "step");
          chip.append(el2("span", "", String(position + 1)));
          if (answered) chip.append(icon(`fa-solid ${unreadable ? "fa-triangle-exclamation" : "fa-pen"} text-[10px]`));
          chip.addEventListener("click", () => goTo(position));
          return chip;
        });
        navigator.replaceChildren(...chips);
        progressText.textContent = `\u0E02\u0E49\u0E2D ${index + 1} \u0E08\u0E32\u0E01 ${assessment.questions.length} \xB7 \u0E15\u0E2D\u0E1A\u0E41\u0E25\u0E49\u0E27 ${answeredCount()} \u0E02\u0E49\u0E2D`;
      }
      function showFormatProblem(question) {
        const problem = assessment?.isInProgress ? assessment.formatProblem(question.id) : null;
        if (problem) form.showError(problem);
      }
      function renderQuestion({ focus = false } = {}) {
        const question = assessment.questions[index];
        clearTimeout(formatCheckId);
        form = createQuestionForm(question, {
          idPrefix: "exam-q",
          number: index + 1,
          value: assessment.answers[question.id] ?? "",
          onChange: (value) => {
            if (!assessment.setAnswer(question.id, value, now())) {
              if (!assessment.isInProgress) concludeAttempt();
              return;
            }
            saveSession();
            renderNavigator();
            clearTimeout(formatCheckId);
            formatCheckId = setTimeout(() => showFormatProblem(question), FORMAT_CHECK_DELAY_MS);
          }
        });
        showFormatProblem(question);
        const prev = el2("button", BUTTON_SECONDARY2);
        prev.type = "button";
        prev.id = "exam-prev";
        prev.append(icon("fa-solid fa-chevron-left"), el2("span", "", "\u0E02\u0E49\u0E2D\u0E01\u0E48\u0E2D\u0E19\u0E2B\u0E19\u0E49\u0E32"));
        prev.disabled = index === 0;
        prev.addEventListener("click", () => goTo(index - 1));
        const next = el2("button", BUTTON_SECONDARY2);
        next.type = "button";
        next.id = "exam-next";
        next.append(el2("span", "", "\u0E02\u0E49\u0E2D\u0E16\u0E31\u0E14\u0E44\u0E1B"), icon("fa-solid fa-chevron-right"));
        next.disabled = index === assessment.questions.length - 1;
        next.addEventListener("click", () => goTo(index + 1));
        const actions = el2("div", "flex flex-wrap items-center gap-2");
        actions.append(prev, next);
        panel.replaceChildren(form.root, actions);
        renderMath(panel);
        if (focus) form.heading.focus();
      }
      function refreshRunning({ focusHeading = false } = {}) {
        renderNavigator();
        renderQuestion({ focus: focusHeading });
        tick();
      }
      function goTo(position) {
        if (!assessment.isInProgress || position < 0 || position >= assessment.questions.length) return;
        index = position;
        refreshRunning({ focusHeading: true });
      }
      function openConfirm() {
        const blank = assessment.questions.length - answeredCount();
        const unreadable = assessment.unreadableQuestionNumbers();
        const warning = unreadable.length > 0 ? ` \u0E02\u0E49\u0E2D ${unreadable.join(", ")} \u0E23\u0E30\u0E1A\u0E1A\u0E2D\u0E48\u0E32\u0E19\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E41\u0E25\u0E30\u0E08\u0E30\u0E44\u0E14\u0E49 0 \u0E04\u0E30\u0E41\u0E19\u0E19 \u0E04\u0E27\u0E23\u0E01\u0E25\u0E31\u0E1A\u0E44\u0E1B\u0E41\u0E01\u0E49\u0E01\u0E48\u0E2D\u0E19` : "";
        confirmText.textContent = blank > 0 ? `\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E15\u0E2D\u0E1A ${blank} \u0E02\u0E49\u0E2D \u0E02\u0E49\u0E2D\u0E17\u0E35\u0E48\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E15\u0E2D\u0E1A\u0E08\u0E30\u0E44\u0E14\u0E49 0 \u0E04\u0E30\u0E41\u0E19\u0E19${warning} \u0E15\u0E49\u0E2D\u0E07\u0E01\u0E32\u0E23\u0E2A\u0E48\u0E07\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A\u0E2B\u0E23\u0E37\u0E2D\u0E44\u0E21\u0E48 (\u0E2A\u0E48\u0E07\u0E41\u0E25\u0E49\u0E27\u0E41\u0E01\u0E49\u0E44\u0E02\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49)` : `\u0E15\u0E2D\u0E1A\u0E04\u0E23\u0E1A\u0E17\u0E38\u0E01\u0E02\u0E49\u0E2D\u0E41\u0E25\u0E49\u0E27${warning} \u0E15\u0E49\u0E2D\u0E07\u0E01\u0E32\u0E23\u0E2A\u0E48\u0E07\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A\u0E2B\u0E23\u0E37\u0E2D\u0E44\u0E21\u0E48 (\u0E2A\u0E48\u0E07\u0E41\u0E25\u0E49\u0E27\u0E41\u0E01\u0E49\u0E44\u0E02\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49)`;
        confirmBox.classList.remove("hidden");
        confirmYes.focus();
      }
      function closeConfirm() {
        confirmBox.classList.add("hidden");
        submitButton.focus();
      }
      function submitNow() {
        if (!assessment.isInProgress) return;
        assessment.submit(now());
        concludeAttempt();
      }
      function concludeAttempt() {
        stopTimer();
        clearTimeout(formatCheckId);
        const record = assessment.toResultRecord();
        const saved = LocalStorageAdapter.saveExamResult(record);
        LocalStorageAdapter.clearExamSession();
        renderResult(saved);
      }
      function finishRecoveredAttempt(recovered) {
        assessment = recovered;
        concludeAttempt();
        resultNotice.textContent = "\u0E2B\u0E21\u0E14\u0E40\u0E27\u0E25\u0E32\u0E23\u0E30\u0E2B\u0E27\u0E48\u0E32\u0E07\u0E17\u0E35\u0E48\u0E04\u0E38\u0E13\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E2D\u0E22\u0E39\u0E48\u0E43\u0E19\u0E2B\u0E19\u0E49\u0E32\u0E19\u0E35\u0E49 \u0E23\u0E30\u0E1A\u0E1A\u0E08\u0E36\u0E07\u0E2A\u0E48\u0E07\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A\u0E43\u0E2B\u0E49\u0E2D\u0E31\u0E15\u0E42\u0E19\u0E21\u0E31\u0E15\u0E34\u0E14\u0E49\u0E27\u0E22\u0E04\u0E33\u0E15\u0E2D\u0E1A\u0E17\u0E35\u0E48\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E44\u0E27\u0E49";
        resultNotice.classList.remove("hidden");
      }
      function renderResult(saved) {
        const result = assessment.getResult();
        show("result");
        resultNotice.classList.toggle("hidden", result.status !== ASSESSMENT_STATUS.AUTO_SUBMITTED);
        if (result.status === ASSESSMENT_STATUS.AUTO_SUBMITTED) {
          resultNotice.textContent = "\u0E2B\u0E21\u0E14\u0E40\u0E27\u0E25\u0E32 15 \u0E19\u0E32\u0E17\u0E35 \u0E23\u0E30\u0E1A\u0E1A\u0E2A\u0E48\u0E07\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A\u0E43\u0E2B\u0E49\u0E2D\u0E31\u0E15\u0E42\u0E19\u0E21\u0E31\u0E15\u0E34 \u0E02\u0E49\u0E2D\u0E17\u0E35\u0E48\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E15\u0E2D\u0E1A\u0E44\u0E14\u0E49 0 \u0E04\u0E30\u0E41\u0E19\u0E19";
        }
        const card = el2(
          "div",
          `rounded-2xl border-2 p-5 space-y-2 ${result.passed ? "border-emerald-500 bg-emerald-50" : "border-rose-400 bg-rose-50"}`
        );
        card.dataset.passed = String(result.passed);
        const verdict = el2("div", `flex items-center gap-2 text-lg font-extrabold ${result.passed ? "text-emerald-900" : "text-rose-900"}`);
        verdict.append(
          icon(result.passed ? "fa-solid fa-circle-check" : "fa-solid fa-circle-xmark"),
          el2("span", "", result.passed ? "\u0E1C\u0E48\u0E32\u0E19\u0E40\u0E01\u0E13\u0E11\u0E4C" : "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E1C\u0E48\u0E32\u0E19\u0E40\u0E01\u0E13\u0E11\u0E4C")
        );
        const score = el2("div", "text-3xl font-extrabold text-slate-900");
        score.id = "exam-score";
        score.textContent = `${result.score} / ${result.maxScore} \u0E04\u0E30\u0E41\u0E19\u0E19`;
        card.append(
          verdict,
          score,
          el2("p", "text-sm text-slate-800", `\u0E04\u0E34\u0E14\u0E40\u0E1B\u0E47\u0E19 ${Math.round(result.percent)}% (\u0E40\u0E01\u0E13\u0E11\u0E4C\u0E1C\u0E48\u0E32\u0E19 ${EXAM_RULES.passingScore} \u0E04\u0E30\u0E41\u0E19\u0E19 = ${EXAM_RULES.passingPercent}%) \xB7 \u0E15\u0E2D\u0E1A\u0E16\u0E39\u0E01 ${result.correctCount} \u0E08\u0E32\u0E01 ${EXAM_RULES.questionCount} \u0E02\u0E49\u0E2D`),
          el2("p", "text-xs text-slate-700", `${LOCK_TEXT[result.lockReason]} \xB7 \u0E43\u0E0A\u0E49\u0E40\u0E27\u0E25\u0E32 ${formatClock(result.durationSeconds)} \u0E19\u0E32\u0E17\u0E35 \xB7 \u0E23\u0E2B\u0E31\u0E2A\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A ${formatAttemptCode(assessment.seed)}`),
          el2(
            "p",
            "text-xs text-slate-700",
            saved ? "\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E1C\u0E25\u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14\u0E44\u0E27\u0E49\u0E43\u0E19\u0E40\u0E1A\u0E23\u0E32\u0E27\u0E4C\u0E40\u0E0B\u0E2D\u0E23\u0E4C\u0E19\u0E35\u0E49\u0E40\u0E17\u0E48\u0E32\u0E19\u0E31\u0E49\u0E19 (Local Storage) \u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E2A\u0E48\u0E07\u0E44\u0E1B\u0E17\u0E35\u0E48\u0E43\u0E14" : "\u0E44\u0E21\u0E48\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E1C\u0E25\u0E43\u0E19\u0E40\u0E1A\u0E23\u0E32\u0E27\u0E4C\u0E40\u0E0B\u0E2D\u0E23\u0E4C\u0E19\u0E35\u0E49\u0E44\u0E14\u0E49 (\u0E1E\u0E37\u0E49\u0E19\u0E17\u0E35\u0E48\u0E40\u0E01\u0E47\u0E1A\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E16\u0E39\u0E01\u0E1B\u0E34\u0E14\u0E2B\u0E23\u0E37\u0E2D\u0E40\u0E15\u0E47\u0E21) \u0E42\u0E1B\u0E23\u0E14\u0E08\u0E14\u0E04\u0E30\u0E41\u0E19\u0E19\u0E19\u0E35\u0E49\u0E44\u0E27\u0E49"
          )
        );
        resultSummary.replaceChildren(card);
        const items = result.items.map((item, position) => {
          const correct = item.isCorrect;
          const entry = el2("li", `rounded-2xl border-2 p-4 space-y-3 ${correct ? "border-emerald-400 bg-white" : "border-rose-300 bg-white"}`);
          entry.dataset.result = correct ? "correct" : "incorrect";
          const head = el2("div", "flex flex-wrap items-center justify-between gap-2");
          const label = el2("div", `flex items-center gap-2 font-extrabold ${correct ? "text-emerald-900" : "text-rose-900"}`);
          label.append(
            icon(correct ? "fa-solid fa-circle-check" : "fa-solid fa-circle-xmark"),
            el2("span", "", `\u0E02\u0E49\u0E2D ${position + 1}: ${correct ? "\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07" : item.status === "blank" ? "\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E15\u0E2D\u0E1A" : "\u0E44\u0E21\u0E48\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07"}`)
          );
          head.append(label, el2("span", "text-sm font-bold text-slate-800", `${item.score}/${item.maxScore} \u0E04\u0E30\u0E41\u0E19\u0E19`));
          const stem = el2("p", "text-sm text-slate-900 leading-relaxed", item.question.stemTh);
          const given = el2("p", "text-sm text-slate-800");
          given.textContent = `\u0E04\u0E33\u0E15\u0E2D\u0E1A\u0E02\u0E2D\u0E07\u0E04\u0E38\u0E13: ${describeAnswer(item.question, item.answer)}`;
          const right = el2("p", "text-sm text-slate-900 font-semibold", `\u0E04\u0E33\u0E15\u0E2D\u0E1A\u0E17\u0E35\u0E48\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07: ${describeCorrect(item.question)}`);
          const details = el2("details", "rounded-xl bg-slate-50 border border-slate-200 p-3");
          const body = el2("div", "mt-3");
          body.append(createSolution(item.question));
          details.append(el2("summary", "cursor-pointer text-sm font-bold text-blue-700", "\u0E04\u0E33\u0E2D\u0E18\u0E34\u0E1A\u0E32\u0E22\u0E41\u0E25\u0E30\u0E27\u0E34\u0E18\u0E35\u0E04\u0E34\u0E14"), body);
          entry.append(head, stem, given, right, details);
          return entry;
        });
        resultReview.replaceChildren(...items);
        renderMath(resultView);
        q("#exam-result-heading").focus();
        announce(`\u0E2A\u0E48\u0E07\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A\u0E41\u0E25\u0E49\u0E27 \u0E44\u0E14\u0E49 ${result.score} \u0E08\u0E32\u0E01 ${result.maxScore} \u0E04\u0E30\u0E41\u0E19\u0E19 ${result.passed ? "\u0E1C\u0E48\u0E32\u0E19\u0E40\u0E01\u0E13\u0E11\u0E4C" : "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E1C\u0E48\u0E32\u0E19\u0E40\u0E01\u0E13\u0E11\u0E4C"}`);
      }
      function describeAnswer(question, answer) {
        if (answer.trim() === "") return "\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E15\u0E2D\u0E1A";
        if (question.type === "choice") {
          const position = question.options.findIndex((option) => option.id === answer);
          return position < 0 ? "\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E15\u0E2D\u0E1A" : `${OPTION_LETTERS[position]}. ${question.options[position].textTh}`;
        }
        return `${answer} ${question.unitLabel}`;
      }
      function describeCorrect(question) {
        if (question.type === "numeric") return correctAnswerText(question);
        const position = question.options.findIndex((option) => option.id === question.correctOptionId);
        return `${OPTION_LETTERS[position]}. ${question.options[position].textTh}`;
      }
      startButton.addEventListener("click", start2);
      [nameInput, classInput, numberInput].forEach((input) => {
        input.addEventListener("keydown", (event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            start2();
          }
        });
      });
      submitButton.addEventListener("click", openConfirm);
      confirmYes.addEventListener("click", submitNow);
      confirmNo.addEventListener("click", closeConfirm);
      clearResultButton.addEventListener("click", () => {
        LocalStorageAdapter.clearExamResult();
        refreshStartView();
        announce("\u0E25\u0E1A\u0E1C\u0E25\u0E17\u0E35\u0E48\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E44\u0E27\u0E49\u0E41\u0E25\u0E49\u0E27");
      });
      resultAgain.addEventListener("click", () => {
        assessment = null;
        show("start");
        refreshStartView();
        nameInput.focus();
      });
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") tick();
      });
      storageWarning.classList.toggle("hidden", storageUsable());
      show("start");
      refreshStartView();
      return { getAssessment: () => assessment };
    }
  };
  function fillRuleSlots(host) {
    const values = {
      questionCount: EXAM_RULES.questionCount,
      pointsPerQuestion: EXAM_RULES.pointsPerQuestion,
      totalScore: EXAM_RULES.totalScore,
      durationMinutes: EXAM_RULES.durationMinutes,
      passingScore: EXAM_RULES.passingScore,
      passingPercent: EXAM_RULES.passingPercent,
      conceptQuestions: EXAM_RULES.conceptQuestions,
      calculationQuestions: EXAM_RULES.calculationQuestions,
      conceptPercent: EXAM_RULES.conceptPercent,
      calculationPercent: EXAM_RULES.calculationPercent,
      tolerancePercent: EXAM_RULES.tolerancePercent
    };
    host.querySelectorAll("[data-exam-rule]").forEach((node) => {
      const key = node.dataset.examRule;
      if (Object.hasOwn(values, key)) node.textContent = String(values[key]);
    });
  }
  function storageUsable() {
    try {
      const key = `${APP_CONFIG.storageKeys.userPreferences}_probe`;
      localStorage.setItem(key, "1");
      localStorage.removeItem(key);
      return true;
    } catch {
      return false;
    }
  }

  // src/adapters/canvas/plot-style.js
  var COLORS = Object.freeze({
    background: "#090D16",
    panel: "#0f172a",
    panelBorder: "#1e293b",
    axis: "#cbd5e1",
    tick: "#94a3b8",
    title: "#67e8f9",
    body: "#1e293b",
    bodyBorder: "#64748b",
    gluon: "#4ade80",
    selected: "#fbbf24",
    photon: "#a3e635",
    source: "#fb7185",
    dark: "#0f172a",
    light: "#f8fafc"
  });
  var FLAVOUR_COLORS = Object.freeze({ u: "#38bdf8", d: "#f59e0b", s: "#c084fc" });
  var GROUP_COLORS = Object.freeze({ quark: "#38bdf8", lepton: "#a3e635", carrier: "#f472b6", higgs: "#fbbf24" });
  var FONT_UI = "Prompt, Sarabun, sans-serif";
  var FONT_MONO = "Fira Code, monospace";
  function drawPanel(renderer, title) {
    const { width, height } = renderer;
    const compact = width < 480;
    const pad = compact ? 8 : 14;
    renderer.clear(COLORS.background);
    renderer.drawRoundedRect(pad, pad, width - 2 * pad, height - 2 * pad, 10, { fill: COLORS.panel, stroke: COLORS.panelBorder });
    renderer.drawLabel(title, pad + 10, pad + 16, { font: `bold ${compact ? 11 : 12}px ${FONT_UI}`, color: COLORS.title, align: "left" });
    return pad;
  }
  function drawDisc(renderer, x, y, radius, fill, { stroke = null, lineWidth = 2, dash = [] } = {}) {
    const { ctx } = renderer;
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 2 * Math.PI);
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.setLineDash(dash);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineWidth;
      ctx.stroke();
    }
    ctx.restore();
  }
  function drawQuark(renderer, x, y, radius, flavour, { anti = false, highlight = false } = {}) {
    drawDisc(renderer, x, y, radius, FLAVOUR_COLORS[flavour], {
      stroke: highlight ? COLORS.light : anti ? COLORS.light : null,
      lineWidth: highlight ? 4 : 2,
      dash: anti ? [5, 4] : []
    });
    renderer.drawLabel(flavour, x, y + 1, { font: `bold ${Math.round(radius * 0.95)}px ${FONT_MONO}`, color: COLORS.dark });
    if (anti) renderer.drawLine(x - radius * 0.32, y - radius * 0.58, x + radius * 0.32, y - radius * 0.58, COLORS.dark, 2.5);
  }

  // src/adapters/canvas/quark-plotter.js
  var QuarkPlotter = class {
    /** @param {import('./canvas-renderer.js').CanvasRenderer} renderer */
    constructor(renderer) {
      this.r = renderer;
    }
    render(snapshot) {
      const { width, height } = this.r;
      drawPanel(this.r, "\u0E04\u0E27\u0E32\u0E23\u0E4C\u0E01\u0E20\u0E32\u0E22\u0E43\u0E19\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04 (\u0E44\u0E21\u0E48\u0E15\u0E23\u0E07\u0E2A\u0E40\u0E01\u0E25)");
      const cx = width / 2;
      const cy = height / 2 - 8;
      const big = Math.min(width * 0.36, height * 0.34);
      const radius = big * 0.25;
      const three = snapshot.quarks.length === 3;
      const places = three ? [[0, -0.46], [-0.46, 0.34], [0.46, 0.34]].map(([x, y]) => [cx + x * big, cy + y * big]) : [[cx - big * 0.45, cy], [cx + big * 0.45, cy]];
      drawDisc(this.r, cx, cy, big, COLORS.body, { stroke: snapshot.missionDone ? COLORS.gluon : COLORS.bodyBorder, lineWidth: snapshot.missionDone ? 4 : 2 });
      places.forEach(([x, y], i) => {
        const [nx, ny] = places[(i + 1) % places.length];
        if (three || i === 0) this.r.drawLine(x, y, nx, ny, COLORS.gluon, 2.5, [6, 5]);
      });
      snapshot.quarks.forEach((quark2, i) => {
        const [x, y] = places[i];
        drawQuark(this.r, x, y, radius, quark2.flavour, { anti: quark2.anti });
        this.r.drawLabel(quark2.chargeText, x, y + radius + 12, { font: `bold 12px ${FONT_MONO}`, color: COLORS.light, bgColor: COLORS.panel });
      });
      this.r.drawLabel(snapshot.text.name, cx, height - 46, { font: `bold 15px ${FONT_UI}`, color: snapshot.hadron ? COLORS.selected : COLORS.tick });
      this.r.drawLabel(`\u0E1B\u0E23\u0E30\u0E08\u0E38\u0E23\u0E27\u0E21 ${snapshot.text.charge}`, cx, height - 26, { font: `bold 13px ${FONT_UI}`, color: COLORS.axis });
    }
  };

  // src/physics/quark-model.js
  function quarkChargeThirds({ flavour, anti = false }) {
    const item = getParticle(flavour);
    if (item.group !== "quark") throw new RangeError(`"${flavour}" is not a quark`);
    return anti ? -item.chargeThirds : item.chargeThirds;
  }
  function totalCharge(constituents) {
    if (!Array.isArray(constituents) || constituents.length === 0) throw new TypeError("constituents must be a non-empty array");
    return constituents.reduce((sum, item) => sum + quarkChargeThirds(item), 0) + 0;
  }
  var signature = (constituents) => constituents.map(({ flavour, anti = false }) => `${anti ? "~" : ""}${flavour}`).sort().join(" ");
  var HADRONS = Object.freeze([
    { id: "proton", nameTh: "\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19", symbol: "p", latex: "\\text{p}", content: ["u", "u", "d"] },
    { id: "neutron", nameTh: "\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19", symbol: "n", latex: "\\text{n}", content: ["u", "d", "d"] },
    { id: "antiproton", nameTh: "\u0E41\u0E2D\u0E19\u0E15\u0E34\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19", symbol: "p\u0304", latex: "\\bar{\\text{p}}", content: ["~u", "~u", "~d"] },
    { id: "antineutron", nameTh: "\u0E41\u0E2D\u0E19\u0E15\u0E34\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19", symbol: "n\u0304", latex: "\\bar{\\text{n}}", content: ["~u", "~d", "~d"] },
    { id: "pion-plus", nameTh: "\u0E44\u0E1E\u0E2D\u0E2D\u0E19\u0E1A\u0E27\u0E01", symbol: "\u03C0\u207A", latex: "\\pi^+", content: ["u", "~d"] },
    { id: "pion-minus", nameTh: "\u0E44\u0E1E\u0E2D\u0E2D\u0E19\u0E25\u0E1A", symbol: "\u03C0\u207B", latex: "\\pi^-", content: ["~u", "d"] }
  ].map((item) => Object.freeze({ ...item, content: Object.freeze([...item.content].sort()) })));
  function identifyHadron(constituents) {
    totalCharge(constituents);
    const wanted = signature(constituents);
    return HADRONS.find((item) => item.content.join(" ") === wanted) ?? null;
  }
  var BETA_STEPS = Object.freeze([
    { id: "neutron", quarks: ["u", "d", "d"], others: [] },
    { id: "w-emitted", quarks: ["u", "u", "d"], others: [{ id: "W-", chargeThirds: -3 }] },
    { id: "w-decays", quarks: ["u", "u", "d"], others: [{ id: "e-", chargeThirds: -3 }, { id: "anti-nu-e", chargeThirds: 0 }] }
  ].map((step) => Object.freeze({
    ...step,
    quarks: Object.freeze(step.quarks),
    others: Object.freeze(step.others.map(Object.freeze))
  })));
  var BETA_STEP_COUNT = BETA_STEPS.length;
  function betaDecayStep(index) {
    const step = BETA_STEPS[index];
    if (!step) throw new RangeError(`Beta decay has no step ${String(index)}`);
    const quarkThirds = totalCharge(step.quarks.map((flavour) => ({ flavour })));
    return Object.freeze({ ...step, quarkThirds, totalThirds: step.others.reduce((sum, item) => sum + item.chargeThirds, quarkThirds) });
  }
  function nucleusAtBetaStep(index, { A, Z }) {
    const step = betaDecayStep(index);
    const protons = Z + step.quarkThirds / 3;
    return Object.freeze({ A, Z: protons, N: A - protons, others: step.others, totalCharge: Z + step.totalThirds / 3 });
  }

  // src/application/charge-format.js
  var MINUS = "\u2212";
  function chargeText(thirds) {
    if (thirds === 0) return "0";
    const sign = thirds > 0 ? "+" : MINUS;
    const size = Math.abs(thirds);
    if (size % 3 === 0) return `${sign}${size === 3 ? "" : size / 3}e`;
    return `${sign}${size}/3 e`;
  }
  function chargeLatex(thirds) {
    if (thirds === 0) return "0";
    const sign = thirds > 0 ? "+" : "-";
    const size = Math.abs(thirds);
    if (size % 3 === 0) return `${sign}${size === 3 ? "" : size / 3}e`;
    return `${sign}\\tfrac{${size}}{3}e`;
  }

  // src/application/quark-explorer.js
  var FLAVOUR_CHOICES = Object.freeze(["u", "d", "s"].map((id) => Object.freeze({
    id,
    labelTh: `${getParticle(id).nameTh.replace("\u0E04\u0E27\u0E32\u0E23\u0E4C\u0E01", "")} (${id})`
  })));
  var MODES = Object.freeze({
    quarks: Object.freeze({ id: "quarks", labelTh: "3 \u0E04\u0E27\u0E32\u0E23\u0E4C\u0E01", anti: Object.freeze([false, false, false]) }),
    antiquarks: Object.freeze({ id: "antiquarks", labelTh: "3 \u0E41\u0E2D\u0E19\u0E15\u0E34\u0E04\u0E27\u0E32\u0E23\u0E4C\u0E01", anti: Object.freeze([true, true, true]) }),
    pair: Object.freeze({ id: "pair", labelTh: "\u0E04\u0E27\u0E32\u0E23\u0E4C\u0E01 + \u0E41\u0E2D\u0E19\u0E15\u0E34\u0E04\u0E27\u0E32\u0E23\u0E4C\u0E01", anti: Object.freeze([false, true]) })
  });
  var INITIAL = Object.freeze({ modeId: "quarks", slots: Object.freeze(["u", "d", "d"]) });
  var kindTh = (anti) => anti ? "\u0E41\u0E2D\u0E19\u0E15\u0E34\u0E04\u0E27\u0E32\u0E23\u0E4C\u0E01" : "\u0E04\u0E27\u0E32\u0E23\u0E4C\u0E01";
  function buildSnapshot({ modeId, slots }) {
    const mode = MODES[modeId];
    const constituents = mode.anti.map((anti, i) => ({ flavour: slots[i], anti }));
    const thirds = totalCharge(constituents);
    const hadron = identifyHadron(constituents);
    const quarks = constituents.map((item) => {
      const own = quarkChargeThirds(item);
      return Object.freeze({ ...item, chargeThirds: own, chargeText: chargeText(own) });
    });
    const listTh = quarks.map((item) => `${kindTh(item.anti)}${getParticle(item.flavour).nameTh.replace("\u0E04\u0E27\u0E32\u0E23\u0E4C\u0E01", "")}`).join(" + ");
    const sumText = `${quarks.map((item) => `(${chargeText(item.chargeThirds)})`).join(" + ")} = ${chargeText(thirds)}`;
    const missionDone = hadron?.id === "proton";
    const symbols = quarks.map((item) => item.anti ? `\\bar{\\text{${item.flavour}}}` : `\\text{${item.flavour}}`).join("");
    return Object.freeze({
      modeId,
      slots: Object.freeze([...slots]),
      slotKinds: Object.freeze(mode.anti.map(kindTh)),
      quarks: Object.freeze(quarks),
      hadron,
      missionDone,
      chargeThirds: thirds,
      equationLatex: `${symbols}:\\quad ${quarks.map((item) => `\\left(${chargeLatex(item.chargeThirds)}\\right)`).join(" + ")} = ${chargeLatex(thirds)}`,
      text: Object.freeze({
        name: hadron ? hadron.nameTh : "\u0E2B\u0E19\u0E31\u0E07\u0E2A\u0E37\u0E2D\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E01\u0E25\u0E48\u0E32\u0E27\u0E16\u0E36\u0E07",
        content: listTh,
        charge: chargeText(thirds),
        mission: missionDone ? "\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08: \u0E44\u0E14\u0E49\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19 (uud)" : "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08"
      }),
      summaryTh: `${listTh} \u0E1B\u0E23\u0E30\u0E08\u0E38\u0E23\u0E27\u0E21 ${sumText} ` + (hadron ? `\u0E04\u0E37\u0E2D${hadron.nameTh}` : "\u0E2B\u0E19\u0E31\u0E07\u0E2A\u0E37\u0E2D\u0E40\u0E23\u0E35\u0E22\u0E19\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E01\u0E25\u0E48\u0E32\u0E27\u0E16\u0E36\u0E07\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E17\u0E35\u0E48\u0E1B\u0E23\u0E30\u0E01\u0E2D\u0E1A\u0E14\u0E49\u0E27\u0E22\u0E0A\u0E38\u0E14\u0E19\u0E35\u0E49 \u0E08\u0E36\u0E07\u0E41\u0E2A\u0E14\u0E07\u0E40\u0E09\u0E1E\u0E32\u0E30\u0E1B\u0E23\u0E30\u0E08\u0E38") + (missionDone ? " \u0E20\u0E32\u0E23\u0E01\u0E34\u0E08\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08" : "")
    });
  }
  var QuarkExplorer = class {
    constructor({ plotter = null, onUpdate = null } = {}) {
      this.plotter = plotter;
      this.onUpdate = onUpdate;
      this._apply(INITIAL);
    }
    /** @param {'quarks'|'antiquarks'|'pair'} modeId */
    setMode(modeId) {
      if (!Object.hasOwn(MODES, modeId)) throw new RangeError(`Unknown mode: "${String(modeId)}"`);
      this._apply({ ...this.state, modeId });
    }
    /** Put a flavour into one slot. The third slot keeps its flavour while the pair mode hides it. */
    setSlot(index, flavour) {
      if (!FLAVOUR_CHOICES.some((choice) => choice.id === flavour)) throw new RangeError(`Unknown flavour: "${String(flavour)}"`);
      if (!Number.isInteger(index) || index < 0 || index >= MODES[this.state.modeId].anti.length) throw new RangeError(`Unknown slot: ${String(index)}`);
      this._apply({ ...this.state, slots: this.state.slots.map((old, i) => i === index ? flavour : old) });
    }
    reset() {
      this._apply(INITIAL);
    }
    getSnapshot() {
      return this.snapshot;
    }
    render() {
      this.plotter?.render?.(this.snapshot);
    }
    /** @private */
    _apply(state) {
      this.snapshot = buildSnapshot(state);
      this.state = state;
      this.render();
      this.onUpdate?.(this.snapshot);
    }
  };

  // src/adapters/ui/nuclide-picker.js
  var CHIP_CLASS = "inline-flex items-center gap-1.5 min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 cursor-pointer hover:bg-slate-50 has-[:checked]:border-cyan-600 has-[:checked]:bg-cyan-50 has-[:checked]:font-bold";
  function buildNuclidePicker(host, { name, choices, onSelect }) {
    const radios = choices.map((choice) => {
      const label = document.createElement("label");
      label.className = CHIP_CLASS;
      label.title = choice.nameTh;
      const radio = document.createElement("input");
      radio.type = "radio";
      radio.name = name;
      radio.value = choice.id;
      radio.className = "h-4 w-4 shrink-0 accent-cyan-600";
      radio.setAttribute("aria-label", choice.nameTh);
      radio.addEventListener("change", () => {
        if (radio.checked) onSelect(choice.id);
      });
      const symbol = document.createElement("span");
      symbol.className = "font-mono";
      if (choice.A !== null) {
        const massNumber = document.createElement("sup");
        massNumber.textContent = String(choice.A);
        symbol.append(massNumber);
      }
      symbol.append(choice.element);
      label.append(radio, symbol);
      if (choice.captionTh) {
        const caption = document.createElement("span");
        caption.className = "text-[11px] font-mono text-slate-600";
        caption.textContent = choice.captionTh;
        label.append(caption);
      }
      host.append(label);
      return radio;
    });
    return {
      select(id) {
        for (const radio of radios) radio.checked = radio.value === id;
      }
    };
  }

  // src/adapters/canvas/canvas-renderer.js
  var CanvasRenderer = class {
    /**
     * @param {HTMLCanvasElement} canvas
     */
    constructor(canvas) {
      if (!canvas || !(canvas instanceof HTMLCanvasElement)) {
        throw new Error("[CanvasRenderer] Valid HTMLCanvasElement is required");
      }
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.dpr = typeof window !== "undefined" && window.devicePixelRatio || 1;
      this.onResize = null;
      this.resize();
      this._handleResize = () => {
        this.resize();
        if (typeof this.onResize === "function") {
          this.onResize();
        }
      };
      if (typeof window !== "undefined") {
        window.addEventListener("resize", this._handleResize);
      }
      if (typeof ResizeObserver !== "undefined") {
        this._resizeObserver = new ResizeObserver((entries) => {
          for (const entry of entries) {
            const { width, height } = entry.contentRect;
            if (width > 0 && height > 0) {
              if (Math.abs(width - this.width) > 1 || Math.abs(height - this.height) > 1) {
                this.resize();
                if (typeof this.onResize === "function") {
                  this.onResize();
                }
              }
            }
          }
        });
        this._resizeObserver.observe(this.canvas);
      }
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      const width = Math.round(rect.width) || this.canvas.clientWidth || 800;
      const height = Math.round(rect.height) || this.canvas.clientHeight || 380;
      this.width = width;
      this.height = height;
      const targetWidth = Math.floor(width * this.dpr);
      const targetHeight = Math.floor(height * this.dpr);
      if (this.canvas.width !== targetWidth || this.canvas.height !== targetHeight) {
        this.canvas.width = targetWidth;
        this.canvas.height = targetHeight;
      }
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
    clear(bgColor = "#090D16") {
      this.ctx.fillStyle = bgColor;
      this.ctx.fillRect(0, 0, this.width, this.height);
    }
    drawLine(x1, y1, x2, y2, color = "#FFFFFF", lineWidth = 1, dash = []) {
      this.ctx.save();
      this.ctx.beginPath();
      this.ctx.strokeStyle = color;
      this.ctx.lineWidth = lineWidth;
      if (dash.length > 0) this.ctx.setLineDash(dash);
      this.ctx.moveTo(x1, y1);
      this.ctx.lineTo(x2, y2);
      this.ctx.stroke();
      this.ctx.restore();
    }
    drawArrow(x1, y1, x2, y2, color = "#3B82F6", lineWidth = 2, headSize = 7) {
      const angle = Math.atan2(y2 - y1, x2 - x1);
      this.ctx.save();
      this.ctx.beginPath();
      this.ctx.strokeStyle = color;
      this.ctx.fillStyle = color;
      this.ctx.lineWidth = lineWidth;
      this.ctx.moveTo(x1, y1);
      this.ctx.lineTo(x2, y2);
      this.ctx.stroke();
      this.ctx.beginPath();
      this.ctx.moveTo(x2, y2);
      this.ctx.lineTo(
        x2 - headSize * Math.cos(angle - Math.PI / 6),
        y2 - headSize * Math.sin(angle - Math.PI / 6)
      );
      this.ctx.lineTo(
        x2 - headSize * Math.cos(angle + Math.PI / 6),
        y2 - headSize * Math.sin(angle + Math.PI / 6)
      );
      this.ctx.closePath();
      this.ctx.fill();
      this.ctx.restore();
    }
    drawRoundedRect(x, y, w, h, r = 8, { fill = null, stroke = null, lineWidth = 1 } = {}) {
      const radius = Math.min(r, w / 2, h / 2);
      const ctx = this.ctx;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(x + radius, y);
      ctx.arcTo(x + w, y, x + w, y + h, radius);
      ctx.arcTo(x + w, y + h, x, y + h, radius);
      ctx.arcTo(x, y + h, x, y, radius);
      ctx.arcTo(x, y, x + w, y, radius);
      ctx.closePath();
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fill();
      }
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = lineWidth;
        ctx.stroke();
      }
      ctx.restore();
    }
    drawLabel(text, x, y, {
      font = "12px Prompt, Sarabun, sans-serif",
      color = "#F8FAFC",
      align = "center",
      bgColor = null,
      borderColor = null,
      padding = 4
    } = {}) {
      const ctx = this.ctx;
      ctx.save();
      ctx.font = font;
      ctx.textAlign = align;
      ctx.textBaseline = "middle";
      if (bgColor || borderColor) {
        const metrics = ctx.measureText(text);
        const textWidth = metrics.width;
        const textHeight = 14;
        let rectX = x - textWidth / 2 - padding;
        if (align === "left") rectX = x - padding;
        if (align === "right") rectX = x - textWidth - padding;
        this.drawRoundedRect(
          rectX,
          y - textHeight / 2 - padding / 2,
          textWidth + padding * 2,
          textHeight + padding,
          5,
          { fill: bgColor, stroke: borderColor, lineWidth: 1 }
        );
      }
      ctx.fillStyle = color;
      ctx.fillText(text, x, y);
      ctx.restore();
    }
    drawStackedLabel(lines, x, y, {
      font = "11px Prompt, Sarabun, sans-serif",
      color = "#F8FAFC",
      align = "center",
      lineHeight = 15,
      bgColor = null,
      padding = 4
    } = {}) {
      if (!lines || lines.length === 0) return;
      const ctx = this.ctx;
      ctx.save();
      ctx.font = font;
      ctx.textAlign = align;
      ctx.textBaseline = "middle";
      const totalHeight = lines.length * lineHeight;
      const startY = y - totalHeight / 2 + lineHeight / 2;
      if (bgColor) {
        let maxWidth = 0;
        for (const line of lines) {
          const w = ctx.measureText(line).width;
          if (w > maxWidth) maxWidth = w;
        }
        let rectX = x - maxWidth / 2 - padding;
        if (align === "left") rectX = x - padding;
        if (align === "right") rectX = x - maxWidth - padding;
        this.drawRoundedRect(
          rectX,
          y - totalHeight / 2 - padding / 2,
          maxWidth + padding * 2,
          totalHeight + padding,
          6,
          { fill: bgColor }
        );
      }
      ctx.fillStyle = color;
      lines.forEach((line, idx) => {
        ctx.fillText(line, x, startY + idx * lineHeight);
      });
      ctx.restore();
    }
    destroy() {
      if (typeof window !== "undefined") {
        window.removeEventListener("resize", this._handleResize);
      }
      if (this._resizeObserver) {
        this._resizeObserver.disconnect();
      }
    }
  };

  // src/adapters/ui/simulation-view.js
  function openCard(root, id, canvasLabel) {
    const host = root.getElementById(id);
    if (!host) return null;
    const find = (name) => host.querySelector(`#${id}-${name}`);
    const canvas = find("canvas");
    const description = find("description");
    let renderer = null;
    return {
      host,
      canvas,
      find,
      /**
       * Attach a click handler to a button of the card. When the click disables that button, the focus
       * moves to `fallback`, so a keyboard user does not lose their place.
       */
      onClick(name, handler, fallback = null) {
        const button = find(name);
        button.addEventListener("click", () => {
          handler();
          if (button.disabled && fallback) find(fallback).focus();
        });
      },
      /** Fill the read-outs, the status line and the name of the canvas. */
      showText(snapshot) {
        host.querySelectorAll("[data-value]").forEach((el3) => {
          el3.textContent = snapshot.text[el3.dataset.value];
        });
        if (description.textContent !== snapshot.summaryTh) description.textContent = snapshot.summaryTh;
        canvas.setAttribute("aria-label", `${canvasLabel}: ${snapshot.summaryTh}`);
      },
      /** @returns {object | null} The plotter, or null when the browser has no canvas: the text still works. */
      createPlotter(PlotterClass) {
        try {
          renderer = new CanvasRenderer(canvas);
          return new PlotterClass(renderer);
        } catch (err) {
          console.warn(`[${id}] Canvas is not available; showing text only.`, err);
          return null;
        }
      },
      /** Draw again whenever the canvas changes size. */
      redrawOnResize(explorer) {
        if (renderer) renderer.onResize = () => explorer.render();
      },
      /** An equation that is typeset again only when it changes, and once more when KaTeX has loaded. */
      createEquation() {
        const target = find("equation");
        let shown = "";
        if (typeof window !== "undefined" && document.readyState !== "complete") {
          window.addEventListener("load", () => KaTeXAdapter.render(shown, target, true));
        }
        return (latex) => {
          if (latex === shown) return;
          shown = latex;
          KaTeXAdapter.render(latex, target, true);
        };
      }
    };
  }

  // src/adapters/ui/quark-explorer-ui.js
  var QuarkExplorerUIAdapter = class {
    /** @returns {QuarkExplorer | null} The explorer, or null when `#sim01` is absent. */
    static init(root = document) {
      const card = openCard(root, "sim01", "\u0E20\u0E32\u0E1E\u0E04\u0E27\u0E32\u0E23\u0E4C\u0E01\u0E20\u0E32\u0E22\u0E43\u0E19\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04");
      if (!card) return null;
      const chip = ({ id, labelTh }) => ({ id, element: labelTh, A: null, nameTh: labelTh, captionTh: "" });
      const modePicker = buildNuclidePicker(card.find("mode"), {
        name: "sim01-mode",
        choices: Object.values(MODES).map(chip),
        onSelect: (id) => explorer.setMode(id)
      });
      const slotPickers = [0, 1, 2].map((index) => buildNuclidePicker(card.find(`slot-${index}`), {
        name: `sim01-slot-${index}`,
        choices: FLAVOUR_CHOICES.map(chip),
        onSelect: (id) => explorer.setSlot(index, id)
      }));
      const showEquation = card.createEquation();
      const onUpdate = (snapshot) => {
        modePicker.select(snapshot.modeId);
        slotPickers.forEach((picker, i) => {
          picker.select(snapshot.slots[i]);
          const kind = snapshot.slotKinds[i];
          card.find(`slot-${i}-field`).classList.toggle("hidden", kind === void 0);
          if (kind) card.find(`slot-${i}-label`).textContent = `\u0E0A\u0E48\u0E2D\u0E07\u0E17\u0E35\u0E48 ${i + 1}: ${kind}`;
        });
        showEquation(snapshot.equationLatex);
        card.showText(snapshot);
      };
      const explorer = new QuarkExplorer({ plotter: card.createPlotter(QuarkPlotter), onUpdate });
      card.redrawOnResize(explorer);
      card.onClick("reset", () => explorer.reset());
      return explorer;
    }
  };

  // src/adapters/canvas/beta-plotter.js
  var PARTICLES = Object.freeze({ "W-": "#f472b6", "e-": "#7dd3fc", "anti-nu-e": "#a3e635" });
  var PROTON = "#f87171";
  var NEUTRON = "#94a3b8";
  var BetaPlotter = class {
    /** @param {import('./canvas-renderer.js').CanvasRenderer} renderer */
    constructor(renderer) {
      this.r = renderer;
    }
    render(snapshot) {
      const { width, height } = this.r;
      drawPanel(this.r, snapshot.view === "quark" ? "\u0E04\u0E27\u0E32\u0E23\u0E4C\u0E01\u0E43\u0E19\u0E19\u0E34\u0E27\u0E04\u0E25\u0E35\u0E2D\u0E2D\u0E19 (\u0E44\u0E21\u0E48\u0E15\u0E23\u0E07\u0E2A\u0E40\u0E01\u0E25)" : "\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A (\u0E44\u0E21\u0E48\u0E15\u0E23\u0E07\u0E2A\u0E40\u0E01\u0E25)");
      const cx = width * 0.33;
      const cy = height * 0.5;
      const big = Math.min(width * 0.26, height * 0.27);
      if (snapshot.quarks) this._drawNucleon(snapshot, cx, cy, big);
      else this._drawNucleus(snapshot.nucleus, cx, cy, big);
      this.r.drawLabel(snapshot.nameTh, cx, cy + big + 22, { font: `bold 15px ${FONT_UI}`, color: COLORS.selected });
      this.r.drawLabel(snapshot.text.content, cx, cy + big + 42, { font: `12px ${FONT_UI}`, color: COLORS.axis });
      const angles = snapshot.others.length === 1 ? [0] : [-0.55, 0.55];
      snapshot.others.forEach((item, i) => {
        const from = [cx + big * 1.08 * Math.cos(angles[i]), cy + big * 1.08 * Math.sin(angles[i])];
        const x = width * 0.79;
        const y = cy + Math.tan(angles[i]) * (x - cx) * 0.62;
        const radius = Math.max(16, big * 0.22);
        const length = Math.hypot(x - from[0], y - from[1]);
        const cut = (radius + 6) / length;
        this.r.drawArrow(from[0], from[1], x - (x - from[0]) * cut, y - (y - from[1]) * cut, PARTICLES[item.id], 2.5, 9);
        drawDisc(this.r, x, y, radius, PARTICLES[item.id]);
        this._drawSymbol(item, x, y, radius);
        const lines = item.id === "anti-nu-e" ? ["\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19", "\u0E41\u0E2D\u0E19\u0E15\u0E34\u0E19\u0E34\u0E27\u0E17\u0E23\u0E34\u0E42\u0E19"] : item.id === "W-" ? ["\u0E14\u0E31\u0E1A\u0E40\u0E1A\u0E34\u0E25\u0E22\u0E39", "\u0E42\u0E1A\u0E0B\u0E2D\u0E19\u0E25\u0E1A"] : [item.nameTh];
        this.r.drawStackedLabel(lines, x, y + radius + 8 + lines.length * 8, { font: `bold 12px ${FONT_UI}`, color: COLORS.light });
      });
      this.r.drawLabel(`\u0E1B\u0E23\u0E30\u0E08\u0E38\u0E23\u0E27\u0E21: ${snapshot.text.total}`, width / 2, height - 26, { font: `bold 13px ${FONT_UI}`, color: COLORS.axis });
    }
    /** @private The antineutrino has a bar over ν and a small e. */
    _drawSymbol(item, x, y, radius) {
      const size = Math.round(radius * 0.85);
      const font = `bold ${size}px ${FONT_MONO}`;
      if (item.id !== "anti-nu-e") {
        this.r.drawLabel(item.symbol, x, y + 1, { font, color: COLORS.dark });
        return;
      }
      this.r.drawLabel("\u03BD", x - size * 0.2, y + 1, { font, color: COLORS.dark });
      this.r.drawLabel("e", x + size * 0.32, y + size * 0.3, { font: `bold ${Math.round(size * 0.65)}px ${FONT_MONO}`, color: COLORS.dark });
      this.r.drawLine(x - size * 0.5, y - size * 0.5, x + size * 0.1, y - size * 0.5, COLORS.dark, 2);
    }
    /** @private */
    _drawNucleon(snapshot, cx, cy, big) {
      drawDisc(this.r, cx, cy, big, COLORS.body, { stroke: COLORS.bodyBorder });
      const places = [[-0.44, 0.34], [0, -0.44], [0.44, 0.34]].map(([x, y]) => [cx + x * big, cy + y * big]);
      places.forEach(([x, y], i) => {
        const [nx, ny] = places[(i + 1) % 3];
        this.r.drawLine(x, y, nx, ny, COLORS.gluon, 2.5, [6, 5]);
      });
      snapshot.quarks.forEach((flavour, i) => drawQuark(this.r, ...places[i], big * 0.26, flavour, { highlight: i === snapshot.changedQuark }));
    }
    /** @private Protons and neutrons in rings around the centre; protons carry a plus sign. */
    _drawNucleus({ Z, A }, cx, cy, big) {
      const radius = big * 0.21;
      const rings = [[4, 0.3], [A - 4, 0.8]];
      const places = rings.flatMap(([count, distance2], ring) => Array.from({ length: count }, (_, i) => {
        const angle = 2 * Math.PI * (i + ring * 0.5) / count;
        return [cx + distance2 * big * Math.cos(angle), cy + distance2 * big * Math.sin(angle)];
      }));
      const order = [0, 2, 5, 7, 9, 11, 13, 1, 3, 4, 6, 8, 10, 12];
      const protons = new Set(order.slice(0, Z));
      places.forEach(([x, y], i) => {
        const proton = protons.has(i);
        drawDisc(this.r, x, y, radius, proton ? PROTON : NEUTRON, { stroke: COLORS.panel, lineWidth: 1.5 });
        this.r.drawLabel(proton ? "p" : "n", x, y + 1, { font: `bold ${Math.round(radius)}px ${FONT_MONO}`, color: COLORS.dark });
      });
    }
  };

  // src/application/beta-explorer.js
  var VIEWS = Object.freeze({
    quark: Object.freeze({ id: "quark", labelTh: "\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E04\u0E27\u0E32\u0E23\u0E4C\u0E01" }),
    nucleus: Object.freeze({ id: "nucleus", labelTh: "\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A (C-14)" })
  });
  var PARENT = Object.freeze({ A: 14, Z: 6 });
  var INITIAL2 = Object.freeze({ view: "quark", step: 0 });
  var OTHERS = Object.freeze({
    "W-": Object.freeze({ nameTh: "\u0E14\u0E31\u0E1A\u0E40\u0E1A\u0E34\u0E25\u0E22\u0E39\u0E42\u0E1A\u0E0B\u0E2D\u0E19\u0E25\u0E1A", latex: "\\text{W}^-", symbol: "W\u207B" }),
    "e-": Object.freeze({ nameTh: "\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19", latex: "\\text{e}^-", symbol: "e\u207B" }),
    "anti-nu-e": Object.freeze({ nameTh: "\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E41\u0E2D\u0E19\u0E15\u0E34\u0E19\u0E34\u0E27\u0E17\u0E23\u0E34\u0E42\u0E19", latex: "\\bar{\\nu}_{\\text{e}}", symbol: "\u03BD\u0304e" })
  });
  var EVENTS = Object.freeze([
    Object.freeze({ quark: "\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19\u0E1B\u0E23\u0E30\u0E01\u0E2D\u0E1A\u0E14\u0E49\u0E27\u0E22\u0E04\u0E27\u0E32\u0E23\u0E4C\u0E01\u0E2D\u0E31\u0E1E 1 \u0E15\u0E31\u0E27 \u0E41\u0E25\u0E30\u0E04\u0E27\u0E32\u0E23\u0E4C\u0E01\u0E14\u0E32\u0E27\u0E19\u0E4C 2 \u0E15\u0E31\u0E27", nucleus: "\u0E04\u0E32\u0E23\u0E4C\u0E1A\u0E2D\u0E19-14 \u0E21\u0E35\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19 6 \u0E15\u0E31\u0E27 \u0E41\u0E25\u0E30\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19 8 \u0E15\u0E31\u0E27" }),
    Object.freeze({
      quark: "\u0E41\u0E23\u0E07\u0E2D\u0E48\u0E2D\u0E19\u0E17\u0E33\u0E43\u0E2B\u0E49\u0E04\u0E27\u0E32\u0E23\u0E4C\u0E01\u0E14\u0E32\u0E27\u0E19\u0E4C 1 \u0E15\u0E31\u0E27\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E40\u0E1B\u0E47\u0E19\u0E04\u0E27\u0E32\u0E23\u0E4C\u0E01\u0E2D\u0E31\u0E1E \u0E41\u0E25\u0E30\u0E1B\u0E25\u0E48\u0E2D\u0E22\u0E14\u0E31\u0E1A\u0E40\u0E1A\u0E34\u0E25\u0E22\u0E39\u0E42\u0E1A\u0E0B\u0E2D\u0E19\u0E25\u0E1A \u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19\u0E08\u0E36\u0E07\u0E01\u0E25\u0E32\u0E22\u0E40\u0E1B\u0E47\u0E19\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19",
      nucleus: "\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19 1 \u0E15\u0E31\u0E27\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E40\u0E1B\u0E47\u0E19\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19 \u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E08\u0E36\u0E07\u0E01\u0E25\u0E32\u0E22\u0E40\u0E1B\u0E47\u0E19\u0E44\u0E19\u0E42\u0E15\u0E23\u0E40\u0E08\u0E19-14 \u0E41\u0E25\u0E30\u0E21\u0E35\u0E14\u0E31\u0E1A\u0E40\u0E1A\u0E34\u0E25\u0E22\u0E39\u0E42\u0E1A\u0E0B\u0E2D\u0E19\u0E25\u0E1A\u0E2D\u0E2D\u0E01\u0E21\u0E32"
    }),
    Object.freeze({
      quark: "\u0E14\u0E31\u0E1A\u0E40\u0E1A\u0E34\u0E25\u0E22\u0E39\u0E42\u0E1A\u0E0B\u0E2D\u0E19\u0E25\u0E1A\u0E2A\u0E25\u0E32\u0E22\u0E40\u0E1B\u0E47\u0E19\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E41\u0E25\u0E30\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E41\u0E2D\u0E19\u0E15\u0E34\u0E19\u0E34\u0E27\u0E17\u0E23\u0E34\u0E42\u0E19",
      nucleus: "\u0E14\u0E31\u0E1A\u0E40\u0E1A\u0E34\u0E25\u0E22\u0E39\u0E42\u0E1A\u0E0B\u0E2D\u0E19\u0E25\u0E1A\u0E2A\u0E25\u0E32\u0E22\u0E40\u0E1B\u0E47\u0E19\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19 (\u0E23\u0E31\u0E07\u0E2A\u0E35\u0E1A\u0E35\u0E15\u0E32) \u0E41\u0E25\u0E30\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E41\u0E2D\u0E19\u0E15\u0E34\u0E19\u0E34\u0E27\u0E17\u0E23\u0E34\u0E42\u0E19"
    })
  ]);
  function describe(view, index) {
    if (view === "quark") {
      const step = betaDecayStep(index);
      return {
        quarks: step.quarks,
        nucleus: null,
        others: step.others,
        mainThirds: step.quarkThirds,
        totalThirds: step.totalThirds,
        nameTh: step.quarkThirds === 0 ? "\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19" : "\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19",
        mainLatex: `\\text{${step.quarks.join("")}}`,
        content: step.quarks.join(" ")
      };
    }
    const nucleus = nucleusAtBetaStep(index, PARENT);
    return {
      quarks: null,
      nucleus,
      others: nucleus.others,
      mainThirds: nucleus.Z * 3,
      totalThirds: nucleus.totalCharge * 3,
      nameTh: `${elementOf(nucleus.Z).nameTh}-${nucleus.A}`,
      mainLatex: nucleusLatex(nucleus),
      content: `\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19 ${nucleus.Z} \u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19 ${nucleus.N}`
    };
  }
  function buildSnapshot2({ view, step }) {
    const now = describe(view, step);
    const start2 = describe(view, 0);
    const others = now.others.map((item) => Object.freeze({ ...item, ...OTHERS[item.id] }));
    const terms = [now.mainThirds, ...others.map((item) => item.chargeThirds)];
    const sum = terms.length === 1 ? chargeText(now.totalThirds) : `${terms.map((t) => `(${chargeText(t)})`).join(" + ")} = ${chargeText(now.totalThirds)}`;
    const eventTh = EVENTS[step][view];
    return Object.freeze({
      view,
      step,
      isFirst: step === 0,
      isLast: step === BETA_STEP_COUNT - 1,
      quarks: now.quarks,
      /** Index of the quark that has changed, or null before the change. */
      changedQuark: view === "quark" && step > 0 ? start2.quarks.findIndex((flavour, i) => flavour !== now.quarks[i]) : null,
      nucleus: now.nucleus,
      nameTh: now.nameTh,
      others: Object.freeze(others),
      totalThirds: now.totalThirds,
      equationLatex: step === 0 ? now.mainLatex : `${start2.mainLatex} \\rightarrow ${[now.mainLatex, ...others.map((item) => item.latex)].join(" + ")}`,
      text: Object.freeze({
        step: `${step + 1} \u0E08\u0E32\u0E01 ${BETA_STEP_COUNT}`,
        name: now.nameTh,
        content: now.content,
        others: others.length === 0 ? "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E21\u0E35" : others.map((item) => item.nameTh).join(" \u0E41\u0E25\u0E30 "),
        total: sum
      }),
      summaryTh: `\u0E02\u0E31\u0E49\u0E19\u0E17\u0E35\u0E48 ${step + 1} \u0E08\u0E32\u0E01 ${BETA_STEP_COUNT}: ${eventTh} \u0E1B\u0E23\u0E30\u0E08\u0E38\u0E23\u0E27\u0E21 ${chargeText(now.totalThirds)} \u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E19\u0E17\u0E38\u0E01\u0E02\u0E31\u0E49\u0E19`
    });
  }
  var BetaExplorer = class {
    constructor({ plotter = null, onUpdate = null } = {}) {
      this.plotter = plotter;
      this.onUpdate = onUpdate;
      this._apply(INITIAL2);
    }
    /** @param {'quark'|'nucleus'} view - The step stays the same. */
    setView(view) {
      if (!Object.hasOwn(VIEWS, view)) throw new RangeError(`Unknown view: "${String(view)}"`);
      this._apply({ ...this.state, view });
    }
    next() {
      if (this.state.step < BETA_STEP_COUNT - 1) this._apply({ ...this.state, step: this.state.step + 1 });
    }
    previous() {
      if (this.state.step > 0) this._apply({ ...this.state, step: this.state.step - 1 });
    }
    reset() {
      this._apply(INITIAL2);
    }
    getSnapshot() {
      return this.snapshot;
    }
    render() {
      this.plotter?.render?.(this.snapshot);
    }
    /** @private */
    _apply(state) {
      this.snapshot = buildSnapshot2(state);
      this.state = state;
      this.render();
      this.onUpdate?.(this.snapshot);
    }
  };

  // src/adapters/ui/beta-explorer-ui.js
  var BetaExplorerUIAdapter = class {
    /** @returns {BetaExplorer | null} The explorer, or null when `#sim02` is absent. */
    static init(root = document) {
      const card = openCard(root, "sim02", "\u0E20\u0E32\u0E1E\u0E01\u0E32\u0E23\u0E2A\u0E25\u0E32\u0E22\u0E43\u0E2B\u0E49\u0E1A\u0E35\u0E15\u0E32\u0E25\u0E1A");
      if (!card) return null;
      const viewPicker = buildNuclidePicker(card.find("view"), {
        name: "sim02-view",
        choices: Object.values(VIEWS).map(({ id, labelTh }) => ({ id, element: labelTh, A: null, nameTh: labelTh, captionTh: "" })),
        onSelect: (id) => explorer.setView(id)
      });
      const showEquation = card.createEquation();
      const onUpdate = (snapshot) => {
        viewPicker.select(snapshot.view);
        card.find("previous").disabled = snapshot.isFirst;
        card.find("next").disabled = snapshot.isLast;
        showEquation(snapshot.equationLatex);
        card.showText(snapshot);
      };
      const explorer = new BetaExplorer({ plotter: card.createPlotter(BetaPlotter), onUpdate });
      card.redrawOnResize(explorer);
      card.onClick("previous", () => explorer.previous(), "next");
      card.onClick("next", () => explorer.next(), "previous");
      card.onClick("reset", () => explorer.reset());
      return explorer;
    }
  };

  // src/adapters/canvas/pet-plotter.js
  var DETECTORS = 36;
  var PetPlotter = class {
    /** @param {import('./canvas-renderer.js').CanvasRenderer} renderer */
    constructor(renderer) {
      this.r = renderer;
    }
    /** @private The y axis of the ring points up, that of the canvas points down. */
    _frame() {
      const { width, height } = this.r;
      return { cx: width / 2, cy: height / 2 + 8, radius: Math.min(width, height - 60) / 2 - 24 };
    }
    toRing(px, py) {
      const { cx, cy, radius } = this._frame();
      return { x: (px - cx) / radius, y: (cy - py) / radius };
    }
    render(snapshot) {
      drawPanel(this.r, "\u0E27\u0E07\u0E41\u0E2B\u0E27\u0E19\u0E2B\u0E31\u0E27\u0E27\u0E31\u0E14 \u0E21\u0E2D\u0E07\u0E15\u0E32\u0E21\u0E41\u0E19\u0E27\u0E41\u0E01\u0E19");
      const { cx, cy, radius } = this._frame();
      const at = ({ x, y }) => [cx + x * radius, cy - y * radius];
      drawDisc(this.r, cx, cy, radius, COLORS.background, { stroke: COLORS.bodyBorder, lineWidth: 1 });
      const hit = /* @__PURE__ */ new Set();
      for (const { a, b } of snapshot.lines) {
        this.r.drawLine(...at(a), ...at(b), COLORS.photon, snapshot.count > 20 ? 1 : 1.6);
        for (const end of [a, b]) hit.add((Math.round(Math.atan2(end.y, end.x) / (2 * Math.PI) * DETECTORS) % DETECTORS + DETECTORS) % DETECTORS);
      }
      for (let i = 0; i < DETECTORS; i += 1) {
        const angle = 2 * Math.PI * i / DETECTORS;
        const [x, y] = [cx + (radius + 10) * Math.cos(angle), cy - (radius + 10) * Math.sin(angle)];
        drawDisc(this.r, x, y, Math.min(7, radius * 0.06), hit.has(i) ? COLORS.photon : COLORS.body, { stroke: COLORS.tick, lineWidth: 1 });
      }
      if (snapshot.revealed) {
        const [x, y] = at(snapshot.source);
        drawDisc(this.r, x, y, 8, COLORS.source, { stroke: COLORS.light, lineWidth: 2 });
        this.r.drawLabel("\u0E15\u0E33\u0E41\u0E2B\u0E19\u0E48\u0E07\u0E08\u0E23\u0E34\u0E07", x, y - 20, { font: `bold 12px ${FONT_UI}`, color: COLORS.light, bgColor: COLORS.panel });
      }
      const [gx, gy] = at(snapshot.guess);
      this.r.drawLine(gx - 13, gy, gx + 13, gy, COLORS.selected, 3);
      this.r.drawLine(gx, gy - 13, gx, gy + 13, COLORS.selected, 3);
      this.r.drawLabel("\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E2B\u0E21\u0E32\u0E22\u0E02\u0E2D\u0E07\u0E04\u0E38\u0E13", gx, gy + 24, { font: `bold 12px ${FONT_UI}`, color: COLORS.selected, bgColor: COLORS.panel });
    }
  };

  // src/physics/pet-geometry.js
  function requireInside(point) {
    requireFiniteNumber(point?.x, "x");
    requireFiniteNumber(point?.y, "y");
    if (Math.hypot(point.x, point.y) >= 1) throw new RangeError("the point must lie inside the detector ring");
    return point;
  }
  function photonPair(source, angle) {
    const { x, y } = requireInside(source);
    requireFiniteNumber(angle, "angle");
    const ux = Math.cos(angle);
    const uy = Math.sin(angle);
    const along = x * ux + y * uy;
    const root = Math.sqrt(along * along - (x * x + y * y - 1));
    const at = (t) => Object.freeze({ x: x + t * ux, y: y + t * uy });
    return Object.freeze({ a: at(-along + root), b: at(-along - root) });
  }
  var distance = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);

  // src/application/pet-explorer.js
  var MAX_ANNIHILATIONS = 60;
  var MIN_LINES_TO_REVEAL = 2;
  var HIT_DISTANCE = 0.08;
  var FIRST_SEED = 1;
  function sourceOf(seed) {
    const random = createSeededRandom(hashSeed(seed, "pet-source", 0));
    const radius = 0.2 + 0.5 * random();
    const angle = 2 * Math.PI * random();
    return Object.freeze({ x: radius * Math.cos(angle), y: radius * Math.sin(angle) });
  }
  function lineOf(seed, index) {
    const random = createSeededRandom(hashSeed(seed, "pet-line", index));
    return photonPair(sourceOf(seed), Math.PI * random());
  }
  var percent = (value) => `\u0E23\u0E49\u0E2D\u0E22\u0E25\u0E30 ${Math.round(value * 100)}`;
  function buildSnapshot3({ seed, count, guess, revealed }) {
    const source = sourceOf(seed);
    const error = revealed ? distance(guess, source) : null;
    const hit = revealed && error <= HIT_DISTANCE;
    return Object.freeze({
      round: seed,
      count,
      lines: Object.freeze(Array.from({ length: count }, (_, i) => lineOf(seed, i))),
      guess,
      revealed,
      /** The hidden point is only handed out after it has been revealed. */
      source: revealed ? source : null,
      canReveal: count >= MIN_LINES_TO_REVEAL && !revealed,
      canAdd: count < MAX_ANNIHILATIONS,
      hit,
      text: Object.freeze({
        count: `${count} \u0E04\u0E23\u0E31\u0E49\u0E07`,
        photons: `${2 * count} \u0E42\u0E1F\u0E15\u0E2D\u0E19`,
        error: revealed ? `${percent(error)} \u0E02\u0E2D\u0E07\u0E23\u0E31\u0E28\u0E21\u0E35\u0E27\u0E07\u0E41\u0E2B\u0E27\u0E19` : "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E40\u0E09\u0E25\u0E22",
        result: !revealed ? "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E40\u0E09\u0E25\u0E22" : hit ? "\u0E15\u0E23\u0E07\u0E15\u0E33\u0E41\u0E2B\u0E19\u0E48\u0E07" : "\u0E22\u0E31\u0E07\u0E04\u0E25\u0E32\u0E14\u0E40\u0E04\u0E25\u0E37\u0E48\u0E2D\u0E19"
      }),
      summaryTh: count === 0 ? "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E21\u0E35\u0E01\u0E32\u0E23\u0E1B\u0E23\u0E30\u0E25\u0E31\u0E22 \u0E01\u0E14\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E01\u0E32\u0E23\u0E1B\u0E23\u0E30\u0E25\u0E31\u0E22\u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E14\u0E39\u0E41\u0E19\u0E27\u0E02\u0E2D\u0E07\u0E2B\u0E31\u0E27\u0E27\u0E31\u0E14\u0E04\u0E39\u0E48\u0E41\u0E23\u0E01" : count === 1 ? "\u0E21\u0E35 1 \u0E41\u0E19\u0E27 \u0E17\u0E23\u0E32\u0E1A\u0E40\u0E1E\u0E35\u0E22\u0E07\u0E27\u0E48\u0E32\u0E15\u0E33\u0E41\u0E2B\u0E19\u0E48\u0E07\u0E2D\u0E22\u0E39\u0E48\u0E17\u0E35\u0E48\u0E43\u0E14\u0E17\u0E35\u0E48\u0E2B\u0E19\u0E36\u0E48\u0E07\u0E1A\u0E19\u0E41\u0E19\u0E27\u0E19\u0E35\u0E49 \u0E15\u0E49\u0E2D\u0E07\u0E21\u0E35\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E19\u0E49\u0E2D\u0E22 2 \u0E41\u0E19\u0E27\u0E08\u0E36\u0E07\u0E21\u0E35\u0E08\u0E38\u0E14\u0E15\u0E31\u0E14" : !revealed ? `\u0E21\u0E35 ${count} \u0E41\u0E19\u0E27 \u0E17\u0E38\u0E01\u0E41\u0E19\u0E27\u0E15\u0E31\u0E14\u0E01\u0E31\u0E19\u0E17\u0E35\u0E48\u0E08\u0E38\u0E14\u0E40\u0E14\u0E35\u0E22\u0E27 \u0E40\u0E25\u0E37\u0E48\u0E2D\u0E19\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E2B\u0E21\u0E32\u0E22\u0E44\u0E1B\u0E17\u0E35\u0E48\u0E08\u0E38\u0E14\u0E15\u0E31\u0E14\u0E41\u0E25\u0E49\u0E27\u0E01\u0E14\u0E40\u0E09\u0E25\u0E22` : `\u0E15\u0E33\u0E41\u0E2B\u0E19\u0E48\u0E07\u0E17\u0E35\u0E48\u0E1B\u0E23\u0E30\u0E25\u0E31\u0E22\u0E2D\u0E22\u0E39\u0E48\u0E17\u0E35\u0E48\u0E08\u0E38\u0E14\u0E15\u0E31\u0E14\u0E02\u0E2D\u0E07\u0E17\u0E31\u0E49\u0E07 ${count} \u0E41\u0E19\u0E27 \u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E2B\u0E21\u0E32\u0E22\u0E02\u0E2D\u0E07\u0E04\u0E38\u0E13\u0E2B\u0E48\u0E32\u0E07\u0E08\u0E32\u0E01\u0E15\u0E33\u0E41\u0E2B\u0E19\u0E48\u0E07\u0E08\u0E23\u0E34\u0E07${percent(error)} \u0E02\u0E2D\u0E07\u0E23\u0E31\u0E28\u0E21\u0E35\u0E27\u0E07\u0E41\u0E2B\u0E27\u0E19 ${hit ? "\u0E16\u0E37\u0E2D\u0E27\u0E48\u0E32\u0E15\u0E23\u0E07\u0E15\u0E33\u0E41\u0E2B\u0E19\u0E48\u0E07" : "\u0E25\u0E2D\u0E07\u0E08\u0E38\u0E14\u0E43\u0E2B\u0E21\u0E48\u0E2D\u0E35\u0E01\u0E04\u0E23\u0E31\u0E49\u0E07"}`
    });
  }
  var start = (seed) => ({ seed, count: 0, guess: Object.freeze({ x: 0, y: 0 }), revealed: false });
  var PetExplorer = class {
    constructor({ plotter = null, onUpdate = null } = {}) {
      this.plotter = plotter;
      this.onUpdate = onUpdate;
      this._apply(start(FIRST_SEED));
    }
    /** @param {number} [amount=1] - Annihilations to add; the total stops at MAX_ANNIHILATIONS. */
    add(amount = 1) {
      if (!Number.isInteger(amount) || amount < 1) throw new RangeError("amount must be a positive integer");
      this._apply({ ...this.state, count: Math.min(MAX_ANNIHILATIONS, this.state.count + amount) });
    }
    /** Move the learner's marker; a point outside the ring is pulled back to just inside it. */
    setGuess({ x, y }) {
      if (!Number.isFinite(x) || !Number.isFinite(y)) throw new TypeError("the guess needs finite x and y");
      if (this.state.revealed) return;
      const size = Math.hypot(x, y);
      const scale = size > 0.95 ? 0.95 / size : 1;
      this._apply({ ...this.state, guess: Object.freeze({ x: x * scale, y: y * scale }) });
    }
    reveal() {
      if (this.snapshot.canReveal) this._apply({ ...this.state, revealed: true });
    }
    /** A new hidden point. */
    nextRound() {
      this._apply(start(this.state.seed + 1));
    }
    reset() {
      this._apply(start(FIRST_SEED));
    }
    getSnapshot() {
      return this.snapshot;
    }
    render() {
      this.plotter?.render?.(this.snapshot);
    }
    /** @private */
    _apply(state) {
      this.snapshot = buildSnapshot3(state);
      this.state = state;
      this.render();
      this.onUpdate?.(this.snapshot);
    }
  };

  // src/adapters/ui/pet-explorer-ui.js
  var PetExplorerUIAdapter = class {
    /** @returns {PetExplorer | null} The explorer, or null when `#sim03` is absent. */
    static init(root = document) {
      const card = openCard(root, "sim03", "\u0E20\u0E32\u0E1E\u0E27\u0E07\u0E41\u0E2B\u0E27\u0E19\u0E2B\u0E31\u0E27\u0E27\u0E31\u0E14\u0E02\u0E2D\u0E07\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07 PET");
      if (!card) return null;
      const sliders = { x: card.find("x"), y: card.find("y") };
      const onUpdate = (snapshot) => {
        for (const axis of ["x", "y"]) {
          const percent2 = Math.round(snapshot.guess[axis] * 100);
          sliders[axis].value = String(percent2);
          sliders[axis].disabled = snapshot.revealed;
          card.find(`${axis}-label`).textContent = String(percent2).replace("-", "\u2212");
        }
        card.find("add").disabled = !snapshot.canAdd;
        card.find("add-ten").disabled = !snapshot.canAdd;
        card.find("reveal").disabled = !snapshot.canReveal;
        card.showText(snapshot);
      };
      const plotter = card.createPlotter(PetPlotter);
      const explorer = new PetExplorer({ plotter, onUpdate });
      card.redrawOnResize(explorer);
      const moveBySliders = () => explorer.setGuess({ x: Number(sliders.x.value) / 100, y: Number(sliders.y.value) / 100 });
      sliders.x.addEventListener("input", moveBySliders);
      sliders.y.addEventListener("input", moveBySliders);
      if (plotter) {
        card.canvas.addEventListener("click", (event) => {
          const box = card.canvas.getBoundingClientRect();
          explorer.setGuess(plotter.toRing(event.clientX - box.left, event.clientY - box.top));
        });
      }
      card.onClick("add", () => explorer.add(1), "reveal");
      card.onClick("add-ten", () => explorer.add(10), "reveal");
      card.onClick("reveal", () => explorer.reveal(), "new");
      card.onClick("new", () => explorer.nextRound());
      card.onClick("reset", () => explorer.reset());
      return explorer;
    }
  };

  // src/adapters/canvas/particle-plotter.js
  var DECADES = Object.freeze(["0.1", "1", "10", "100", "1 GeV", "10 GeV", "100 GeV", "1000 GeV"]);
  var ParticlePlotter = class {
    /** @param {import('./canvas-renderer.js').CanvasRenderer} renderer */
    constructor(renderer) {
      this.r = renderer;
    }
    render(snapshot) {
      const { width, height } = this.r;
      const compact = width < 480;
      const pad = drawPanel(this.r, "\u0E21\u0E27\u0E25 (MeV/c\xB2) \u0E2A\u0E40\u0E01\u0E25\u0E25\u0E2D\u0E01\u0E32\u0E23\u0E34\u0E17\u0E36\u0E21");
      const left = pad + 40;
      const right = width - pad - (compact ? 78 : 96);
      const top = pad + 32;
      const bottom = height - pad - 24;
      const every = compact ? 3 : 1;
      DECADES.forEach((label, i) => {
        const x = left + (right - left) * i / (DECADES.length - 1);
        this.r.drawLine(x, top, x, bottom, "rgba(148, 163, 184, 0.18)", 1);
        if (i % every === 0) this.r.drawLabel(label, x, bottom + 12, { font: `${compact ? 9 : 10}px ${FONT_MONO}`, color: COLORS.tick });
      });
      const slot = (bottom - top) / snapshot.bars.length;
      snapshot.bars.forEach((bar, i) => {
        const y = top + i * slot + slot / 2;
        const chosen = bar.id === snapshot.particleId;
        const bold = chosen ? "bold " : "";
        const length = bar.fraction === null ? 0 : bar.fraction * (right - left);
        const thickness = Math.min(15, slot * 0.7);
        if (length > 0) this.r.drawRoundedRect(left, y - thickness / 2, length, thickness, 3, { fill: GROUP_COLORS[bar.group], stroke: chosen ? COLORS.light : null, lineWidth: 2.5 });
        this.r.drawLabel(bar.symbol, left - 8, y, { font: `${bold}${compact ? 12 : 13}px ${FONT_MONO}`, color: chosen ? COLORS.selected : COLORS.axis, align: "right" });
        this.r.drawLabel(bar.valueText, left + length + 6, y, { font: `${bold}${compact ? 10 : 11}px ${FONT_UI}`, color: chosen ? COLORS.selected : COLORS.tick, align: "left" });
      });
      this.r.drawLine(left, top, left, bottom, COLORS.axis, 1.2);
    }
  };

  // src/application/particle-explorer.js
  var AXIS = Object.freeze({ minLog: -1, maxLog: 6 });
  var DEFAULT_PARTICLE_ID = "e";
  var PARTICLE_CHOICES = Object.freeze(ELEMENTARY_PARTICLES.map((item) => Object.freeze({
    id: item.id,
    group: item.group,
    symbol: item.symbol,
    nameTh: item.nameTh
  })));
  var axisFraction = (massMeV) => (Math.log10(massMeV) - AXIS.minLog) / (AXIS.maxLog - AXIS.minLog);
  var BARS = Object.freeze(ELEMENTARY_PARTICLES.map((item) => Object.freeze({
    id: item.id,
    group: item.group,
    symbol: item.symbol,
    fraction: item.massMeV > 0 ? axisFraction(item.massMeV) : null,
    valueText: item.massLimitMeV !== null ? "\u0E02\u0E35\u0E14\u0E08\u0E33\u0E01\u0E31\u0E14\u0E1A\u0E19" : item.massMeV === 0 ? "\u0E21\u0E27\u0E25 0" : item.massLabel.replace("/c\xB2", "")
  })));
  function forcesText(item) {
    if (item.carries) return `\u0E40\u0E1B\u0E47\u0E19\u0E2A\u0E37\u0E48\u0E2D\u0E02\u0E2D\u0E07${FORCES[item.carries].nameTh}`;
    if (item.group === "higgs") return "\u0E40\u0E01\u0E35\u0E48\u0E22\u0E27\u0E02\u0E49\u0E2D\u0E07\u0E01\u0E31\u0E1A\u0E01\u0E32\u0E23\u0E17\u0E33\u0E43\u0E2B\u0E49\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E21\u0E39\u0E25\u0E10\u0E32\u0E19\u0E21\u0E35\u0E21\u0E27\u0E25";
    return item.feels.map((id) => FORCES[id].nameTh).join(", ");
  }
  function buildSnapshot4({ particleId }) {
    const item = getParticle(particleId);
    const { groupTh, nameTh: subgroupTh } = GROUPS[item.group];
    const measured = item.massMeV !== null && item.massMeV > 0;
    const charge = item.bothSigns ? `${chargeText(item.chargeThirds)} \u0E2B\u0E23\u0E37\u0E2D ${chargeText(-item.chargeThirds)}` : chargeText(item.chargeThirds);
    return Object.freeze({
      particleId,
      bars: BARS,
      text: Object.freeze({
        name: `${item.nameTh} (${item.symbol})`,
        group: groupTh === subgroupTh ? groupTh : `${groupTh}: ${subgroupTh}`,
        charge,
        mass: item.massLabel,
        massKg: measured ? `${formatSignificant(massKgFromMeV(item.massMeV), 3)} kg` : item.massMeV === 0 ? "0" : "\u0E22\u0E31\u0E07\u0E27\u0E31\u0E14\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49",
        ratio: measured ? `${formatSignificant(item.massMeV / massOf("e"), 3)} \u0E40\u0E17\u0E48\u0E32` : item.massMeV === 0 ? "\u0E44\u0E21\u0E48\u0E21\u0E35\u0E21\u0E27\u0E25" : "\u0E22\u0E31\u0E07\u0E27\u0E31\u0E14\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49",
        forces: forcesText(item),
        source: item.source
      }),
      summaryTh: `${item.nameTh} \u0E40\u0E1B\u0E47\u0E19${groupTh}${groupTh === subgroupTh ? "" : `\u0E01\u0E25\u0E38\u0E48\u0E21${subgroupTh}`} \u0E1B\u0E23\u0E30\u0E08\u0E38 ${charge} \u0E21\u0E27\u0E25 ${item.massLabel} ` + (item.group === "quark" || item.group === "lepton" ? `\u0E23\u0E31\u0E1A\u0E23\u0E39\u0E49${forcesText(item)}` : forcesText(item))
    });
  }
  var ParticleExplorer = class {
    constructor({ plotter = null, onUpdate = null } = {}) {
      this.plotter = plotter;
      this.onUpdate = onUpdate;
      this._apply({ particleId: DEFAULT_PARTICLE_ID });
    }
    /** @param {string} particleId - An id of `PARTICLE_CHOICES`. */
    select(particleId) {
      if (!PARTICLE_CHOICES.some((choice) => choice.id === particleId)) throw new RangeError(`Unknown particle: "${String(particleId)}"`);
      this._apply({ particleId });
    }
    reset() {
      this._apply({ particleId: DEFAULT_PARTICLE_ID });
    }
    getSnapshot() {
      return this.snapshot;
    }
    render() {
      this.plotter?.render?.(this.snapshot);
    }
    /** @private */
    _apply(state) {
      this.snapshot = buildSnapshot4(state);
      this.state = state;
      this.render();
      this.onUpdate?.(this.snapshot);
    }
  };

  // src/adapters/ui/particle-explorer-ui.js
  var ParticleExplorerUIAdapter = class {
    /** @returns {ParticleExplorer | null} The explorer, or null when `#info01` is absent. */
    static init(root = document) {
      const card = openCard(root, "info01", "\u0E01\u0E23\u0E32\u0E1F\u0E21\u0E27\u0E25\u0E02\u0E2D\u0E07\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E21\u0E39\u0E25\u0E10\u0E32\u0E19");
      if (!card) return null;
      const pickers = ["quark", "lepton", "carrier", "higgs"].map((group) => buildNuclidePicker(card.find(group), {
        name: "info01-particle",
        choices: PARTICLE_CHOICES.filter((choice) => choice.group === group).map((choice) => ({ id: choice.id, element: choice.symbol, A: null, nameTh: `${choice.symbol} ${choice.nameTh}`, captionTh: choice.nameTh })),
        onSelect: (id) => explorer.select(id)
      }));
      const onUpdate = (snapshot) => {
        for (const picker of pickers) picker.select(snapshot.particleId);
        card.showText(snapshot);
      };
      const explorer = new ParticleExplorer({ plotter: card.createPlotter(ParticlePlotter), onUpdate });
      card.redrawOnResize(explorer);
      card.onClick("reset", () => explorer.reset());
      return explorer;
    }
  };

  // src/main.js
  setupErrorBoundary();
  document.addEventListener("DOMContentLoaded", () => {
    console.log(`[Physics Portal] Initializing ${APP_CONFIG.appName} v${APP_CONFIG.version} (${APP_CONFIG.standardVersion})`);
    console.log(`[Physics Constants] e = ${ELEMENTARY_CHARGE_C} C, c = ${SPEED_OF_LIGHT} m/s`);
    verifyKaTeXLoaded();
    try {
      WorkedExamplesUIAdapter.renderAll(document);
      TabNavigatorAdapter.init();
      renderAllMathFormulas();
      ScrollRegionsAdapter.init();
      const { simulations, practice, exam } = APP_CONFIG.features;
      if (simulations.available) {
        initIsolated("SIM01 quarks", () => QuarkExplorerUIAdapter.init(document));
        initIsolated("SIM02 beta decay", () => BetaExplorerUIAdapter.init(document));
        initIsolated("SIM03 PET", () => PetExplorerUIAdapter.init(document));
        initIsolated("INFO01 Standard Model", () => ParticleExplorerUIAdapter.init(document));
      }
      if (practice.available) initIsolated("PRA01 practice", () => PracticeUIAdapter.init(document));
      if (exam.available) initIsolated("EXAM01 exam", () => TimedAssessmentUIAdapter.init(document));
      console.log("[Physics Portal] Unit 20.5 portal initialized successfully.");
    } catch (err) {
      console.error("[Physics Portal Error] Failed to initialize portal modules:", err);
    }
  });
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
      if (typeof window.katex !== "undefined") {
        KaTeXAdapter.renderAllMath(document.body);
      } else if (attempts < maxAttempts) {
        setTimeout(tryRender, 80);
      }
    };
    tryRender();
    if (document.readyState !== "complete") {
      window.addEventListener("load", () => {
        KaTeXAdapter.renderAllMath(document.body);
      });
    }
  }
  function verifyKaTeXLoaded() {
    if (typeof window.katex !== "undefined") {
      console.log("[KaTeX Adapter] Local offline KaTeX engine loaded successfully.");
    } else {
      console.warn("[KaTeX Adapter] KaTeX not yet ready in global context. Retrying...");
    }
  }
  function setupErrorBoundary() {
    window.addEventListener("error", (evt) => {
      console.error("[Global Error Boundary]", evt.message, evt.filename, evt.lineno);
    });
    window.addEventListener("unhandledrejection", (evt) => {
      console.error("[Unhandled Rejection Boundary]", evt.reason);
    });
  }
})();
