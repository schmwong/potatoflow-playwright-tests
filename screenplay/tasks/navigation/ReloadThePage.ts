/**
 * @fileoverview ReloadThePage: reload the page, to see what the app kept (the Ruler or the density) across a reload.
 * @module tasks/navigation/ReloadThePage
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { ReloadPage } from '../../interactions/ReloadPage';

export class ReloadThePage implements Task {
  static now(): ReloadThePage {
    return new ReloadThePage();
  }

  getStepName(): string {
    return 'Reload the page';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(ReloadPage.now());
  }
}
