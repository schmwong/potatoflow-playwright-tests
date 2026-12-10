/**
 * @fileoverview ReloadPage: atomic interaction, reload the page (what is kept on this computer must survive it).
 * @module interactions/ReloadPage
 * @category Interactions
 */
import type { Actor } from '../core/Actor';
import type { Interaction } from '../core/Interaction';
import { BrowseTheWeb } from '../abilities/BrowseTheWeb';

export class ReloadPage implements Interaction {
  static now(): ReloadPage {
    return new ReloadPage();
  }

  getStepName(): string {
    return 'Reload the page';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.abilityTo(BrowseTheWeb).getPage().reload();
  }
}
