/**
 * @fileoverview Actor: the "who" in a scenario.
 * @module core/Actor
 *
 * An actor has abilities, attempts tasks, asks questions and performs checks. It can also remember a few
 * things for later steps of the same scenario, under typed keys so a recalled value has the right type.
 *
 * Differences from the older template this was modernised from: abilities are keyed by class (not
 * `constructor.name`, which breaks when code is minified or renamed); memory is keyed by a typed
 * `MemoryKey<T>` (not `Map<string, any>`); and a failed `recall` says what was missing.
 */
import type { Ability, AbilityType, Check, Question, Task } from './types';
import { step } from './step';

/** A typed slot in an actor's memory. `T` is carried by the key so `recall` returns the right type. */
export class MemoryKey<T> {
  declare readonly valueType?: T;
  private constructor(readonly label: string) {}
  static of<T>(label: string): MemoryKey<T> {
    return new MemoryKey<T>(label);
  }
}

export class Actor {
  private readonly abilities = new Map<object, Ability>();
  private readonly memory = new Map<MemoryKey<unknown>, unknown>();

  private constructor(readonly name: string) {}

  static named(name: string): Actor {
    return new Actor(name);
  }

  whoCan(...abilities: Ability[]): this {
    for (const ability of abilities) this.abilities.set(ability.constructor, ability);
    return this;
  }

  abilityTo<T extends Ability>(type: AbilityType<T>): T {
    const ability = this.abilities.get(type as object);
    if (!ability) {
      throw new Error(`${this.name} has no ability to ${(type as { name?: string }).name ?? 'do that'}. Give it with whoCan().`);
    }
    return ability as T;
  }

  async attemptsTo(...tasks: Task[]): Promise<void> {
    for (const task of tasks) {
      await step(`${this.name} ${task.describe()}`, () => task.performAs(this));
    }
  }

  async asks<T>(question: Question<T>): Promise<T> {
    return question.answeredBy(this);
  }

  async checks(...checks: Check[]): Promise<void> {
    for (const check of checks) {
      await step(`${this.name} checks that ${check.describe()}`, () => check.performedBy(this));
    }
  }

  remember<T>(key: MemoryKey<T>, value: T): void {
    this.memory.set(key, value);
  }

  recall<T>(key: MemoryKey<T>): T {
    if (!this.memory.has(key)) throw new Error(`${this.name} does not remember "${key.label}" yet.`);
    return this.memory.get(key) as T;
  }

  toString(): string {
    return this.name;
  }
}
