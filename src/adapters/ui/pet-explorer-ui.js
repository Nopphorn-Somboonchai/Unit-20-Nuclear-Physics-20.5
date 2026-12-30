/**
 * @file pet-explorer-ui.js
 * @description UI Adapter for SIM03 — the principle of PET. Binds `#sim03` in `index.html` to
 * `PetExplorer`: add 1 or 10 annihilations, the marker (two sliders for the keyboard, or a tap on the
 * picture), reveal, a new point and reset. It defines no physics.
 */

import { PetPlotter } from '../canvas/pet-plotter.js';
import { PetExplorer } from '../../application/pet-explorer.js';
import { openCard } from './simulation-view.js';

export class PetExplorerUIAdapter {
  /** @returns {PetExplorer | null} The explorer, or null when `#sim03` is absent. */
  static init(root = document) {
    const card = openCard(root, 'sim03', 'ภาพวงแหวนหัววัดของเครื่อง PET');
    if (!card) return null;

    // The sliders run from -95 to 95 per cent of the ring radius.
    const sliders = { x: card.find('x'), y: card.find('y') };
    const onUpdate = (snapshot) => {
      for (const axis of ['x', 'y']) {
        const percent = Math.round(snapshot.guess[axis] * 100);
        sliders[axis].value = String(percent);
        sliders[axis].disabled = snapshot.revealed;
        card.find(`${axis}-label`).textContent = String(percent).replace('-', '−');
      }
      card.find('add').disabled = !snapshot.canAdd;
      card.find('add-ten').disabled = !snapshot.canAdd;
      card.find('reveal').disabled = !snapshot.canReveal;
      card.showText(snapshot);
    };

    const plotter = card.createPlotter(PetPlotter);
    const explorer = new PetExplorer({ plotter, onUpdate });
    card.redrawOnResize(explorer);

    const moveBySliders = () => explorer.setGuess({ x: Number(sliders.x.value) / 100, y: Number(sliders.y.value) / 100 });
    sliders.x.addEventListener('input', moveBySliders);
    sliders.y.addEventListener('input', moveBySliders);
    if (plotter) {
      card.canvas.addEventListener('click', (event) => {
        const box = card.canvas.getBoundingClientRect();
        explorer.setGuess(plotter.toRing(event.clientX - box.left, event.clientY - box.top));
      });
    }
    card.onClick('add', () => explorer.add(1), 'reveal');
    card.onClick('add-ten', () => explorer.add(10), 'reveal');
    card.onClick('reveal', () => explorer.reveal(), 'new');
    card.onClick('new', () => explorer.nextRound());
    card.onClick('reset', () => explorer.reset());
    return explorer;
  }
}
