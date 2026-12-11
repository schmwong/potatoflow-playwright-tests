/**
 * @fileoverview E2E: from a new order to an issued, voided and restored invoice. Whole journeys a manager makes,
 * through the screens. Numbers (DO-, INV-) never change, and each record is in the bucket its state says
 * (contract 2026-12-09 (a) and 2026-12-10 (d)). The run makes its own customers, so tests never meet each other's orders.
 * @category E2E Tests
 *
 * A journey has several stages. Each stage is a `test.step` with its own When and Then, so the report reads as
 * a story and a failure points at the stage.
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { given, then, when } from '../../../screenplay/bdd/BddHelpers';
import { TheInvoices } from '../../../screenplay/questions/invoices/TheInvoices';
import { TheCustomerLock } from '../../../screenplay/questions/orders/TheCustomerLock';
import { TheOrderCard } from '../../../screenplay/questions/orders/TheOrderCard';
import { CustomerBuilder, type Customer } from '../../../screenplay/support/data/customers';
import { GoBackFromTheInvoice } from '../../../screenplay/tasks/invoices/GoBackFromTheInvoice';
import { IssueTheInvoice } from '../../../screenplay/tasks/invoices/IssueTheInvoice';
import { NoteTheInvoiceNumber } from '../../../screenplay/tasks/invoices/NoteTheInvoiceNumber';
import { OpenTheInvoice } from '../../../screenplay/tasks/invoices/OpenTheInvoice';
import { UndoTheVoid } from '../../../screenplay/tasks/invoices/UndoTheVoid';
import { VoidTheInvoice } from '../../../screenplay/tasks/invoices/VoidTheInvoice';
import { GoBackToTheFirstScreen } from '../../../screenplay/tasks/navigation/GoBackToTheFirstScreen';
import { OpenTheApp } from '../../../screenplay/tasks/navigation/OpenTheApp';
import { OpenTheInvoicesList } from '../../../screenplay/tasks/navigation/OpenTheInvoicesList';
import { OpenTheOrdersList } from '../../../screenplay/tasks/navigation/OpenTheOrdersList';
import { SubmitANewOrder } from '../../../screenplay/tasks/orders/SubmitANewOrder';
import { MoveTickedToNewSoloDrafts } from '../../../screenplay/tasks/ticks/MoveTickedToNewSoloDrafts';
import { MoveTickedToTheOtherDraft } from '../../../screenplay/tasks/ticks/MoveTickedToTheOtherDraft';
import { TickOrder } from '../../../screenplay/tasks/ticks/TickOrder';

test.describe('Order to invoice', { tag: ['@e2e', '@needs-identity', '@orders', '@invoices'] }, () => {
  // Whole journeys of three or four stages through the screens: three times the time of a single-rule test.
  test.slow();

  let alpha: Customer;

  test.beforeEach(() => {
    alpha = CustomerBuilder.named('Alpha');
  });

  test('a saved order is on a draft invoice at once, with no invoice number yet', async ({ manager }) => {
    await given(manager)
      .wasAbleTo(OpenTheApp.now())
      .and(OpenTheOrdersList.now())
      .and(SubmitANewOrder.for({ customer: alpha, item: 'E2E item 1' }))
      .and(OpenTheApp.now());

    await test.step('the order is on a draft invoice', async () => {
      await when(manager).performs(OpenTheOrdersList.now());
      await then(manager).shouldSee(TheOrderCard.of(alpha).isOnADraftInvoice());
    });

    await test.step('the draft invoice has no number yet', async () => {
      await given(manager).wasAbleTo(GoBackToTheFirstScreen.now());
      await when(manager).performs(OpenTheInvoicesList.now());
      await then(manager).shouldSee(TheInvoices.ofTheCustomer(alpha).hasDrafts(1));
    });
  });

  test('Move to Existing Draft puts two orders on one draft and closes the one it emptied', async ({ manager }) => {
    await given(manager)
      .wasAbleTo(OpenTheApp.now())
      .and(OpenTheOrdersList.now())
      .and(SubmitANewOrder.for({ customer: alpha, item: 'E2E item 1', quantity: 1 }))
      .and(SubmitANewOrder.for({ customer: alpha, item: 'E2E item 2', quantity: 2, existingCustomer: true }))
      .and(OpenTheApp.now())
      .and(OpenTheOrdersList.now())
      .and(TickOrder.firstOf(alpha));

    await test.step('move the ticked order to the other draft', async () => {
      await when(manager).performs(MoveTickedToTheOtherDraft.now());
      await then(manager).shouldSee(TheCustomerLock.hasLetGo());
    });

    await test.step('the draft it emptied is closed', async () => {
      await given(manager).wasAbleTo(GoBackToTheFirstScreen.now());
      await when(manager).performs(OpenTheInvoicesList.now());
      await then(manager).shouldSee(TheInvoices.ofTheCustomer(alpha).hasDrafts(1));
    });
  });

  test('New Solo Draft(s) gives each ticked order a draft of its own again', async ({ manager }) => {
    await given(manager)
      .wasAbleTo(OpenTheApp.now())
      .and(OpenTheOrdersList.now())
      .and(SubmitANewOrder.for({ customer: alpha, item: 'E2E item 1', quantity: 1 }))
      .and(SubmitANewOrder.for({ customer: alpha, item: 'E2E item 2', quantity: 2, existingCustomer: true }))
      .and(OpenTheApp.now())
      .and(OpenTheOrdersList.now())
      .and(TickOrder.firstOf(alpha));

    await test.step('put both orders on one draft', async () => {
      await when(manager).performs(MoveTickedToTheOtherDraft.now());
      await then(manager).shouldSee(TheCustomerLock.hasLetGo());
    });

    await test.step('give each order a draft of its own', async () => {
      await given(manager).wasAbleTo(TickOrder.firstOf(alpha)).and(TickOrder.secondOf(alpha));
      await when(manager).performs(MoveTickedToNewSoloDrafts.now());
      await then(manager).shouldSee(TheCustomerLock.hasLetGo());
    });

    await test.step('the customer has two drafts', async () => {
      await given(manager).wasAbleTo(GoBackToTheFirstScreen.now());
      await when(manager).performs(OpenTheInvoicesList.now());
      await then(manager).shouldSee(TheInvoices.ofTheCustomer(alpha).hasDrafts(2));
    });
  });

  test("issuing, voiding and undoing the void keep the order's number and the invoice's number", async ({ manager }) => {
    await given(manager)
      .wasAbleTo(OpenTheApp.now())
      .and(OpenTheOrdersList.now())
      .and(SubmitANewOrder.for({ customer: alpha, item: 'E2E item 1' }))
      .and(OpenTheApp.now())
      .and(OpenTheInvoicesList.now())
      .and(OpenTheInvoice.draftOf(alpha));

    await test.step('issue the invoice', async () => {
      await when(manager).performs(IssueTheInvoice.now());
      await then(manager).shouldSee(TheInvoices.isInTheBucket('Unpaid'));
    });

    await test.step('back on the list the issued invoice has a number', async () => {
      await when(manager).performs(GoBackFromTheInvoice.now());
      await then(manager).shouldSee(TheInvoices.ofTheCustomer(alpha).hasAnIssuedInvoiceWithANumber());
    });

    await test.step('void the invoice', async () => {
      await given(manager).wasAbleTo(NoteTheInvoiceNumber.of(alpha)).and(OpenTheInvoice.issuedOf(alpha));
      await when(manager).performs(VoidTheInvoice.now());
      await then(manager).shouldSee(TheInvoices.isInTheBucket('Voided'));
    });

    await test.step('undo the void', async () => {
      await when(manager).performs(UndoTheVoid.now());
      await then(manager).shouldSee(TheInvoices.saysItWasRestoredAsANewDraft());
    });

    await test.step('issue the restored draft', async () => {
      await given(manager).wasAbleTo(GoBackFromTheInvoice.now()).and(OpenTheInvoice.draftOf(alpha));
      await when(manager).performs(IssueTheInvoice.now());
      await then(manager).shouldSee(TheInvoices.isInTheBucket('Unpaid'));
    });

    await test.step("the invoice keeps its number after it was voided and issued again", async () => {
      await when(manager).performs(GoBackFromTheInvoice.now());
      await then(manager).shouldSee(TheInvoices.ofTheCustomer(alpha).hasAnIssuedInvoiceWithTheNotedNumber());
    });

    await test.step('the order keeps the number it was made with', async () => {
      await given(manager).wasAbleTo(GoBackToTheFirstScreen.now());
      await when(manager).performs(OpenTheOrdersList.now());
      await then(manager).shouldSee(TheOrderCard.of(alpha).stillHasTheNumberItWasMadeWith());
    });
  });
});
