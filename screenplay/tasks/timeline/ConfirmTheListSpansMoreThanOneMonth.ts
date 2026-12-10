/**
 * @fileoverview ConfirmTheListSpansMoreThanOneMonth: skip the test, with the reason stated, when the list holds
 * orders of one month only, because the slider keys then have nothing to move between.
 * @module tasks/timeline/ConfirmTheListSpansMoreThanOneMonth
 * @category Tasks
 */
import { test } from '@playwright/test';
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { AttributeOf } from '../../questions/common/AttributeOf';
import { TimelineLocators } from '../../ui/locators/timeline';

export class ConfirmTheListSpansMoreThanOneMonth implements Task {
  static now(): ConfirmTheListSpansMoreThanOneMonth {
    return new ConfirmTheListSpansMoreThanOneMonth();
  }

  getStepName(): string {
    return 'Confirm the list spans more than one month';
  }

  async performAs(actor: Actor): Promise<void> {
    const max = Number.parseInt((await actor.asks(AttributeOf.first(TimelineLocators.ordersTrack, 'aria-valuemax'))) ?? '', 10);
    test.skip(!(max > 0), 'This world has orders in a single month, so the slider keys have nothing to move between.');
  }
}
