/**
 * @fileoverview GoBackToTheFirstScreen: press Back on whichever list is open.
 * @module tasks/navigation/GoBackToTheFirstScreen
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { listsBack } from '../../ui/locators/shell';

export class GoBackToTheFirstScreen implements Task {
  static now(): GoBackToTheFirstScreen {
    return new GoBackToTheFirstScreen();
  }

  getStepName(): string {
    return 'Go back to the first screen';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(Click.on(listsBack, 'Back'));
  }
}
