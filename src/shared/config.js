/**
 * @file config.js
 * @description Application Configuration for Unit 20.5 Interactive Physics Learning Portal
 * (particle physics). Conforms to Physics Learning Standard (v1.13.0).
 */

/**
 * localStorage namespace for this project. GitHub Pages projects served from the same origin
 * share localStorage, so every key MUST start with this prefix and MUST NOT collide with the
 * keys of the other units.
 */
export const STORAGE_NAMESPACE = 'u20_5_';

export const APP_CONFIG = {
  appName: 'Physics Unit 20.5: Particle Physics',
  projectName: 'Unit-20-Nuclear-Physics-20.5',
  version: '0.1.0',
  standardVersion: 'v1.13.0',
  courseCode: 'ว33206',
  courseName: 'ฟิสิกส์ 6 (ม.6)',
  chapterNumber: 20,
  sectionNumber: '20.5',
  chapterTitleTh: 'ฟิสิกส์นิวเคลียร์และฟิสิกส์อนุภาค (20.5 ฟิสิกส์อนุภาค)',
  chapterTitleEn: 'Nuclear and Particle Physics: 20.5 Particle Physics',
  schoolName: 'โรงเรียนห้องสอนศึกษา ในพระอุปถัมภ์ฯ',
  author: 'Nopphorn Somboonchai',

  /**
   * Feature availability. `phase` is the milestone of the R4 plan that delivers the feature: M3 the
   * learning content, M4 the simulations (SIM01–SIM03) and the INFO01 chart, M5 PRA01 (20-question
   * practice) and EXAM01 (5-question timed practice exam). All of them are available; main.js does not start the adapters of
   * a feature that is switched off.
   */
  features: Object.freeze({
    learning: Object.freeze({ available: true, phase: 'M3' }),
    simulations: Object.freeze({ available: true, phase: 'M4' }),
    practice: Object.freeze({ available: true, phase: 'M5' }),
    exam: Object.freeze({ available: true, phase: 'M5' })
  }),

  // --- Baseline values of the practice and the timed exam (decision R4-D02). ---
  minRollNumber: 1,
  maxRollNumber: 40,
  numericAnswerTolerance: 0.03, // ±3% by default; a question may set its own (0 = every digit, decision R2-D03)

  exam: {
    durationMinutes: 15,
    totalQuestions: 5,
    maxScore: 10,
    scorePerQuestion: 2,
    passingScore: 6, // 60%
    tolerancePercent: 3.0 // ±3% for numeric answers
  },

  storageKeys: {
    examResult: `${STORAGE_NAMESPACE}exam_latest_result`,
    examSession: `${STORAGE_NAMESPACE}exam_active_session`,
    userPreferences: `${STORAGE_NAMESPACE}user_prefs`
  }
};

/**
 * Assessment settings that are not part of the baseline above. The student-number
 * range is derived from that baseline so there is a single source of truth.
 *
 *  - Practice (PRA01): 20 questions in 3 categories (10 concept, 5 calculation, 5 application).
 *  - Practice exam (EXAM01): 5 questions made of 3 concept + 2 calculation questions, i.e. 60% / 40%
 *    of the 10 points (the point values themselves live in `APP_CONFIG.exam`).
 *  - Generated questions: at most `maxGenerationRetries` regenerations before a question is refused
 *    (Dynamic-Quiz-System-Rules.md, recommended default 3).
 */
export const ASSESSMENT_SETTINGS = Object.freeze({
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
