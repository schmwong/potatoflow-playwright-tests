/**
 * @fileoverview End to end: a paper keeps the customer it was written with (contract 5.2e, 2026-12-11 (h)). A printed order
 * shows the names as they were when that version of the order was saved; a printed invoice shows the billed customer's name,
 * address and phone as they were when it was issued; the Customers and invoice screens show the new ones.
 * @category E2E Tests
 *
 * The locked order sheet of a wide window is that paper too (2026-12-11 (j)): its Delivery To, Ordered By and Billed To keep the
 * names the order was saved with.
 *
 * Paired with the application changes on the branches `feat/customer-snapshot-at-issue` and
 * `fix/locked-order-sheet-keeps-saved-customer`.
 *
 * No paper shows until a letterhead is saved, and a contract run has none, so every test first has the account admin save one
 * (saving the same words again changes nothing). It stays for the rest of the run, so this spec sits in the last project:
 * the tests of the invoice edit, which expect none, run earlier. The papers are read on a phone-sized window, which opens
 * the paper views `print-do` and `print-invoice`; the window gets its size back before the next test.
 *
 * Each test makes a customer of its own and changes only that one; the seed customers are never changed.
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { given, then, when } from '../../../screenplay/bdd/BddHelpers';
import { TheLockedOrderSheet } from '../../../screenplay/questions/papers/TheLockedOrderSheet';
import { ThePrintedInvoice } from '../../../screenplay/questions/papers/ThePrintedInvoice';
import { ThePrintedOrder } from '../../../screenplay/questions/papers/ThePrintedOrder';
import { CustomerBuilder, type Customer } from '../../../screenplay/support/data/customers';
import { ChangeTheCustomer } from '../../../screenplay/tasks/customers/ChangeTheCustomer';
import { MakeACustomer } from '../../../screenplay/tasks/customers/MakeACustomer';
import { IssueTheDraftInvoiceOf } from '../../../screenplay/tasks/invoices/IssueTheDraftInvoiceOf';
import { OpenTheInvoice } from '../../../screenplay/tasks/invoices/OpenTheInvoice';
import { SaveTheLetterhead } from '../../../screenplay/tasks/letterhead/SaveTheLetterhead';
import { OpenTheApp } from '../../../screenplay/tasks/navigation/OpenTheApp';
import { OpenTheInvoicesList } from '../../../screenplay/tasks/navigation/OpenTheInvoicesList';
import { RewriteTheOrder } from '../../../screenplay/tasks/orders/RewriteTheOrder';
import { OpenTheLockedOrderSheet } from '../../../screenplay/tasks/papers/OpenTheLockedOrderSheet';
import { OpenTheInvoicePaper } from '../../../screenplay/tasks/papers/OpenTheInvoicePaper';
import { OpenTheOrderPaper } from '../../../screenplay/tasks/papers/OpenTheOrderPaper';

/**
 * The two locked-sheet tests are written but skipped. On the paired build, an order written during the run opens as the
 * editable sheet (`screen-order`, `data-mode="edit"`, with Edit) after its invoice was issued or paid and after the order
 * was voided, and stayed so for 3 minutes and after a reload; only a seeded billed order opens as `screen-order-locked`.
 * Contract 3.5.3 and 3.5.4 say a billed, paid or voided order opens locked. Seeded orders cannot be used: they were
 * written before 2026-12-11 (h), so they keep no names, and the seed customers are never changed by a test.
 */
const LOCKED_SHEET_NOT_REACHED =
  'Blocked: an order written in this run never opens as screen-order-locked (billed, paid or voided), so the locked sheet cannot be read. ' +
  'The contract needs a way to reach one; see the journal.';

