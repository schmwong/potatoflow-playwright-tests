/**
 * @fileoverview RemoveTheModifier: press the round "−" beside a line of an order's box.
 * @module tasks/invoice-modifiers/RemoveTheModifier
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import type { ModifierBox } from '../../ui/locators/invoice-modifiers';

export class RemoveTheModifier implements Task {
  private constructor(
    private readonly box: ModifierBox,
    private readonly at: number,
  ) {}

  static in(box: ModifierBox) {
    return { at: (at: number): RemoveTheModifier => new RemoveTheModifier(box, at) };
  }

  getStepName(): string {
    return `Remove line ${this.at + 1}`;
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(Click.on(this.box.remove(this.at), `the − beside line ${this.at + 1}`));
  }
}
