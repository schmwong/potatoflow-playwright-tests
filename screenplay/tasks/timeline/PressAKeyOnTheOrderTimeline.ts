/**
 * @fileoverview PressAKeyOnTheOrderTimeline: focus the Classic scrubber and press a key on it (Home, End, ArrowDown).
 * @module tasks/timeline/PressAKeyOnTheOrderTimeline
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Press } from '../../interactions/Press';
import { FocusTheOrderTimeline } from './FocusTheOrderTimeline';

export class PressAKeyOnTheOrderTimeline implements Task {
  private constructor(private readonly key: string) {}

  static key(key: 'Home' | 'End' | 'ArrowDown' | 'ArrowUp'): PressAKeyOnTheOrderTimeline {
    return new PressAKeyOnTheOrderTimeline(key);
  }

  getStepName(): string {
    return `Press ${this.key} on the order timeline`;
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(FocusTheOrderTimeline.now(), Press.key(this.key));
  }
}
