/**
 * @fileoverview EmulateMotion: atomic interaction, set the browser's `prefers-reduced-motion`.
 * @module interactions/EmulateMotion
 * @category Interactions
 */
import type { Actor } from '../core/Actor';
import type { Interaction } from '../core/Interaction';
import { BrowseTheWeb } from '../abilities/BrowseTheWeb';

export class EmulateMotion implements Interaction {
  private constructor(private readonly setting: 'reduce' | 'no-preference') {}

  static normal(): EmulateMotion {
    return new EmulateMotion('no-preference');
  }
  static reduced(): EmulateMotion {
    return new EmulateMotion('reduce');
  }

  getStepName(): string {
    return `Ask the browser for ${this.setting === 'reduce' ? 'reduced' : 'normal'} motion`;
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.abilityTo(BrowseTheWeb).getPage().emulateMedia({ reducedMotion: this.setting });
  }
}
