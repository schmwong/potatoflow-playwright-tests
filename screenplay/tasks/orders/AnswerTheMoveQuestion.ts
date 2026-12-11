/**
 * @fileoverview AnswerTheMoveQuestion: answer "Move this DO?" with Move it or Cancel (contract 5.2f).
 * @module tasks/orders/AnswerTheMoveQuestion
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { MoveDoLocators } from '../../ui/locators/customers';

export class AnswerTheMoveQuestion implements Task {
  private constructor(private readonly move: boolean) {}

  /** Press Move it. */
  static byMovingIt(): AnswerTheMoveQuestion {
    return new AnswerTheMoveQuestion(true);
  }

  /** Press Cancel. */
  static byCancelling(): AnswerTheMoveQuestion {
    return new AnswerTheMoveQuestion(false);
  }

  getStepName(): string {
    return this.move ? 'Answer Move this DO? with Move it' : 'Answer Move this DO? with Cancel';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(this.move ? Click.on(MoveDoLocators.confirm, 'Move it') : Click.on(MoveDoLocators.keep, 'Cancel'));
  }
}
