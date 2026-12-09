/**
 * @fileoverview Steps for the integration tier: what is remembered across reloads and screens, and the
 * screen against the server for the same person.
 * @module steps/integration
 */
import { expect, test } from '@playwright/test';
import { Given, Then, When } from '../screenplay/fixtures/bdd';
import { Ensure } from '../screenplay/checks/Ensure';
import { Click } from '../screenplay/interactions/Click';
import { Reload } from '../screenplay/interactions/Browser';
import { TheStoredValue } from '../screenplay/questions/page';
import { TheServersAnswer } from '../screenplay/questions/server';
import { doing } from '../screenplay/tasks/compose';
import { billedHeadlineOf, InvoicesList, nthOf, OrdersList, OrderSheet, orderCardsBilledTo } from '../screenplay/ui/targets';

// ---- view preferences ----------------------------------------------------------------------------------------

Then('local storage keeps the density {string}', async ({ cast }, density: string) => {
  const anna = cast.theOnlyActor();
  await anna.checks(
    Ensure.eventually(TheStoredValue.inLocalStorage('potatoflow.view-prefs'), 'the density is kept in local storage', (stored) => {
      expect(JSON.parse(stored ?? '{}').density).toBe(density);
    }),
  );
});

When('{word} reloads the page', async ({ cast }, name: string) => {
  await cast.actorNamed(name).attemptsTo(Reload.thePage());
});

Then('the invoice list has the density {string}', async ({ cast }, density: string) => {
  await cast.theOnlyActor().checks(Ensure.hasAttribute(InvoicesList.list, 'the invoice list', 'data-density', density));
});

Then('the delivery order list is on the Ruler timeline', async ({ cast }) => {
  await cast.theOnlyActor().checks(Ensure.hasAttribute(OrdersList.list, 'the order list', 'data-timeline', 'ruler'));
});

When('{word} turns the order of the delivery orders round', async ({ cast }, name: string) => {
  await cast.actorNamed(name).attemptsTo(doing('turns the order of the list round', Click.on(OrdersList.sortDate, 'the Date order button')));
});

Then('the delivery orders are oldest first', async ({ cast }) => {
  await cast.theOnlyActor().checks(Ensure.hasAttribute(OrdersList.sort, 'the order control', 'data-sort', 'oldest'));
});

When('{word} opens a delivery order of customer {string}', async ({ cast }, name: string, alias: string) => {
  const card = nthOf(orderCardsBilledTo(cast.customer(alias).name), 0);
  await cast.actorNamed(name).attemptsTo(doing('opens a delivery order', Click.on(billedHeadlineOf(card), 'the card')));
});

When('{word} goes back from the order', async ({ cast }, name: string) => {
  await cast.actorNamed(name).attemptsTo(doing('goes back from the order', Click.on(OrderSheet.back, 'Back')));
});

// ---- the screen and the server --------------------------------------------------------------------------------

Then('{word} is told they can only look at orders', async ({ cast }, name: string) => {
  await cast.actorNamed(name).checks(Ensure.isShown(OrdersList.viewOnly, 'the view-only note'));
});

Then('{word} has no way to make a new order on the screen', async ({ cast }, name: string) => {
  await cast.actorNamed(name).checks(Ensure.isAbsent(OrdersList.newOrder, 'the New order button'));
});

Then('{word} has a way to make a new order on the screen', async ({ cast }, name: string) => {
  await cast.actorNamed(name).checks(Ensure.isShown(OrdersList.newOrder, 'the New order button'));
});

Then("the server refuses {word}'s Already Paid request with NOT_ALLOWED", async ({ cast }, name: string) => {
  const answer = await cast.actorNamed(name).asks(TheServersAnswer.toAnAlreadyPaidRequest());
  expect({ status: answer.status, code: answer.code }, 'the answer to a viewer').toEqual({ status: 403, code: 'NOT_ALLOWED' });
});

Then("the server does not refuse {word}'s Already Paid request on role", async ({ cast }, name: string) => {
  const answer = await cast.actorNamed(name).asks(TheServersAnswer.toAnAlreadyPaidRequest());
  expect(answer.code, 'a manager is not refused on role').not.toBe('NOT_ALLOWED');
});

// ---- pending: written in business words, waiting for something the contract does not give ------------------------

const NO_LINE_IDS =
  'The contract does not name the boxes of a draft invoice\'s lines in Edit mode (it lists only "+ Add an item" and Save), so the step cannot find them. ' +
  'Ask for the ids to be added to docs/contract/e2e-contract.md.';
const NO_SEVEN_YEARS =
  'A contract run seeds four orders in one period. The seven-year world is the app\'s local UAT world, which is not available to a run (contract 5.5.10). ' +
  'Ask for a seed that spans years.';

When('{word} changes the quantity of the first line in the Edit mode of the draft invoice of customer {string}', async ({}, _name: string, _alias: string) => {
  test.skip(true, NO_LINE_IDS);
});
Then('the delivery order shows the new quantity and no unsaved change', async () => {
  test.skip(true, NO_LINE_IDS);
});
Given('the world holds orders in each of the last seven years', async () => {
  test.skip(true, NO_SEVEN_YEARS);
});
When('{word} drags the order timeline to its oldest year and lets go', async ({}, _name: string) => {
  test.skip(true, NO_SEVEN_YEARS);
});
Then('the list is read from that year and Back to latest is shown', async () => {
  test.skip(true, NO_SEVEN_YEARS);
});
