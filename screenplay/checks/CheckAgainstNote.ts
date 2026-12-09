/**
 * @fileoverview CheckAgainstNote: atomic checks that compare what the actor sees now with what an earlier
 * task made them remember (the card order, the density, an invoice number).
 * @module checks/CheckAgainstNote
 * @category Checks
 */
import { expect } from '@playwright/test';
import type { Actor } from '../core/Actor';
import type { Check } from '../core/Check';
import type { Question } from '../core/Question';

export class CheckAgainstNote<T> implements Check {
  private constructor(
    private readonly what: string,
    private readonly key: string,
    private readonly nowSeen: Question<T>,
  ) {}

  /** What the question answers now equals what the actor noted under the key. Retries while they differ. */
  static isUnchanged<T>(what: string, key: string, nowSeen: Question<T>): CheckAgainstNote<T> {
    return new CheckAgainstNote(what, key, nowSeen);
  }

  getStepName(): string {
    return `Check that ${this.what} is as noted`;
  }

  async performedBy(actor: Actor): Promise<void> {
    const noted = actor.mustRecall<T>(this.key);
    await expect.poll(() => actor.asks(this.nowSeen), { message: `Expected ${this.what} to be as noted` }).toEqual(noted);
  }
}
