/**
 * @fileoverview OpenApp: atomic interaction, load the app at "/" (the app is one page; screens are not addresses).
 * @module interactions/OpenApp
 * @category Interactions
 */
import type { Actor } from '../core/Actor';
import type { Interaction } from '../core/Interaction';
import { BrowseTheWeb } from '../abilities/BrowseTheWeb';

export class OpenApp implements Interaction {
  static atTheRoot(): OpenApp {
    return new OpenApp();
  }

  getStepName(): string {
    return 'Open the app';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.abilityTo(BrowseTheWeb).getPage().goto('/');
  }
}
