/**
 * @fileoverview Steps for the card hierarchy and the 48 px touch targets (contract 5.2b, 2026-12-10 (d)).
 * @module steps/cards
 */
import { expect } from '@playwright/test';
import { Then } from '../screenplay/fixtures/bdd';
import { Ensure } from '../screenplay/checks/Ensure';
import { TheBox, TheStyle, TheText } from '../screenplay/questions/page';
import {
  billedHeadlineOf,
  cardButtonsOf,
  InvoicesList,
  moveBarButtons,
  nthOf,
  orderCardsBilledTo,
  statusOf,
  tickLabelOf,
} from '../screenplay/ui/targets';

/** Pixels the contract promises, less a half pixel for sub-pixel layout. */
const AT_LEAST_48 = 47.5;
const AT_LEAST_8 = 7.5;

const firstCardOf = (cast: { customer(alias: string): { name: string } }, alias: string) => nthOf(orderCardsBilledTo(cast.customer(alias).name), 0);

Then('the headline of a card of customer {string} is at least 18 px and bold', async ({ cast }, alias: string) => {
  const anna = cast.theOnlyActor();
  const headline = billedHeadlineOf(firstCardOf(cast, alias));
  await anna.checks(Ensure.isShown(headline, 'the headline of the card'));
  expect(await anna.asks(TheStyle.pixelsOf(headline, 'font-size')), 'headline size in px').toBeGreaterThanOrEqual(18);
  expect(await anna.asks(TheStyle.pixelsOf(headline, 'font-weight')), 'headline weight').toBeGreaterThanOrEqual(600);
});

Then('a card of customer {string} shows its status once', async ({ cast }, alias: string) => {
  const anna = cast.theOnlyActor();
  const card = firstCardOf(cast, alias);
  await anna.checks(Ensure.hasCount(statusOf(card), 'the status badges on the card', 1));
  const badge = (await anna.asks(TheText.of(statusOf(card)))).trim();
  const whole = await anna.asks(TheText.of(card));
  // Counts only: the words stay out of the failure message.
  expect(whole.split(badge).length - 1, 'times the status words appear on the card').toBe(1);
});

Then(
  'a card of customer {string} has a line with its DO number, a date such as {string} and its item count',
  async ({ cast }, alias: string, _example: string) => {
    const whole = await cast.theOnlyActor().asks(TheText.of(firstCardOf(cast, alias)));
    // `DO-000123 · Dec 13, 2026 · 2 items`: one line, tabular figures, the date written out.
    expect(whole, 'a line of figures').toMatch(/DO-\d{6} · [A-Z][a-z]{2} \d{1,2}, \d{4} · \d+ items?/);
  },
);

Then('the tick box of a card of customer {string} is at least 48 px by 48 px', async ({ cast }, alias: string) => {
  const anna = cast.theOnlyActor();
  const label = tickLabelOf(firstCardOf(cast, alias));
  await anna.checks(Ensure.isShown(label, 'the tick box square'));
  const box = await anna.asks(TheBox.of(label));
  expect(box?.width ?? 0, 'width').toBeGreaterThanOrEqual(AT_LEAST_48);
  expect(box?.height ?? 0, 'height').toBeGreaterThanOrEqual(AT_LEAST_48);
});

Then('every button on the cards of customer {string} is at least 48 px high', async ({ cast }, alias: string) => {
  const anna = cast.theOnlyActor();
  const buttons = cardButtonsOf(orderCardsBilledTo(cast.customer(alias).name));
  await anna.checks(Ensure.isShown(buttons, 'a button on a card'));
  const boxes = await anna.asks(TheBox.ofAll(buttons));
  expect(boxes.length, 'buttons found').toBeGreaterThan(0);
  for (const box of boxes) expect(box.height, 'button height').toBeGreaterThanOrEqual(AT_LEAST_48);
});

Then('the buttons on a card of customer {string} are at least 8 px apart', async ({ cast }, alias: string) => {
  const boxes = await cast.theOnlyActor().asks(TheBox.ofAll(cardButtonsOf(firstCardOf(cast, alias))));
  expect(boxes.length, 'buttons found').toBeGreaterThan(1);
  const sorted = [...boxes].sort((a, b) => a.x - b.x);
  for (let i = 1; i < sorted.length; i += 1) {
    const before = sorted[i - 1]!;
    const here = sorted[i]!;
    const sameRow = Math.abs(before.y - here.y) < 4;
    if (sameRow) expect(here.x - (before.x + before.width), 'gap between buttons').toBeGreaterThanOrEqual(AT_LEAST_8);
  }
});

Then('every button in the move bar is at least 48 px high', async ({ cast }) => {
  const anna = cast.theOnlyActor();
  await anna.checks(Ensure.isShown(moveBarButtons, 'a move bar button'));
  for (const box of await anna.asks(TheBox.ofAll(moveBarButtons))) expect(box.height, 'move bar button height').toBeGreaterThanOrEqual(AT_LEAST_48);
});

Then('no invoice card carries a note that repeats its badge', async ({ cast }) => {
  const anna = cast.theOnlyActor();
  await anna.checks(Ensure.isShown(InvoicesList.cards, 'an invoice card'));
  // The note may say `Edit in progress`, `Changes to INV-…` or `Replaced by INV-…`; never the status itself.
  const repeats = /^(Draft|Issued|Unpaid|Paid|Voided|Not Issued)(\s·\s.+)?$/;
  for (const note of await anna.asks(TheText.ofAll(InvoicesList.note))) {
    expect(repeats.test(note.trim()), 'a note that repeats the badge').toBe(false);
  }
});
