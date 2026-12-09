/**
 * @fileoverview ChooseFromAccountMenu: task, open the account menu and press one of its entries.
 * @module tasks/view/ChooseFromAccountMenu
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Target } from '../../core/Target';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { AccountMenuLocators } from '../../ui/locators/shell';

export class ChooseFromAccountMenu implements Task {
  private constructor(
    private readonly entry: Target,
    private readonly what: string,
  ) {}

  static entry(entry: Target, what: string): ChooseFromAccountMenu {
    return new ChooseFromAccountMenu(entry, what);
  }

  getStepName(): string {
    return `Choose ${this.what} in the account menu`;
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(Click.on(AccountMenuLocators.trigger, 'the account menu'), Click.on(this.entry, this.what));
  }
}
