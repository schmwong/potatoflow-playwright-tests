/**
 * @fileoverview FillTheBoxWithLines: add surcharges one after another until an order's box has this many lines.
 * @module tasks/invoice-modifiers/FillTheBoxWithLines
 * @category Tasks
 *
 * For the limit of 10 lines. The lines are left as the box made them (named "Surcharge", "Surcharge 2", ..., with no figure).
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import type { ModifierBox } from '../../ui/locators/invoice-modifiers';

export class FillTheBoxWithLines implements Task {
  private constructor(
    private readonly box: ModifierBox,
    private readonly lines: number,
  ) {}

  static of(box: ModifierBox) {
    return { withSurcharges: (lines: number): FillTheBoxWithLines => new FillTheBoxWithLines(box, lines) };
  }

  getStepName(): string {
    return `Add ${this.lines} surcharges`;
  }

  async performAs(actor: Actor): Promise<void> {
    for (let n = 0; n < this.lines; n++) await actor.attemptsTo(Click.on(this.box.addSurcharge, '+ Add a surcharge'));
  }
}
