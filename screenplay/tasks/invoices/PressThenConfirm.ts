/**
 * @fileoverview PressThenConfirm: task, press a button that asks "are you sure" and press its confirm.
 * @module tasks/invoices/PressThenConfirm
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Target } from '../../core/Target';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';

export class PressThenConfirm implements Task {
  private constructor(
    private readonly button: Target,
    private readonly confirm: Target,
    private readonly what: string,
  ) {}

  static for(what: string, button: Target, confirm: Target): PressThenConfirm {
    return new PressThenConfirm(button, confirm, what);
  }

  getStepName(): string {
    return `${this.what}, then confirm`;
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(Click.on(this.button, this.what), Click.on(this.confirm, `${this.what} (confirm)`));
  }
}
