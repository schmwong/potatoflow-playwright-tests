/**
 * @fileoverview Build a task out of smaller tasks, with one sentence for the report.
 * @module tasks/compose
 *
 * Business and technical tasks are factories over this: they name a piece of work and list what it is made
 * of, in order. A task never reaches below the layer under it (business -> technical -> interaction).
 */
import type { Actor } from '../core/Actor';
import type { Task } from '../core/types';

class Composite implements Task {
  private readonly parts: Task[];
  constructor(
    private readonly sentence: string,
    parts: Task[],
  ) {
    this.parts = parts;
  }
  describe(): string {
    return this.sentence;
  }
  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(...this.parts);
  }
}

/** @param sentence what the actor does, without the actor: "opens the order list". */
export const doing = (sentence: string, ...parts: Task[]): Task => new Composite(sentence, parts);

/** A task that runs code against the actor, for the few places where later parts depend on an earlier answer. */
class Computed implements Task {
  constructor(
    private readonly sentence: string,
    private readonly run: (actor: Actor) => Promise<void>,
  ) {}
  describe(): string {
    return this.sentence;
  }
  performAs(actor: Actor): Promise<void> {
    return this.run(actor);
  }
}

export const doingWith = (sentence: string, run: (actor: Actor) => Promise<void>): Task => new Computed(sentence, run);
