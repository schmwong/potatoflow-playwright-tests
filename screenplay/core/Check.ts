/**
 * @fileoverview Check: an atomic, imperative verification. The observing counterpart of an Interaction;
 * Questions compose Checks. A failure message names what was expected in words and never prints page text.
 * @module core/Check
 * @category Core
 */
import type { Actor } from './Actor';

export interface Check {
  performedBy(actor: Actor): Promise<void>;
  getStepName?(): string;
}
