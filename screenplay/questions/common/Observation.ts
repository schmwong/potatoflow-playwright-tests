/**
 * @fileoverview Observation: a self-validating Question: a sentence about what the actor sees, which passes or
 * throws. The domain Questions (TheMoveBar, TheCard, ...) are built from it, composing Checks.
 * @module questions/common/Observation
 * @category Questions
 *
 * @example
 * Observation.that('the move bar counts 2 orders', (actor) =>
 *   actor.checks(CheckElement.of(OrdersLocators.moveCount, 'the move bar count').hasText('2')));
 */
import type { Actor } from '../../core/Actor';
import type { Question } from '../../core/Question';

export class Observation implements Question<void> {
  private constructor(
    private readonly sentence: string,
    private readonly look: (actor: Actor) => Promise<void>,
  ) {}

  static that(sentence: string, look: (actor: Actor) => Promise<void>): Observation {
    return new Observation(sentence, look);
  }

  getStepName(): string {
    return `See that ${this.sentence}`;
  }

  answeredBy(actor: Actor): Promise<void> {
    return this.look(actor);
  }
}
