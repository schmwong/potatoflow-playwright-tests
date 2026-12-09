/**
 * @fileoverview Steps for ticking delivery orders, the customer lock, gathering, and moving
 * (contract 5.2b "Customer lock on ticks", 2026-12-10 (d)).
 * @module steps/ticks
 */
import { expect } from '@playwright/test';
import { Given, Then, When } from '../screenplay/fixtures/bdd';
import { Ensure } from '../screenplay/checks/Ensure';
import { ReduceMotion } from '../screenplay/interactions/Browser';
import { TheAttribute, TheBox, TheBrowserReport, TheText } from '../screenplay/questions/page';
import { ClearTheSelection, MoveTicked, TickOrder, UntickOrder } from '../screenplay/tasks/business/ticks';
import {
  cardsOutsideGathered,
  gatheredCardsBilledTo,
  nthOf,
  OrdersList,
  orderCardsBilledTo,
  theWords,
} from '../screenplay/ui/targets';
import { CARD_ORDER, GLIDES_SO_FAR, orderCard, ordinal } from './support';

When('{word} ticks the {word} order of customer {string}', async ({ cast }, name: string, which: string, alias: string) => {
  await cast.actorNamed(name).attemptsTo(TickOrder.on(orderCard(cast, alias, ordinal[which] ?? 0)));
});

When('{word} moves the ticked orders to the customer\'s other draft invoice', async ({ cast }, name: string) => {
  await cast.actorNamed(name).attemptsTo(MoveTicked.toAnExistingDraft());
});

When('{word} moves the ticked orders to new solo drafts', async ({ cast }, name: string) => {
  await cast.actorNamed(name).attemptsTo(MoveTicked.toNewSoloDrafts());
});

When('{word} lets go by {}', async ({ cast }, name: string, how: string) => {
  const anna = cast.actorNamed(name);
  if (how === 'unticking the last ticked order') {
    await anna.attemptsTo(UntickOrder.on(nthOf(OrdersList.tickedCards, 0)));
  } else if (how === 'clearing the selection') {
    await anna.attemptsTo(ClearTheSelection.now());
  } else if (how === "moving it to the customer's other draft invoice") {
    await anna.attemptsTo(MoveTicked.toAnExistingDraft());
  } else {
    throw new Error(`Not a way of letting go: ${how}`);
  }
});

Given('{word} asks the browser for {word} motion', async ({ cast }, name: string, how: string) => {
  if (how !== 'normal' && how !== 'reduced') throw new Error('Motion is normal or reduced.');
  await cast.actorNamed(name).attemptsTo(ReduceMotion.to(how === 'reduced' ? 'reduce' : 'no-preference'));
});

Given('{word} notes the order of the cards', async ({ cast }, name: string) => {
  const anna = cast.actorNamed(name);
  anna.remember(CARD_ORDER, await anna.asks(TheAttribute.ofAll(OrdersList.cards, 'data-card-key')));
});

Given('{word} notes how many cards have glided so far', async ({ cast }, name: string) => {
  const anna = cast.actorNamed(name);
  anna.remember(GLIDES_SO_FAR, (await anna.asks(TheBrowserReport.instrument())).glides);
});

// ---- what the lock does ------------------------------------------------------------------------------------

Then('every card of customer {string} is greyed, cannot be pressed and says {string}', async ({ cast }, alias: string, words: string) => {
  const anna = cast.theOnlyActor();
  const cards = orderCardsBilledTo(cast.customer(alias).name);
  await anna.checks(
    Ensure.eventually(TheAttribute.ofAll(cards, 'data-muted'), 'every card of that customer is greyed', (values) => {
      expect(values.length).toBeGreaterThan(0);
      expect(values.every((value) => value === 'true')).toBe(true);
    }),
    Ensure.eventually(TheAttribute.ofAll(cards, 'inert'), 'every card of that customer is inert', (values) => {
      expect(values.every((value) => value !== null)).toBe(true);
    }),
    Ensure.containsText((page) => cards(page).first().getByTestId('orders-different-customer'), 'the note on a greyed card', words),
  );
});

Then('the cards of customer {string} are not greyed', async ({ cast }, alias: string) => {
  const cards = orderCardsBilledTo(cast.customer(alias).name);
  await cast.theOnlyActor().checks(
    Ensure.eventually(TheAttribute.ofAll(cards, 'data-muted'), 'no card of that customer is greyed', (values) => {
      expect(values.length).toBeGreaterThan(0);
      expect(values.some((value) => value === 'true')).toBe(false);
    }),
  );
});

