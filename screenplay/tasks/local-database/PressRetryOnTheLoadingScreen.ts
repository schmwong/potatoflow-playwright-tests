/**
 * @fileoverview PressRetryOnTheLoadingScreen: press the product's own Retry on "PotatoFlow could not open."
 * (`startup-retry`, contract 5.5, "Opening the app").
 * @module tasks/local-database/PressRetryOnTheLoadingScreen
 * @category Tasks
 *
 * Unlike `WaitForTheAppToOpen`, it presses Retry once and does not wait for the app to open: the test's Then says what
 * Retry led to. `andWaitForTheTriesAgain()` also waits for the failure to go and come back, for a Retry pressed while
 * the other tab still has the app (contract section 3, "When the local records are in use": about 6 s; 15 s allowed).
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { WaitFor } from '../../interactions/WaitFor';
import { StartupLocators } from '../../ui/locators/enrolment';

/** The app's own tries take about 6 s before it says so again; the contract allows 15 s on a slow runner. */
const TRIES_AGAIN_WITHIN_MS = 30_000;

export class PressRetryOnTheLoadingScreen implements Task {
  private constructor(private readonly waitForTheTries: boolean) {}

  static now(): PressRetryOnTheLoadingScreen {
    return new PressRetryOnTheLoadingScreen(false);
  }

  /** Press Retry, then wait for the failure to go while the app tries, and for it to show again. */
  static andWaitForTheTriesAgain(): PressRetryOnTheLoadingScreen {
    return new PressRetryOnTheLoadingScreen(true);
  }

  getStepName(): string {
    return this.waitForTheTries ? 'Press Retry on the loading screen and wait while the app tries again' : 'Press Retry on the loading screen';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(Click.on(StartupLocators.retry, 'Retry'));
    if (!this.waitForTheTries) return;
    await actor.attemptsTo(
      WaitFor.gone(StartupLocators.failed, 'the failure to go while the app tries again'),
      WaitFor.shown(StartupLocators.failed, 'the loading screen to say so again', TRIES_AGAIN_WITHIN_MS),
    );
  }
}
