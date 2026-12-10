/**
 * @fileoverview PickTheProfile: on the picker, press a person's tile and wait for the screen they land on.
 * @module tasks/navigation/PickTheProfile
 * @category Tasks
 *
 * A browser that is set up opens on the picker after every load or reload (contract 5.1); the person is picked again
 * each time. A manager or viewer lands on `screen-home` (the Action Centre on a wide window), the admin on `screen-people`.
 *
 * Where the screen has the sync line, the task also waits until it reads "Up to date": leaving the screen while the
 * catch-up still holds the local database can make the next load fail to open it (the OPFS lock, contract section 3).
 *
 * `withoutWaitingForTheCatchUp()` leaves as soon as the first screen shows, for a test of what happens while the first
 * catch-up is still running.
 *
 * @example await actor.attemptsTo(PickTheProfile.of(userId));
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { WaitFor } from '../../interactions/WaitFor';
import { IsShown } from '../../questions/common/IsShown';
import { LandingLocators, PickerLocators } from '../../ui/locators/enrolment';

/** The seven-year world's first catch-up may take a few minutes on a slow machine (contract section 3). */
const CATCH_UP_MS = 180_000;

export class PickTheProfile implements Task {
  private constructor(
    private readonly userId: string,
    private readonly waitForTheCatchUp: boolean,
  ) {}

  static of(userId: string): PickTheProfile {
    return new PickTheProfile(userId, true);
  }

  /** Stop at the first screen, whatever the sync line says. */
  withoutWaitingForTheCatchUp(): PickTheProfile {
    return new PickTheProfile(this.userId, false);
  }

  getStepName(): string {
    return 'Pick the person on the picker';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(Click.on(PickerLocators.profile(this.userId), "the person's tile"), WaitFor.shown(LandingLocators.any, 'the first screen'));
    if (this.waitForTheCatchUp && (await actor.asks(IsShown.of(LandingLocators.syncStatus)))) {
      await actor.attemptsTo(WaitFor.shown(LandingLocators.syncCaughtUp, 'the sync to catch up', CATCH_UP_MS));
    }
  }
}
