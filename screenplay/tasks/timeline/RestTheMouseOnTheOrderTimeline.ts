/**
 * @fileoverview RestTheMouseOnTheOrderTimeline: hover over the Classic scrubber, which shows its hover pill.
 * @module tasks/timeline/RestTheMouseOnTheOrderTimeline
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Hover } from '../../interactions/Hover';
import { TimelineLocators } from '../../ui/locators/timeline';

export class RestTheMouseOnTheOrderTimeline implements Task {
  static now(): RestTheMouseOnTheOrderTimeline {
    return new RestTheMouseOnTheOrderTimeline();
  }

  getStepName(): string {
    return 'Rest the mouse on the order timeline';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(Hover.over(TimelineLocators.ordersTrack, 'the order timeline'));
  }
}
