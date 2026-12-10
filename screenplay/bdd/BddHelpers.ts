/**
 * @fileoverview given / when / then: the BDD structure of every spec. Each phase is a `test.step`, so the trace
 * reads as GIVEN / AND / WHEN / THEN.
 * @module bdd/BddHelpers
 * @category BDD
 *
 * The rule of this project: one `when` and one `then` per test (or per `test.step` inside a journey), and any
 * number of preconditions in `given`, chained with `.and()`. `npm run check` counts them.
 *
 * @example
 * await given(anna).wasAbleTo(OpenTheApp.now()).and(OpenTheOrdersList.now());
 * await when(anna).performs(TickOrder.on(card));
 * await then(anna).shouldSee(MoveBarCounts.orders(1)).and(OtherCustomersAreGreyed.for(customer));
 */
import { test } from '@playwright/test';
import type { Actor } from '../core/Actor';
import type { Question } from '../core/Question';
import type { Task } from '../core/Task';

/** A chain that runs when awaited: `await given(a).wasAbleTo(x).and(y)`. */
abstract class Chain implements PromiseLike<void> {
  protected readonly links: { word: string; run: () => Promise<void> }[] = [];

  then<TResult1 = void, TResult2 = never>(
    onfulfilled?: ((value: void) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
  ): PromiseLike<TResult1 | TResult2> {
    return this.runAll().then(onfulfilled, onrejected);
  }

  private async runAll(): Promise<void> {
    for (const link of this.links) await test.step(link.word, link.run);
  }
}

export class Given extends Chain {
  constructor(
    private readonly actor: Actor,
    tasks: Task[],
  ) {
    super();
    this.add('GIVEN', 'was able to', tasks);
  }

  /** AND: another precondition. */
  and(...tasks: Task[]): this {
    this.add('AND', 'was able to', tasks);
    return this;
  }

  private add(word: string, phrase: string, tasks: Task[]): void {
    this.links.push({ word: `${word} ${this.actor} ${phrase}`, run: () => this.actor.attemptsTo(...tasks) });
  }
}

export class Then extends Chain {
  constructor(
    private readonly actor: Actor,
    questions: Question<unknown>[],
  ) {
    super();
    this.add('THEN', questions);
  }

  /** AND: more observations in the same THEN. */
  and(...questions: Question<unknown>[]): this {
    this.add('AND', questions);
    return this;
  }

  private add(word: string, questions: Question<unknown>[]): void {
    this.links.push({
      word: `${word} ${this.actor} should see`,
      run: async () => {
        for (const question of questions) {
          await test.step(question.getStepName?.() ?? question.constructor.name, () => this.actor.asks(question));
        }
      },
    });
  }
}

export const given = (actor: Actor) => ({
  /** GIVEN the actor was able to (a precondition, in the past tense). Chain `.and(...)` for more. */
  wasAbleTo: (...tasks: Task[]): Given => new Given(actor, tasks),
});

export const when = (actor: Actor) => ({
  /** WHEN the actor performs: the one action under test. */
  performs: (...tasks: Task[]): Promise<void> => test.step(`WHEN ${actor} performs`, () => actor.attemptsTo(...tasks)),
});

export const then = (actor: Actor) => ({
  /** THEN the actor should see: the one outcome under test. Chain `.and(...)` for more of the same outcome. */
  shouldSee: (...questions: Question<unknown>[]): Then => new Then(actor, questions),
});
