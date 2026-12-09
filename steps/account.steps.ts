/**
 * @fileoverview Steps for the account menu (Timeline style, Card density) and for the browser's own zoom
 * (contract 5.2c, 5.2d, 2026-12-10 (d)).
 * @module steps/account
 */
import { expect } from '@playwright/test';
import { Given, Then, When } from '../screenplay/fixtures/bdd';
import { Ensure } from '../screenplay/checks/Ensure';
import { TheAttribute, TheBox, TheBrowserReport } from '../screenplay/questions/page';
import { ChooseCardDensity, ChooseTimelineStyle } from '../screenplay/tasks/business/lists';
import { ChooseFromAccountMenu, WheelWithKey } from '../screenplay/tasks/technical/widgets';
import { AccountMenu, everyMenuEntry, OrdersList } from '../screenplay/ui/targets';
import { DENSITY_NOTED } from './support';

When('{word} opens the account menu', async ({ cast }, name: string) => {
  await cast.actorNamed(name).attemptsTo(ChooseFromAccountMenu.open());
});

When('{word} chooses Compact cards', async ({ cast }, name: string) => {
  await cast.actorNamed(name).attemptsTo(ChooseCardDensity.compact());
});

When('{word} chooses the Ruler timeline', async ({ cast }, name: string) => {
  await cast.actorNamed(name).attemptsTo(ChooseTimelineStyle.ruler());
});

Then('the account menu has the headings {string} and {string}', async ({ cast }, first: string, second: string) => {
  const headings = { 'Timeline style': AccountMenu.headingTimeline, 'Card density': AccountMenu.headingDensity } as const;
  await cast.theOnlyActor().checks(
    Ensure.isShown(headings[first as keyof typeof headings], `the heading ${first}`),
    Ensure.isShown(headings[second as keyof typeof headings], `the heading ${second}`),
  );
});

Then('the account menu has {int} timeline choices and {int} density choices', async ({ cast }, timeline: number, density: number) => {
  await cast.theOnlyActor().checks(
    Ensure.hasCount(AccountMenu.radios, 'the radio choices in the menu', timeline + density),
    Ensure.isShown(AccountMenu.timelineClassic, 'Classic'),
    Ensure.isShown(AccountMenu.timelineRuler, 'Ruler'),
    Ensure.isShown(AccountMenu.densityComfortable, 'Comfortable'),
    Ensure.isShown(AccountMenu.densityCompact, 'Compact'),
    Ensure.isShown(AccountMenu.densityCondensed, 'Condensed'),
  );
});

Then('Classic and Comfortable are the choices made', async ({ cast }) => {
  await cast.theOnlyActor().checks(
    Ensure.hasAttribute(AccountMenu.timelineClassic, 'Classic', 'aria-checked', 'true'),
    Ensure.hasAttribute(AccountMenu.timelineRuler, 'Ruler', 'aria-checked', 'false'),
    Ensure.hasAttribute(AccountMenu.densityComfortable, 'Comfortable', 'aria-checked', 'true'),
    Ensure.hasAttribute(AccountMenu.densityCompact, 'Compact', 'aria-checked', 'false'),
    Ensure.hasAttribute(AccountMenu.densityCondensed, 'Condensed', 'aria-checked', 'false'),
  );
});

Then('every entry in the account menu is at least 48 px high', async ({ cast }) => {
  const anna = cast.theOnlyActor();
  await anna.checks(Ensure.isShown(everyMenuEntry, 'an entry of the account menu'));
  const boxes = await anna.asks(TheBox.ofAll(everyMenuEntry));
  expect(boxes.length, 'entries found').toBeGreaterThan(0);
  for (const box of boxes) expect(box.height, 'entry height').toBeGreaterThanOrEqual(47.5);
});

Then('the account menu is closed', async ({ cast }) => {
  await cast.theOnlyActor().checks(Ensure.isNotShown(AccountMenu.list, 'the account menu'));
});

Then('the delivery order list has the density {string}', async ({ cast }, density: string) => {
  await cast.theOnlyActor().checks(Ensure.hasAttribute(OrdersList.list, 'the order list', 'data-density', density));
});

Given('{word} notes the density of the delivery order list', async ({ cast }, name: string) => {
  const anna = cast.actorNamed(name);
  anna.remember(DENSITY_NOTED, await anna.asks(TheAttribute.of(OrdersList.list, 'data-density')));
});

When('{word} turns the wheel over the delivery order list holding Control', async ({ cast }, name: string) => {
  await cast.actorNamed(name).attemptsTo(WheelWithKey.holding('Control').over(OrdersList.list, 'the order list'));
});

Then('the page did not cancel the wheel', async ({ cast }) => {
  await cast.theOnlyActor().checks(
    Ensure.eventually(TheBrowserReport.instrument(), 'the wheel with Control held reached the window uncancelled', (reading) => {
      const withControl = reading.wheels.filter((wheel) => wheel.ctrl);
      expect(withControl.length, 'wheel events with Control held').toBeGreaterThan(0);
      expect(withControl.some((wheel) => wheel.prevented), 'one was cancelled by the page').toBe(false);
    }),
  );
});

Then('the density of the delivery order list is as {word} noted', async ({ cast }, name: string) => {
  const anna = cast.actorNamed(name);
  expect(await anna.asks(TheAttribute.of(OrdersList.list, 'data-density')), 'density after the wheel').toBe(anna.recall(DENSITY_NOTED));
});
