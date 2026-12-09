/**
 * @fileoverview FocusTheOrderTimeline: move keyboard focus to the Classic scrubber of the order list.
 * @module tasks/timeline/FocusTheOrderTimeline
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Focus } from '../../interactions/Focus';
import { TimelineLocators } from '../../ui/locators/timeline';

export class FocusTheOrderTimeline implements Task {
  static now(): FocusTheOrderTimeline {
    return new FocusTheOrderTimeline();
  }

  getStepName(): string {
    return 'Focus the order timeline';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(Focus.on(TimelineLocators.ordersTrack, 'the order timeline'));
  }
}
