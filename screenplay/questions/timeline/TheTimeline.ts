/**
 * @fileoverview TheTimeline: Questions about the Classic scrubber as a vertical keyboard slider, the hover pill and
 * the sticky group headers (contract 5.2d, 2026-12-10 (d)).
 * @module questions/timeline/TheTimeline
 * @category Questions
 */
import { expect } from '@playwright/test';
import { BrowseTheWeb } from '../../abilities/BrowseTheWeb';
import { CheckElement } from '../../checks/CheckElement';
import { CheckLayout } from '../../checks/CheckLayout';
import { Observation } from '../common/Observation';
import { nthOf, OrdersLocators } from '../../ui/locators/orders';
import { TimelineLocators } from '../../ui/locators/timeline';

const track = TimelineLocators.ordersTrack;
const trackNow = 'the order timeline';

export const TheTimeline = {
  isAVerticalSliderThatCanBeFocused: () =>
    Observation.that('the order timeline is a vertical slider that can be focused', (actor) =>
      actor.checks(
        CheckElement.of(track, trackNow).isShown(),
        CheckElement.of(track, trackNow).hasAttribute('role', 'slider'),
        CheckElement.of(track, trackNow).hasAttribute('aria-orientation', 'vertical'),
        CheckElement.of(track, trackNow).hasAttribute('tabindex', '0'),
      ),
    ),

  hasWordsForItsValue: () =>
    Observation.that('the value text of the order timeline is not empty', (actor) =>
      actor.checks(CheckElement.of(track, trackNow).hasAttribute('aria-valuetext', /\S/)),
    ),

  /** The value lies between the minimum and the maximum. */
  hasItsValueBetweenItsLimits: () =>
    Observation.that('the value of the order timeline lies between its minimum and its maximum', async (actor) => {
      const page = actor.abilityTo(BrowseTheWeb).getPage();
      await expect(track(page), 'the order timeline').toHaveAttribute('aria-valuenow', /^\d+$/);
      const read = async (name: string) => Number.parseInt((await track(page).getAttribute(name)) ?? '', 10);
      const [min, max, now] = [await read('aria-valuemin'), await read('aria-valuemax'), await read('aria-valuenow')];
      expect(min, 'minimum').toBe(0);
      expect(now, 'value above the minimum').toBeGreaterThanOrEqual(min);
      expect(now, 'value below the maximum').toBeLessThanOrEqual(max);
    }),

  showsAFocusRingOfAtLeast3Px: () =>
    Observation.that('the order timeline shows a focus ring of at least 3 px', (actor) =>
      actor.checks(CheckLayout.of(track, trackNow).hasStyleOfAtLeast('outline-width', 3)),
    ),

  isAtItsLastMonth: () =>
    Observation.that('the order timeline is at its last month', async (actor) => {
      const page = actor.abilityTo(BrowseTheWeb).getPage();
      const max = (await track(page).getAttribute('aria-valuemax')) ?? '';
      await actor.checks(CheckElement.of(track, trackNow).hasAttribute('aria-valuenow', max));
    }),

  isAtItsFirstMonth: () =>
    Observation.that('the order timeline is at its first month', (actor) =>
      actor.checks(CheckElement.of(track, trackNow).hasAttribute('aria-valuenow', '0')),
    ),

  hasMovedOnFromItsFirstMonth: () =>
    Observation.that('the order timeline has moved on from its first month', (actor) =>
      actor.checks(CheckElement.of(track, trackNow).hasAttribute('aria-valuenow', /^[1-9]\d*$/)),
    ),

  /** The hover pill is shown wholly to the left of the track. */
  showsTheHoverPillLeftOfTheTrack: () =>
    Observation.that('the hover pill is shown wholly to the left of the track', (actor) =>
      actor.checks(
        CheckElement.of(TimelineLocators.hoverPill, 'the hover pill').isShown(),
        CheckLayout.of(TimelineLocators.hoverPill, 'the hover pill').isLeftOf(track, 'the track'),
      ),
    ),

  /** The first group header sticks and is 40 px high. */
  sticksTheFirstGroupHeader: () =>
    Observation.that('the first group header sticks and is 40 px high', (actor) =>
      actor.checks(
        CheckElement.of(nthOf(OrdersLocators.groupHeads, 0), 'the first group header').isShown(),
        CheckLayout.of(nthOf(OrdersLocators.groupHeads, 0), 'the first group header').hasStyle('position', 'sticky'),
        CheckLayout.of(nthOf(OrdersLocators.groupHeads, 0), 'the first group header').isAboutHigh(40),
      ),
    ),
};

