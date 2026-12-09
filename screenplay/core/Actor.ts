/**
 * @fileoverview Actor: the "who" in a test. Has abilities, attempts tasks, asks questions, performs checks,
 * and remembers values for later tasks (alone, or shared with other actors).
 * @module core/Actor
 * @category Core
 *
 * Modernised from the template: abilities are keyed by their class (not `constructor.name`, which breaks when
 * code is renamed or minified); memory is `unknown`-typed with a typed `recalls<T>`; `mustRecall` throws
 * with a clear message instead of returning `undefined`.
 */
import { test } from '@playwright/test';
import type { Ability } from './Ability';
import type { Check } from './Check';
import type { Question } from './Question';
import type { Task } from './Task';

/** A class of ability, even one with a private constructor (it is built by a static factory). */
type AbilityClass<T extends Ability> = Function & { prototype: T };

export class Actor {
  private readonly abilities = new Map<Function, Ability>();
  private readonly memory: Map<string, unknown>;

  private constructor(
    private readonly name: string,
    memory?: Map<string, unknown>,
  ) {
    this.memory = memory ?? new Map();
  }

  /** An actor with private memory. */
  static named(name: string): Actor {
    return new Actor(name);
  }

  /** An actor that shares memory with every other actor given the same Map. */
  static namedWithSharedMemory(name: string, sharedMemory: Map<string, unknown>): Actor {
    return new Actor(name, sharedMemory);
  }

  whoCan(...abilities: Ability[]): this {
    for (const ability of abilities) this.abilities.set(ability.constructor, ability);
    return this;
  }

  abilityTo<T extends Ability>(type: AbilityClass<T>): T {
    const ability = this.abilities.get(type);
    if (!ability) throw new Error(`${this.name} cannot ${type.name}. Give the ability with whoCan() in the fixture.`);
    return ability as T;
  }

  async attemptsTo(...tasks: Task[]): Promise<void> {
    for (const task of tasks) {
      await test.step(task.getStepName?.() ?? task.constructor.name, () => task.performAs(this));
    }
  }

  async asks<T>(question: Question<T>): Promise<T> {
    return question.answeredBy(this);
  }

  async checks(...checks: Check[]): Promise<void> {
    for (const check of checks) {
      await test.step(check.getStepName?.() ?? check.constructor.name, () => check.performedBy(this));
    }
  }

  remember<T>(key: string, value: T): void {
    this.memory.set(key, value);
  }

  recalls<T>(key: string): T | undefined {
    return this.memory.get(key) as T | undefined;
  }

  /** Like `recalls`, but a missing value is an error that names the key. */
  mustRecall<T>(key: string): T {
    if (!this.memory.has(key)) throw new Error(`${this.name} does not remember "${key}" yet.`);
    return this.memory.get(key) as T;
  }

  forgetEverything(): void {
    this.memory.clear();
  }

  toString(): string {
    return this.name;
  }
}
