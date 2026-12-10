/**
 * @fileoverview Sanity: changing an issued invoice on a desktop edits its items on the paper (contract 2026-12-11 (d)).
 * @category Sanity Tests
 *
 * Paired with the application change on the branch `fix/desktop-invoice-sheet-editor`.
 *
 * Each test makes its own order (2 × $12.50 = $25.00) for a customer of its own, issues its invoice and opens Edit
 * invoice on the desktop window (1280 px wide, a mouse: the panel beside the paper). Item and order locators are
 * scoped to the `n`-th `invoice-edit-order`, the orders to put on to `invoice-edit-others`. A contract run has no
 * letterhead, so `invoice-edit-no-letterhead` stands in place of `invoice-paper` and the order blocks sit in the screen
 * itself: the paper and `invoice-paper-total` are not asserted. Figures from the seeded world are not used: the test's
 * own order fixes the sums.
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { given, then, when } from '../../../screenplay/bdd/BddHelpers';
import { TheInvoiceEdit } from '../../../screenplay/questions/invoices/TheInvoiceEdit';
import { CustomerBuilder, type NewOrder } from '../../../screenplay/support/data/customers';
import { CancelTheEdit } from '../../../screenplay/tasks/invoices/CancelTheEdit';
import { ChangeTheQuantity } from '../../../screenplay/tasks/invoices/ChangeTheQuantity';
import { EditTheInvoice } from '../../../screenplay/tasks/invoices/EditTheInvoice';
import { MakeAnIssuedInvoice } from '../../../screenplay/tasks/invoices/MakeAnIssuedInvoice';
import { NoteTheInvoiceFigures } from '../../../screenplay/tasks/invoices/NoteTheInvoiceFigures';

const anOrder = (): NewOrder => ({ customer: CustomerBuilder.named('Edit'), item: 'E2E item 1', quantity: 2, unitPrice: 12.5 });

test.describe('Editing an issued invoice on the paper', { tag: ['@sanity', '@needs-identity', '@invoices'] }, () => {
  // Each test makes an order and issues its invoice through the screens before the step under test.
  test.slow();

  test('the items are boxes on the paper, with the amounts as made', async ({ manager }) => {
    await given(manager).wasAbleTo(MakeAnIssuedInvoice.for(anOrder()));
    await when(manager).performs(EditTheInvoice.now());
    await then(manager).shouldSee(TheInvoiceEdit.editsTheLinesOnThePaper()).and(TheInvoiceEdit.showsTheSumEverywhere('$25.00'));
  });

  test('the panel keeps the buttons, the summary and the total, and no text boxes', async ({ manager }) => {
    await given(manager).wasAbleTo(MakeAnIssuedInvoice.for(anOrder()));
    await when(manager).performs(EditTheInvoice.now());
    await then(manager).shouldSee(TheInvoiceEdit.keepsOnlyTheButtonsAndTotalsInThePanel());
  });

  test('the orders that can be put on are under the paper', async ({ manager }) => {
    await given(manager).wasAbleTo(MakeAnIssuedInvoice.for(anOrder()));
    await when(manager).performs(EditTheInvoice.now());
    await then(manager).shouldSee(TheInvoiceEdit.listsTheOrdersThatCanBePutOnUnderThePaper());
  });

  test('a new quantity changes the amount, the order total, the summary and the total at once', async ({ manager }) => {
    await given(manager).wasAbleTo(MakeAnIssuedInvoice.for(anOrder())).and(EditTheInvoice.now());
    await when(manager).performs(ChangeTheQuantity.ofItem(0).onOrder(0).to(3));
    await then(manager).shouldSee(TheInvoiceEdit.showsTheSumEverywhere('$37.50'));
  });

  test('Cancel Edit leaves the invoice as it was', async ({ manager }) => {
    await given(manager)
      .wasAbleTo(MakeAnIssuedInvoice.for(anOrder()))
      .and(NoteTheInvoiceFigures.now())
      .and(EditTheInvoice.now())
      .and(ChangeTheQuantity.ofItem(0).onOrder(0).to(3));
    await when(manager).performs(CancelTheEdit.now());
    await then(manager).shouldSee(TheInvoiceEdit.leftTheInvoiceAsItWas());
  });
});
