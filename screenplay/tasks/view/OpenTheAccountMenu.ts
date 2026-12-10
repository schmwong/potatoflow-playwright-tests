/**
 * @fileoverview OpenTheAccountMenu: open the account menu, which holds Timeline style and Card density.
 * @module tasks/view/OpenTheAccountMenu
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { AccountMenuLocators } from '../../ui/locators/shell';

export class OpenTheAccountMenu implements Task {
  static now(): OpenTheAccountMenu {
    return new OpenTheAccountMenu();
  }

  getStepName(): string {
    return 'Open the account menu';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(Click.on(AccountMenuLocators.trigger, 'the account menu'));
  }
}