test.describe('A paper keeps the customer it was written with', { tag: ['@e2e', '@needs-identity', '@customers', '@orders', '@invoices'] }, () => {
  // Every test makes a customer, an order and often an invoice, changes the customer, then reads a paper.
  test.slow();

  /** The customer as the papers first have them: a name, a phone and an address, all typed by this test. */
  let before: Customer;
  /** The same customer after the edit: another name, phone and address. */
  let after: Customer;

  test.beforeEach(async ({ admin }) => {
    before = { ...CustomerBuilder.named('Snap'), address: 'Original Lane 5' };
    after = { ...CustomerBuilder.named('Moved'), address: 'New Road 98' };
    await given(admin).wasAbleTo(SaveTheLetterhead.named('E2E Letterhead Co'));
  });

  /** The edit every test makes after the paper was written. */
  const theNewDetails = () => ChangeTheCustomer.named(before.name).to({ company: after.name, phone: after.phone, address: after.address });

  test('an issued invoice prints the customer as it was issued, after the customer was edited', async ({ manager }) => {
    await given(manager)
      .wasAbleTo(MakeACustomer.named(before))
      .and(ChangeTheCustomer.named(before.name).to({ address: before.address }))
      .and(IssueTheDraftInvoiceOf.for(before));
    await when(manager).performs(theNewDetails(), OpenTheInvoicePaper.of(after.name));
    await then(manager).shouldSee(ThePrintedInvoice.billsTo(before)).and(ThePrintedInvoice.doesNotBill(after));
  });

  test('the invoice screen shows the new name of a customer whose invoice was already issued', async ({ manager }) => {
    await given(manager).wasAbleTo(MakeACustomer.named(before)).and(IssueTheDraftInvoiceOf.for(before));
    await when(manager).performs(theNewDetails(), OpenTheApp.now(), OpenTheInvoicesList.now(), OpenTheInvoice.issuedOf(after));
    await then(manager).shouldSee(ThePrintedInvoice.screenIsBilledTo(after.name));
  });

  test('a saved order prints the names it was saved with, after the customer was edited', async ({ manager }) => {
    await given(manager).wasAbleTo(MakeACustomer.named(before));
    await when(manager).performs(theNewDetails(), OpenTheOrderPaper.of(after.name));
    await then(manager).shouldSee(ThePrintedOrder.namesTheCustomer(before.name)).and(ThePrintedOrder.doesNotNameTheCustomer(after.name));
  });

  test('a new version of an order is written on the customer as they are that day', async ({ manager }) => {
    await given(manager).wasAbleTo(MakeACustomer.named(before)).and(theNewDetails());
    await when(manager).performs(RewriteTheOrder.of(after), OpenTheOrderPaper.of(after.name));
    await then(manager).shouldSee(ThePrintedOrder.isOrderedBy(after.name));
  });

  test.fixme('the locked order sheet of a wide window shows the names the order was saved with, after the customer was edited', { annotation: { type: 'blocked', description: LOCKED_SHEET_NOT_REACHED } }, async ({ manager }) => {
    await given(manager).wasAbleTo(MakeACustomer.named(before)).and(IssueTheDraftInvoiceOf.for(before));
    await when(manager).performs(theNewDetails(), OpenTheLockedOrderSheet.of(after));
    await then(manager).shouldSee(TheLockedOrderSheet.namesTheCustomer(before.name)).and(TheLockedOrderSheet.doesNotNameTheCustomer(after.name));
  });

  test.fixme('the locked order sheet shows the phone of the billed customer as it is now', { annotation: { type: 'blocked', description: LOCKED_SHEET_NOT_REACHED } }, async ({ manager }) => {
    await given(manager).wasAbleTo(MakeACustomer.named(before)).and(IssueTheDraftInvoiceOf.for(before));
    await when(manager).performs(theNewDetails(), OpenTheLockedOrderSheet.of(after));
    await then(manager).shouldSee(TheLockedOrderSheet.billedPhoneIs(after.phone));
  });

  test('a draft invoice, which is not issued yet, prints the customer as they are now', async ({ manager }) => {
    await given(manager).wasAbleTo(MakeACustomer.named(before));
    await when(manager).performs(theNewDetails(), OpenTheInvoicePaper.of(after.name));
    await then(manager).shouldSee(ThePrintedInvoice.billsTo(after)).and(ThePrintedInvoice.doesNotBill(before));
  });
});
