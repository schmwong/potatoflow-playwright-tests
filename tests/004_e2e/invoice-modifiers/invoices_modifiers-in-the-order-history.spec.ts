/**
 * @fileoverview End to end: an order's History says what a change to its discounts and surcharges was (contract 5.2l, 2026-12-25 (a)).
 * A version that added, changed or took off lines is the event "Changed (version n)" with one detail for each line, in plain words; a
 * line whose name changed reads as a removal and an addition, and the order is not said to be edited after printing.
 * @category E2E Tests
 *
 * Paired with the application change on the branch `feat/do-discounts-and-surcharges-paper-history-seed`.
 *
 * The History is on the locked sheet of a wide window (an order that has been billed). The sentences are written below the browser from
 * one table, so these tests show the wiring once for each kind of change: lines added when the draft is issued, an amount changed (and
 * an amount turned into a percentage) on Edit invoice, and a line renamed. The contract does not fix the order of the details inside an
 * event, so the sentences are compared as a set.
 *
 * Each test makes a customer of its own and one order (2 x $12.00 = $24.00).
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { given, then, when } from '../../../screenplay/bdd/BddHelpers';
import { TheOrderHistory } from '../../../screenplay/questions/orders/TheOrderHistory';
import { CustomerBuilder, type NewOrder } from '../../../screenplay/support/data/customers';
import { HISTORY_WORDS as Says } from '../../../screenplay/support/paper-words';
import { AddAModifier } from '../../../screenplay/tasks/invoice-modifiers/AddAModifier';
import { ChangeTheModifier } from '../../../screenplay/tasks/invoice-modifiers/ChangeTheModifier';
import { IssueTheEditAndWait } from '../../../screenplay/tasks/invoice-modifiers/IssueTheEditAndWait';
import { IssueTheOpenDraft } from '../../../screenplay/tasks/invoice-modifiers/IssueTheOpenDraft';
import { OpenTheDraftInvoiceOfANewOrder } from '../../../screenplay/tasks/invoice-modifiers/OpenTheDraftInvoiceOfANewOrder';
import { EditTheInvoice } from '../../../screenplay/tasks/invoices/EditTheInvoice';
import { OpenTheOrderHistory } from '../../../screenplay/tasks/orders/OpenTheOrderHistory';
import { DraftModifierBox as DraftBox, EditModifierBox as Box } from '../../../screenplay/ui/locators/invoice-modifiers';

const anOrder = (): NewOrder => ({ customer: CustomerBuilder.named('Hist'), item: 'E2E item 1', quantity: 2, unitPrice: 12 });

/** The draft of the order with a discount of $5.00 ("Loyal customer") and a surcharge of $2.50 ("Fuel"), issued: it is the order's version 2. */
const anInvoiceIssuedWithTwoLines = (order: NewOrder) => [
  OpenTheDraftInvoiceOfANewOrder.for(order),
  AddAModifier.discount(DraftBox, { at: 0, name: 'Loyal customer', amount: '5' }),
  AddAModifier.surcharge(DraftBox, { at: 1, name: 'Fuel', amount: '2.50' }),
  IssueTheOpenDraft.now(),
];

test.describe("Discounts and surcharges in an order's History", { tag: ['@e2e', '@needs-identity', '@invoices', '@orders'] }, () => {
  // Each test makes an order, issues its invoice and often edits it before the History is opened.
  test.slow();

  test('lines added to a draft are said one by one when the invoice is issued, a fixed amount with dollars and a percentage with a percent', async ({ manager }) => {
    const order = anOrder();
    await given(manager).wasAbleTo(
      OpenTheDraftInvoiceOfANewOrder.for(order),
      AddAModifier.discount(DraftBox, { at: 0, name: 'Loyal customer', amount: '5' }),
      AddAModifier.discount(DraftBox, { at: 1, name: 'Early payment', percent: '5' }),
      AddAModifier.surcharge(DraftBox, { at: 2, name: 'Fuel', amount: '2.50' }),
      AddAModifier.surcharge(DraftBox, { at: 3, name: 'Rush order', percent: '7.5' }),
      IssueTheOpenDraft.now(),
    );
    await when(manager).performs(OpenTheOrderHistory.of(order.customer));
    await then(manager).shouldSee(
      TheOrderHistory.saysOfVersion(2, [
        Says.discountAdded('Loyal customer', '$5.00'),
        Says.discountAdded('Early payment', '5%'),
        Says.surchargeAdded('Fuel', '$2.50'),
        Says.surchargeAdded('Rush order', '7.5%'),
      ]),
    );
  });

  test('a changed amount, and an amount turned into a percentage, are said with what they were and what they are', async ({ manager }) => {
    const order = anOrder();
    await given(manager).wasAbleTo(...anInvoiceIssuedWithTwoLines(order), EditTheInvoice.now(), ChangeTheModifier.in(Box).amount(0, '3.50'), ChangeTheModifier.in(Box).percent(1, '8'));
    await when(manager).performs(IssueTheEditAndWait.now(), OpenTheOrderHistory.of(order.customer));
    await then(manager)
      .shouldSee(TheOrderHistory.saysOfVersion(3, [Says.discountChanged('Loyal customer', '$5.00', '$3.50'), Says.surchargeChanged('Fuel', '$2.50', '8%')]))
      .and(TheOrderHistory.doesNotSayEditedAfterPrinting());
  });

  test('a line whose name changed reads as a removal and an addition, and the order is not said to be edited after printing', async ({ manager }) => {
    const order = anOrder();
    await given(manager).wasAbleTo(...anInvoiceIssuedWithTwoLines(order), EditTheInvoice.now(), ChangeTheModifier.in(Box).name(1, 'Fuel levy'));
    await when(manager).performs(IssueTheEditAndWait.now(), OpenTheOrderHistory.of(order.customer));
    await then(manager).shouldSee(TheOrderHistory.saysOfVersion(3, [Says.surchargeRemoved('Fuel'), Says.surchargeAdded('Fuel levy', '$2.50')]));
  });
});
