/**
 * @file annihilation.js
 * @description Mass–energy of particle pairs and the de Broglie wavelength. E = mc² with masses in
 * MeV/c², so the rest energy in MeV equals the mass number itself. Pure functions.
 */

import { ELEMENTARY_CHARGE_C, PLANCK_CONSTANT, SPEED_OF_LIGHT } from '../shared/constants.js';
import { massOf } from './particle-data.js';
import { requireNonNegative, requirePositive } from './units.js';

const JOULES_PER_MEV = 1e6 * ELEMENTARY_CHARGE_C;

/** @returns {number} Energy in joules. */
export const joulesFromMeV = (energyMeV) => requireNonNegative(energyMeV, 'energyMeV') * JOULES_PER_MEV;

/** @returns {number} Energy in MeV. */
export const mevFromJoules = (energyJ) => requireNonNegative(energyJ, 'energyJ') / JOULES_PER_MEV;

/** Mass in kilograms of a mass given in MeV/c²: m = E/c². */
export const massKgFromMeV = (massMeV) => joulesFromMeV(massMeV) / SPEED_OF_LIGHT ** 2;

/**
 * Total energy released when a particle at rest meets its antiparticle at rest: E = 2mc².
 * For a proton and an antiproton this is the total energy of everything produced, not only photons.
 * @param {string} particleId
 * @returns {number} In MeV.
 */
export const annihilationEnergyMeV = (particleId) => 2 * massOf(particleId);

/** Number of pairs that annihilate to give a total energy (J). */
export const pairsForEnergy = (particleId, totalJ) =>
  requirePositive(totalJ, 'totalJ') / joulesFromMeV(annihilationEnergyMeV(particleId));

/** De Broglie wavelength λ = h/p in metres for a momentum in kg·m/s. */
export const deBroglieWavelength = (momentum) => PLANCK_CONSTANT / requirePositive(momentum, 'momentum');
