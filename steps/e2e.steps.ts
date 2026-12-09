/**
 * @fileoverview Steps for the end-to-end journeys: order to draft invoice, moves, issue, void, undo.
 * Numbers never change and each record sits in the bucket its state says (contract 2026-12-09 (a), 2026-12-10 (d)).
 * @module steps/e2e
 */
import { expect } from '@playwright/test';
import { Then, When } from '../screenplay/fixtures/bdd';
import { Ensure } from '../screenplay/checks/Ensure';
import { Click } from '../screenplay/interactions/Click';
import { TheCount, TheText } from '../screenplay/questions/page';
import {
  IssueTheInvoice,
  UndoTheVoid,
  VoidTheInvoice,
} from '../screenplay/tasks/business/invoices';
import { OpenTheOrdersList } from '../screenplay/tasks/business/lists';
import { LAST_ORDER_NUMBER } from '../screenplay/tasks/business/orders';
import { doing } from '../screenplay/tasks/compose';
import {
  invoiceCardsBilledTo,
  invoiceLinkOf,
  invoiceOpenOf,
  InvoicesList,
  invoiceTitleOf,
  InvoiceScreen,
  nthOf,
  orderCardsBilledTo,
  statusOf,
} from '../screenplay/ui/targets';
import { INVOICE_NUMBER_NOTED } from './support';

Then('the order of customer {string} is on a draft invoice', async ({ cast }, alias: string) => {
  const card = nthOf(orderCardsBilledTo(cast.customer(alias).name), 0);
  await cast.theOnlyActor().checks(
    Ensure.hasAttribute(card, 'the order card', 'data-stage', 'draft-invoice'),
    Ensure.containsText(invoiceLinkOf(card), 'the link to its invoice', /draft invoice/i),
  );
});

Then('customer {string} has {int} draft invoice(s) with no number yet', async ({ cast }, alias: string, count: number) => {
  const anna = cast.theOnlyActor();
  const drafts = invoiceCardsBilledTo(cast.customer(alias).name, 'DRAFT');
  await anna.checks(Ensure.hasCount(drafts, 'the draft invoices of that customer', count));
  for (const title of await anna.asks(TheText.ofAll(invoiceTitleOf(drafts)))) expect(title.trim(), 'a draft invoice has no number').toBe('Draft invoice');
});

When('{word} opens the draft invoice of customer {string}', async ({ cast }, name: string, alias: string) => {
  const card = invoiceCardsBilledTo(cast.customer(alias).name, 'DRAFT');
  await cast.actorNamed(name).attemptsTo(doing('opens the draft invoice', Click.on(invoiceOpenOf(card), 'the draft invoice card')));
});

When('{word} opens the issued invoice of customer {string}', async ({ cast }, name: string, alias: string) => {
  const card = invoiceCardsBilledTo(cast.customer(alias).name, 'ISSUED');
  await cast.actorNamed(name).attemptsTo(doing('opens the issued invoice', Click.on(invoiceOpenOf(card), 'the issued invoice card')));
});

When('{word} issues the invoice', async ({ cast }, name: string) => {
  await cast.actorNamed(name).attemptsTo(IssueTheInvoice.now());
});

When('{word} voids the invoice', async ({ cast }, name: string) => {
  await cast.actorNamed(name).attemptsTo(VoidTheInvoice.now());
});

When('{word} undoes the void', async ({ cast }, name: string) => {
  await cast.actorNamed(name).attemptsTo(UndoTheVoid.now());
});

When('{word} goes back from the invoice', async ({ cast }, name: string) => {
  await cast.actorNamed(name).attemptsTo(doing('goes back from the invoice', Click.on(InvoiceScreen.back, 'Back')));
});

Then('the invoice is in the {word} bucket', async ({ cast }, bucket: string) => {
  const slug = { Unpaid: 'unpaid', Voided: 'voided', Paid: 'paid', 'Not Issued': 'not-issued' }[bucket];
  if (!slug) throw new Error(`Not a bucket: ${bucket}`);
  await cast.theOnlyActor().checks(Ensure.hasAttribute(InvoiceScreen.bucket, 'the invoice bucket', 'data-bucket', slug));
});

Then('customer {string} has an issued invoice with a number', async ({ cast }, alias: string) => {
  const anna = cast.theOnlyActor();
  const issued = invoiceCardsBilledTo(cast.customer(alias).name, 'ISSUED');
  await anna.checks(Ensure.hasCount(issued, 'the issued invoices of that customer', 1));
  expect((await anna.asks(TheText.of(invoiceTitleOf(issued)))).trim(), 'an issued invoice has a number').toMatch(/^INV-\d{6}$/);
});

Then('{word} notes the invoice number of customer {string}', async ({ cast }, name: string, alias: string) => {
  const anna = cast.actorNamed(name);
  const issued = invoiceCardsBilledTo(cast.customer(alias).name, 'ISSUED');
  anna.remember(INVOICE_NUMBER_NOTED, (await anna.asks(TheText.of(invoiceTitleOf(issued)))).trim());
});

Then('customer {string} has an issued invoice with the number {word} noted', async ({ cast }, alias: string, name: string) => {
  const anna = cast.actorNamed(name);
  const issued = invoiceCardsBilledTo(cast.customer(alias).name, 'ISSUED');
  await anna.checks(Ensure.hasCount(issued, 'the issued invoices of that customer', 1));
  expect((await anna.asks(TheText.of(invoiceTitleOf(issued)))).trim(), 'the invoice number is unchanged').toBe(anna.recall(INVOICE_NUMBER_NOTED));
});

Then('the order of customer {string} still has the number it was made with', async ({ cast }, alias: string) => {
  const anna = cast.theOnlyActor();
  // Back from the invoice list to the first screen, then to the order list, where the card says its number.
  await anna.attemptsTo(
    doing('goes back to the first screen', Click.on(InvoicesList.back, 'Back')),
    OpenTheOrdersList.now(),
  );
  const card = nthOf(orderCardsBilledTo(cast.customer(alias).name), 0);
  await anna.checks(Ensure.isShown(card, 'the order card'));
  expect(await anna.asks(TheText.of(card)), 'the card carries the number the order was made with').toContain(anna.recall(LAST_ORDER_NUMBER));
  expect(await anna.asks(TheCount.of(statusOf(card))), 'one status badge').toBe(1);
});
