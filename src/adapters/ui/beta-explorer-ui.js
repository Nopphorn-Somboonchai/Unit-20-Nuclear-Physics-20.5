/**
 * @file beta-explorer-ui.js
 * @description UI Adapter for SIM02 — beta decay step by step. Binds `#sim02` in `index.html` to
 * `BetaExplorer`: the level, the previous and next step, and reset. It defines no physics.
 */

import { BetaPlotter } from '../canvas/beta-plotter.js';
import { BetaExplorer, VIEWS } from '../../application/beta-explorer.js';
import { buildNuclidePicker } from './nuclide-picker.js';
import { openCard } from './simulation-view.js';

export class BetaExplorerUIAdapter {
  /** @returns {BetaExplorer | null} The explorer, or null when `#sim02` is absent. */
  static init(root = document) {
    const card = openCard(root, 'sim02', 'ภาพการสลายให้บีตาลบ');
    if (!card) return null;

    const viewPicker = buildNuclidePicker(card.find('view'), {
      name: 'sim02-view',
      choices: Object.values(VIEWS).map(({ id, labelTh }) => ({ id, element: labelTh, A: null, nameTh: labelTh, captionTh: '' })),
      onSelect: (id) => explorer.setView(id)
    });
    const showEquation = card.createEquation();

    const onUpdate = (snapshot) => {
      viewPicker.select(snapshot.view);
      card.find('previous').disabled = snapshot.isFirst;
      card.find('next').disabled = snapshot.isLast;
      showEquation(snapshot.equationLatex);
      card.showText(snapshot);
    };

    const explorer = new BetaExplorer({ plotter: card.createPlotter(BetaPlotter), onUpdate });
    card.redrawOnResize(explorer);
    card.onClick('previous', () => explorer.previous(), 'next');
    card.onClick('next', () => explorer.next(), 'previous');
    card.onClick('reset', () => explorer.reset());
    return explorer;
  }
}
