/**
 * @fileoverview ChooseCardDensity: choose Comfortable, Compact or Condensed cards in the account menu.
 * @module tasks/view/ChooseCardDensity
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Target } from '../../core/Target';
import type { Task } from '../../core/Task';
import { AccountMenuLocators } from '../../ui/locators/shell';
import { ChooseFromAccountMenu } from './ChooseFromAccountMenu';

export class ChooseCardDensity implements Task {
  private constructor(
    private readonly entry: Target,
    private readonly name: string,
  ) {}

  static comfortable(): ChooseCardDensity {
    return new ChooseCardDensity(AccountMenuLocators.densityComfortable, 'Comfortable cards');
  }
  static compact(): ChooseCardDensity {
    return new ChooseCardDensity(AccountMenuLocators.densityCompact, 'Compact cards');
  }
  static condensed(): ChooseCardDensity {
    return new ChooseCardDensity(AccountMenuLocators.densityCondensed, 'Condensed cards');
  }

  getStepName(): string {
    return `Choose ${this.name}`;
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(ChooseFromAccountMenu.entry(this.entry, this.name));
  }
}
