/**
 * @fileoverview ChooseTimelineStyle: choose Classic or Ruler in the account menu.
 * @module tasks/view/ChooseTimelineStyle
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Target } from '../../core/Target';
import type { Task } from '../../core/Task';
import { AccountMenuLocators } from '../../ui/locators/shell';
import { ChooseFromAccountMenu } from './ChooseFromAccountMenu';

export class ChooseTimelineStyle implements Task {
  private constructor(
    private readonly entry: Target,
    private readonly name: string,
  ) {}

  static classic(): ChooseTimelineStyle {
    return new ChooseTimelineStyle(AccountMenuLocators.timelineClassic, 'the Classic timeline');
  }
  static ruler(): ChooseTimelineStyle {
    return new ChooseTimelineStyle(AccountMenuLocators.timelineRuler, 'the Ruler timeline');
  }

  getStepName(): string {
    return `Choose ${this.name}`;
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(ChooseFromAccountMenu.entry(this.entry, this.name));
  }
}
