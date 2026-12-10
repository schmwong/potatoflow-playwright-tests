/**
 * @fileoverview Task: something an Actor does. Business tasks (what a person wants), technical tasks
 * (how a widget is operated) and interactions (one Playwright action) all implement it.
 * @module core/Task
 * @category Core
 */
import type { Actor } from './Actor';

export interface Task {
  performAs(actor: Actor): Promise<void>;
  /** The title in the trace. Defaults to the class name. */
  getStepName?(): string;
}
