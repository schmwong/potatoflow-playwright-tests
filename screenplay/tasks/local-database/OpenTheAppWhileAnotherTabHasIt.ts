/**
 * @fileoverview OpenTheAppWhileAnotherTabHasIt: in a second tab of a browser whose first tab has the app open, load
 * the app and wait for the loading screen to say it could not open.
 * @module tasks/local-database/OpenTheAppWhileAnotherTabHasIt
 * @category Tasks
 *
 * The first tab holds the local database (contract section 3, "OPFS lock"), so the second shows `startup-failed`
 * with the product's Retry (contract 5.5, "Opening the app"). The app tries 7 times over about 6 s before it says so
 * (contract section 3, "When the local records are in use"); the contract asks to allow at least 15 s.
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { OpenApp } from '../../interactions/OpenApp';
import { WaitFor } from '../../interactions/WaitFor';
import { StartupLocators } from '../../ui/locators/enrolment';

/** How long the loading screen may keep trying before it gives up and shows Retry (about 7 s; at least 15 s allowed). */
const GIVES_UP_WITHIN_MS = 30_000;

export class OpenTheAppWhileAnotherTabHasIt implements Task {
  static now(): OpenTheAppWhileAnotherTabHasIt {
    return new OpenTheAppWhileAnotherTabHasIt();
  }

  getStepName(): string {
    return 'Open the app in a second tab while the first tab has it open';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(OpenApp.atTheRoot(), WaitFor.shown(StartupLocators.failed, 'the loading screen to say it could not open', GIVES_UP_WITHIN_MS));
  }
}
