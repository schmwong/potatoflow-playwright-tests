/**
 * @fileoverview Steps for the smoke tier: the app boots, the first screens load, the 2026-12-10 (d) toolbar is as promised.
 * @module steps/smoke
 */
import { expect } from '@playwright/test';
import { Then } from '../screenplay/fixtures/bdd';
import { Ensure } from '../screenplay/checks/Ensure';
import { TheBrowserReport, TheRoomTaken } from '../screenplay/questions/page';
import { REMOVED_IN_2026_12_10 } from '../screenplay/ui/removed-ids';
import { OrdersList, removedTarget, Screen, Stack, Timeline } from '../screenplay/ui/targets';

Then('{word} sees the set-up screen', async ({ cast }, name: string) => {
  await cast.actorNamed(name).checks(Ensure.isShown(Screen.setup, 'the set-up screen'));
});

Then('nothing was logged as an error for {word}', async ({ cast }, name: string) => {
  const actor = cast.actorNamed(name);
  // Counts only: the text of a console message could carry app detail, and this repository is public.
  expect(await actor.asks(TheBrowserReport.consoleErrors()), 'console errors logged').toBe(0);
  expect(await actor.asks(TheBrowserReport.pageErrors()), 'uncaught page errors').toBe(0);
});

Then('{word} sees the delivery order list', async ({ cast }, name: string) => {
  await cast.actorNamed(name).checks(Ensure.isShown(Screen.orders, 'the delivery order screen'), Ensure.isShown(OrdersList.list, 'the order list'));
});

Then('the delivery order list is on the Classic timeline', async ({ cast }) => {
  await cast
    .theOnlyActor()
    .checks(
      Ensure.hasAttribute(OrdersList.list, 'the order list', 'data-timeline', 'classic'),
      Ensure.isShown(Timeline.ordersTrack, 'the Classic scrubber'),
    );
});

Then('the Ruler is not drawn for {word}', async ({ cast }, name: string) => {
  await cast.actorNamed(name).checks(Ensure.isAbsent(Timeline.rulerRail, 'the Ruler rail'));
});

Then('none of the ids removed on 2026-12-10 is on the screen', async ({ cast }) => {
  await cast.theOnlyActor().checks(...REMOVED_IN_2026_12_10.map((id) => Ensure.isAbsent(removedTarget(id), `the removed id ${id}`)));
});

Then('the pinned stack holds no hidden line that still takes room', async ({ cast }) => {
  const actor = cast.theOnlyActor();
  await actor.checks(Ensure.isShown(Stack.top, 'the pinned stack'));
  expect(await actor.asks(TheRoomTaken.byHiddenChildrenOf(Stack.children)), 'hidden lines that keep their room').toBe(0);
});
