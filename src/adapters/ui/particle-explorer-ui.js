/**
 * @file particle-explorer-ui.js
 * @description UI Adapter for INFO01 — the 17 elementary particles. Binds `#info01` in `index.html` to
 * `ParticleExplorer`: one chip per particle in four groups, and reset. It defines no physics.
 */

import { ParticlePlotter } from '../canvas/particle-plotter.js';
import { PARTICLE_CHOICES, ParticleExplorer } from '../../application/particle-explorer.js';
import { buildNuclidePicker } from './nuclide-picker.js';
import { openCard } from './simulation-view.js';

export class ParticleExplorerUIAdapter {
  /** @returns {ParticleExplorer | null} The explorer, or null when `#info01` is absent. */
  static init(root = document) {
    const card = openCard(root, 'info01', 'กราฟมวลของอนุภาคมูลฐาน');
    if (!card) return null;

    // All four groups share one radio name, so only one particle is chosen at a time.
    const pickers = ['quark', 'lepton', 'carrier', 'higgs'].map((group) => buildNuclidePicker(card.find(group), {
      name: 'info01-particle',
      choices: PARTICLE_CHOICES.filter((choice) => choice.group === group)
        .map((choice) => ({ id: choice.id, element: choice.symbol, A: null, nameTh: `${choice.symbol} ${choice.nameTh}`, captionTh: choice.nameTh })),
      onSelect: (id) => explorer.select(id)
    }));

    const onUpdate = (snapshot) => {
      for (const picker of pickers) picker.select(snapshot.particleId);
      card.showText(snapshot);
    };

    const explorer = new ParticleExplorer({ plotter: card.createPlotter(ParticlePlotter), onUpdate });
    card.redrawOnResize(explorer);
    card.onClick('reset', () => explorer.reset());
    return explorer;
  }
}
