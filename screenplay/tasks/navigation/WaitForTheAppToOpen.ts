/**
 * @fileoverview WaitForTheAppToOpen: after a load or reload, wait until the app shows a screen; if it says "PotatoFlow
 * could not open.", press the product's own Retry after a short pause.
 * @module tasks/navigation/WaitForTheAppToOpen
 * @category Tasks
 *
 * The local database holds an exclusive lock on its OPFS files. A load that starts while the previous page of the same
 * context still holds it shows `startup-failed` (contract section 3, "OPFS lock"). The tests avoid that by waiting for
 * the sync to catch up before they leave a screen (`PickTheProfile`), and recover with Retry if it happens anyway.
 * Each recovery is a real event a person could meet; it is not hidden from the step list.
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { Pause } from '../../interactions/Pause';
import { WaitFor } from '../../interactions/WaitFor';
import { IsShown } from '../../questions/common/IsShown';
import { openedOrFailed, StartupLocators } from '../../ui/locators/enrolment';

const RETRIES = 3;
const LET_GO_MS = 2_000;

export class WaitForTheAppToOpen implements Task {
  static now(): WaitForTheAppToOpen {
    return new WaitForTheAppToOpen();
  }

  getStepName(): string {
    return 'Wait for the app to open';
  }

  async performAs(actor: Actor): Promise<void> {
    for (let retry = 0; ; retry += 1) {
      await actor.attemptsTo(WaitFor.shown(openedOrFailed, 'a screen of the app, or the loading failure'));
      if (!(await actor.asks(IsShown.of(StartupLocators.failed)))) return;
      if (retry >= RETRIES) throw new Error(`The app still could not open after ${RETRIES} presses of Retry.`);
      await actor.attemptsTo(Pause.for(LET_GO_MS, 'the previous page to let go of the local database'), Click.on(StartupLocators.retry, 'Retry'));
    }
  }
}