Then('the gathered group is at the top of the list', async ({ cast }) => {
  const anna = cast.theOnlyActor();
  await anna.checks(Ensure.isShown(OrdersList.gathered, 'the gathered group'));
  const gathered = await anna.asks(TheBox.of(OrdersList.gathered));
  const others = await anna.asks(TheBox.ofAll(cardsOutsideGathered));
  expect(gathered, 'the gathered group has a place on the page').not.toBeNull();
  for (const box of others) expect(gathered!.y, 'the gathered group is above the other cards').toBeLessThan(box.y);
});

Then('its header says it is choosing orders for customer {string}', async ({ cast }, alias: string) => {
  const { name, phone } = cast.customer(alias);
  await cast.theOnlyActor().checks(Ensure.containsText(OrdersList.gatheredHead, 'the gathered header', `Choosing orders for ${name} · ${phone}`));
});

Then('the gathered group holds {int} orders of customer {string}', async ({ cast }, count: number, alias: string) => {
  await cast.theOnlyActor().checks(Ensure.hasCount(gatheredCardsBilledTo(cast.customer(alias).name), 'the gathered cards of that customer', count));
});

Then('the gathered group holds no order of customer {string}', async ({ cast }, alias: string) => {
  await cast.theOnlyActor().checks(Ensure.hasCount(gatheredCardsBilledTo(cast.customer(alias).name), 'the gathered cards of that customer', 0));
});

Then('the cards are in the order {word} noted', async ({ cast }, name: string) => {
  const anna = cast.actorNamed(name);
  expect(await anna.asks(TheAttribute.ofAll(OrdersList.cards, 'data-card-key')), 'no card moved').toEqual(anna.recall(CARD_ORDER));
});

Then('the move bar counts {int} orders', async ({ cast }, count: number) => {
  await cast.theOnlyActor().checks(Ensure.containsText(OrdersList.moveCount, 'the move bar count', String(count)));
});

Then('at least one card has glided since', async ({ cast }) => {
  const anna = cast.theOnlyActor();
  await anna.checks(
    Ensure.eventually(TheBrowserReport.instrument(), 'a card glided to the group', (reading) => {
      expect(reading.glides).toBeGreaterThan(anna.recall(GLIDES_SO_FAR));
    }),
  );
});

Then('no card has glided since', async ({ cast }) => {
  const anna = cast.theOnlyActor();
  expect((await anna.asks(TheBrowserReport.instrument())).glides, 'cards that glided').toBe(anna.recall(GLIDES_SO_FAR));
});

Then('no group is gathered, no card is greyed and the move bar is gone', async ({ cast }) => {
  await cast.theOnlyActor().checks(
    Ensure.isAbsent(OrdersList.gathered, 'the gathered group'),
    Ensure.isAbsent(OrdersList.moveBar, 'the move bar'),
    Ensure.eventually(TheAttribute.ofAll(OrdersList.cards, 'data-muted'), 'no card is greyed', (values) => {
      expect(values.some((value) => value === 'true')).toBe(false);
    }),
  );
});

Then('the move bar offers Move to Existing Draft… as enabled', async ({ cast }) => {
  await cast.theOnlyActor().checks(Ensure.isEnabled(OrdersList.moveExisting, 'Move to Existing Draft…', true));
});

Then('the move bar offers New Solo Draft\\(s\\)', async ({ cast }) => {
  await cast.theOnlyActor().checks(Ensure.isShown(OrdersList.moveSolo, 'New Solo Draft(s)'));
});

Then('the old hint {string} is not on the screen', async ({ cast }, words: string) => {
  await cast.theOnlyActor().checks(Ensure.isAbsent(theWords(words), 'the old hint'));
});

Then('Move to Existing Draft… is disabled', async ({ cast }) => {
  await cast.theOnlyActor().checks(Ensure.isEnabled(OrdersList.moveExisting, 'Move to Existing Draft…', false));
});

Then('the move bar says this customer has no other open draft invoice', async ({ cast }) => {
  const anna = cast.theOnlyActor();
  await anna.checks(Ensure.isShown(OrdersList.moveHint, 'the move hint'));
  expect(await anna.asks(TheText.of(OrdersList.moveHint))).toContain('This customer has no other open draft invoice.');
});
