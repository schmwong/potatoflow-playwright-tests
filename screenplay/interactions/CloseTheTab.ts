/**
 * @fileoverview CloseTheTab: atomic interaction, close the actor's browser tab, as a person closes it.
 * @module interactions/CloseTheTab
 * @category Interactions
 *
 * The tab lets go of the local database it held (contract section 3, "OPFS lock"). Afterwards the actor has no page:
 * use it only as the last thing an actor does.
 */
import type { Actor } from '../core/Actor';
import type { Interaction } from '../core/Interaction';
import { BrowseTheWeb } from '../abilities/BrowseTheWeb';

export class CloseTheTab implements Interaction {
  static now(): CloseTheTab {
    return new CloseTheTab();
  }

  getStepName(): string {
    return 'Close the tab';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.abilityTo(BrowseTheWeb).closeThePage();
  }
}
