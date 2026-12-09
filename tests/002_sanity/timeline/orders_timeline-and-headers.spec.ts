/**
 * @fileoverview Sanity: sticky group headers and the Classic scrubber as a keyboard slider (contract 5.2d,
 * 2026-12-10 (d)): each group header is sticky and 40 px high under the pinned stack; the scrubber is a keyboard
 * slider with its pills to the left of the 48 px track.
 * @category Sanity Tests
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { given, then, when } from '../../../screenplay/bdd/BddHelpers';
import { TheTimeline } from '../../../screenplay/questions/timeline/TheTimeline';
import { OpenTheApp } from '../../../screenplay/tasks/navigation/OpenTheApp';
import { OpenTheOrdersList } from '../../../screenplay/tasks/navigation/OpenTheOrdersList';
import { ConfirmTheListSpansMoreThanOneMonth } from '../../../screenplay/tasks/timeline/ConfirmTheListSpansMoreThanOneMonth';
import { FocusTheOrderTimeline } from '../../../screenplay/tasks/timeline/FocusTheOrderTimeline';
import { PressAKeyOnTheOrderTimeline } from '../../../screenplay/tasks/timeline/PressAKeyOnTheOrderTimeline';
import { RestTheMouseOnTheOrderTimeline } from '../../../screenplay/tasks/timeline/RestTheMouseOnTheOrderTimeline';

test.describe('Sticky headers and the Classic scrubber', { tag: ['@sanity', '@needs-identity', '@timeline'] }, () => {
  // Background: the manager is on the first screen.
  test.beforeEach(async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheApp.now());
  });

  test('group headers are sticky and 40 px high', async ({ manager }) => {
    await when(manager).performs(OpenTheOrdersList.now());
    await then(manager).shouldSee(TheTimeline.sticksTheFirstGroupHeader());
  });

  test('the Classic scrubber is a vertical slider with a spoken value', async ({ manager }) => {
    await when(manager).performs(OpenTheOrdersList.now());
    await then(manager)
      .shouldSee(TheTimeline.isAVerticalSliderThatCanBeFocused())
      .and(TheTimeline.hasWordsForItsValue())
      .and(TheTimeline.hasItsValueBetweenItsLimits());
  });

  test('the slider has a visible focus ring', async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheOrdersList.now());
    await when(manager).performs(FocusTheOrderTimeline.now());
    await then(manager).shouldSee(TheTimeline.showsAFocusRingOfAtLeast3Px());
  });

  test('the End key goes to the last month', async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheOrdersList.now()).and(ConfirmTheListSpansMoreThanOneMonth.now());
    await when(manager).performs(PressAKeyOnTheOrderTimeline.key('End'));
    await then(manager).shouldSee(TheTimeline.isAtItsLastMonth());
  });

  test('the Home key goes to the first month', async ({ manager }) => {
    await given(manager)
      .wasAbleTo(OpenTheOrdersList.now())
      .and(ConfirmTheListSpansMoreThanOneMonth.now())
      .and(PressAKeyOnTheOrderTimeline.key('End'));
    await when(manager).performs(PressAKeyOnTheOrderTimeline.key('Home'));
    await then(manager).shouldSee(TheTimeline.isAtItsFirstMonth());
  });

  test('the ArrowDown key moves on from the first month', async ({ manager }) => {
    await given(manager)
      .wasAbleTo(OpenTheOrdersList.now())
      .and(ConfirmTheListSpansMoreThanOneMonth.now())
      .and(PressAKeyOnTheOrderTimeline.key('Home'));
    await when(manager).performs(PressAKeyOnTheOrderTimeline.key('ArrowDown'));
    await then(manager).shouldSee(TheTimeline.hasMovedOnFromItsFirstMonth());
  });

  test('the hover pill sits wholly left of the track', async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheOrdersList.now());
    await when(manager).performs(RestTheMouseOnTheOrderTimeline.now());
    await then(manager).shouldSee(TheTimeline.showsTheHoverPillLeftOfTheTrack());
  });
});
