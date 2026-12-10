/**
 * @fileoverview ReloadThePage: reload the page, to see what the app kept (the Ruler or the density) across a reload.
 * @module tasks/navigation/ReloadThePage
 * @category Tasks
 *
 * The app is waited for first (a screen root on show), so a reload never fires while the page is still opening its
 * local database (the OPFS lock, contract section 3). A signed-in person then picks their tile again (contract 5.1).
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { ReloadPage } from '../../interactions/ReloadPage';
import { WaitFor } from '../../interactions/WaitFor';
import { MEMORY } from '../../support/memory';
import { anyScreenRoot } from '../../ui/locators/enrolment';
import { PickTheProfile } from './PickTheProfile';
import { WaitForTheAppToOpen } from './WaitForTheAppToOpen';

export class ReloadThePage implements Task {
  static now(): ReloadThePage {
    return new ReloadThePage();
  }

  getStepName(): string {
    return 'Reload the page';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(WaitFor.shown(anyScreenRoot, 'a screen of the app'), ReloadPage.now(), WaitForTheAppToOpen.now());
    const signedInAs = actor.recalls<string>(MEMORY.signedInAs);
    if (signedInAs) await actor.attemptsTo(PickTheProfile.of(signedInAs));
  }
}
