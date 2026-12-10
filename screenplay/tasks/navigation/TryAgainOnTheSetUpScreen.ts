/**
 * @fileoverview TryAgainOnTheSetUpScreen: press Try again on the set-up screen.
 * @module tasks/navigation/TryAgainOnTheSetUpScreen
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { SetupLocators } from '../../ui/locators/enrolment';

export class TryAgainOnTheSetUpScreen implements Task {
  static now(): TryAgainOnTheSetUpScreen {
    return new TryAgainOnTheSetUpScreen();
  }

  getStepName(): string {
    return 'Try again on the set-up screen';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(Click.on(SetupLocators.tryAgain, 'Try again'));
  }
}
