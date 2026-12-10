/**
 * @fileoverview PressRetryOnTheLoadingScreen: press the product's own Retry on "PotatoFlow could not open."
 * (`startup-retry`, contract 5.5, "Opening the app").
 * @module tasks/local-database/PressRetryOnTheLoadingScreen
 * @category Tasks
 *
 * Unlike `WaitForTheAppToOpen`, it presses Retry once and does not wait for a result: the test's Then says what
 * Retry led to.
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { StartupLocators } from '../../ui/locators/enrolment';

export class PressRetryOnTheLoadingScreen implements Task {
  static now(): PressRetryOnTheLoadingScreen {
    return new PressRetryOnTheLoadingScreen();
  }

  getStepName(): string {
    return 'Press Retry on the loading screen';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(Click.on(StartupLocators.retry, 'Retry'));
  }
}
