/**
 * @fileoverview Question: what an Actor observes. Self-validating questions return `void` and throw when the
 * page disagrees (used with `then(actor).shouldSee(...)`); data questions return the value read.
 * @module core/Question
 * @category Core
 */
import type { Actor } from './Actor';

export interface Question<T> {
  answeredBy(actor: Actor): Promise<T>;
  getStepName?(): string;
}
