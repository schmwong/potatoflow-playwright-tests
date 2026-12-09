/**
 * @fileoverview Steps for the sticky group headers and the Classic scrubber as a keyboard slider
 * (contract 5.2d, 2026-12-10 (d)).
 * @module steps/timeline
 */
import { expect, test } from '@playwright/test';
import { Given, Then, When } from '../screenplay/fixtures/bdd';
import { Ensure } from '../screenplay/checks/Ensure';
import { Focus } from '../screenplay/interactions/Focus';
import { Hover } from '../screenplay/interactions/Hover';
import { Press } from '../screenplay/interactions/Press';
import { TheAttribute, TheBox, TheStyle } from '../screenplay/questions/page';
import { nthOf, OrdersList, Timeline } from '../screenplay/ui/targets';

const track = Timeline.ordersTrack;
const numberOf = (value: string | null): number => Number.parseInt(value ?? '', 10);

Then('the first group header sticks and is 40 px high', async ({ cast }) => {
  const anna = cast.theOnlyActor();
  const header = nthOf(OrdersList.groupHeads, 0);
  await anna.checks(Ensure.isShown(header, 'the first group header'));
  expect(await anna.asks(TheStyle.of(header, 'position')), 'position').toBe('sticky');
  expect(Math.abs((await anna.asks(TheBox.of(header)))!.height - 40), 'height away from 40 px').toBeLessThanOrEqual(1);
});

Then('the order timeline is a vertical slider that can be focused', async ({ cast }) => {
  await cast.theOnlyActor().checks(
    Ensure.isShown(track, 'the order timeline'),
    Ensure.hasAttribute(track, 'the order timeline', 'role', 'slider'),
    Ensure.hasAttribute(track, 'the order timeline', 'aria-orientation', 'vertical'),
    Ensure.hasAttribute(track, 'the order timeline', 'tabindex', '0'),
  );
});

Then('its value text is not empty', async ({ cast }) => {
  const text = await cast.theOnlyActor().asks(TheAttribute.of(track, 'aria-valuetext'));
  expect((text ?? '').trim().length, 'words in aria-valuetext').toBeGreaterThan(0);
});

Then('its value lies between its minimum and its maximum', async ({ cast }) => {
  const anna = cast.theOnlyActor();
  const [min, max, now] = await Promise.all(['aria-valuemin', 'aria-valuemax', 'aria-valuenow'].map(async (name) => numberOf(await anna.asks(TheAttribute.of(track, name)))));
  expect(min, 'minimum').toBe(0);
  expect(now, 'value is a number').not.toBeNaN();
  expect(now!, 'value above the minimum').toBeGreaterThanOrEqual(min!);
  expect(now!, 'value below the maximum').toBeLessThanOrEqual(max!);
});

When('{word} focuses the order timeline', async ({ cast }, name: string) => {
  await cast.actorNamed(name).attemptsTo(Focus.on(track, 'the order timeline'));
});

Then('the order timeline shows a focus ring of at least 3 px', async ({ cast }) => {
  const width = await cast.theOnlyActor().asks(TheStyle.pixelsOf(track, 'outline-width'));
  expect(width, 'focus ring width in px').toBeGreaterThanOrEqual(3);
});

Given('the list spans more than one month', async ({ cast }) => {
  const max = numberOf(await cast.theOnlyActor().asks(TheAttribute.of(track, 'aria-valuemax')));
  test.skip(!(max > 0), 'This world has orders in a single month, so the slider keys have nothing to move between.');
});

When('{word} presses {word} on the order timeline', async ({ cast }, name: string, key: string) => {
  await cast.actorNamed(name).attemptsTo(Press.key(key));
});

Then('the order timeline is at its last month', async ({ cast }) => {
  const anna = cast.theOnlyActor();
  const max = await anna.asks(TheAttribute.of(track, 'aria-valuemax'));
  await anna.checks(Ensure.hasAttribute(track, 'the order timeline', 'aria-valuenow', max ?? ''));
});

Then('the order timeline is at its first month', async ({ cast }) => {
  await cast.theOnlyActor().checks(Ensure.hasAttribute(track, 'the order timeline', 'aria-valuenow', '0'));
});

Then('the order timeline has moved on from its first month', async ({ cast }) => {
  await cast.theOnlyActor().checks(Ensure.hasAttribute(track, 'the order timeline', 'aria-valuenow', /^[1-9]\d*$/));
});

When('{word} rests the mouse on the order timeline', async ({ cast }, name: string) => {
  await cast.actorNamed(name).attemptsTo(Hover.over(track, 'the order timeline'));
});

Then('the hover pill is shown wholly to the left of the track', async ({ cast }) => {
  const anna = cast.theOnlyActor();
  await anna.checks(Ensure.isShown(Timeline.hoverPill, 'the hover pill'));
  const pill = await anna.asks(TheBox.of(Timeline.hoverPill));
  const trackBox = await anna.asks(TheBox.of(track));
  expect(pill && trackBox, 'both have a place on the page').toBeTruthy();
  expect(pill!.x + pill!.width, 'right edge of the pill against the left edge of the track').toBeLessThanOrEqual(trackBox!.x + 0.5);
});
