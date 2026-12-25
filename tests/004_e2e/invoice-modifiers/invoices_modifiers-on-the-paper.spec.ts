/**
 * @fileoverview End to end: the discounts and surcharges are drawn on the invoice paper, and nowhere on the delivery order (contract
 * 5.2l, 2026-12-25 (a)). Under each order's items the paper has one row for each line that comes to more than $0.00, a discount with a
 * plain hyphen and a percentage with its percent in brackets, and its total is the figure of the invoice screen.
 * @category E2E Tests
 *
 * Paired with the application change on the branch `feat/do-discounts-and-surcharges-paper-history-seed`.
 *
 * No paper shows until a letterhead is saved, and a contract run has none, so every test first has the account admin save one (saving the
 * same words again changes nothing). The rule that a line is worked out and written is proved below the browser; these tests show it
 * once on each paper: the draft, the issued invoice, Edit invoice (its lines are the boxes inside the paper, so there it is the total
 * that follows) and the print page of a phone, then that the delivery order has none.
 *
 * Each test makes a customer of its own and one order (2 x $12.00 = $24.00). The seed customers and invoices are never changed.
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { given, then, when } from '../../../screenplay/bdd/BddHelpers';
import { TheInvoiceModifiers } from '../../../screenplay/questions/invoice-modifiers/TheInvoiceModifiers';
import { ThePaperModifiers } from '../../../screenplay/questions/invoice-modifiers/ThePaperModifiers';
import { TheModifierBox } from '../../../screenplay/questions/invoice-modifiers/TheModifierBox';
import { ThePrintedOrder } from '../../../screenplay/questions/papers/ThePrintedOrder';
import { CustomerBuilder, type NewOrder } from '../../../screenplay/support/data/customers';
import { discountOf } from '../../../screenplay/support/modifier-words';
import { paperDiscount, paperSurcharge } from '../../../screenplay/support/paper-words';
import { EditTheInvoice } from '../../../screenplay/tasks/invoices/EditTheInvoice';
import { AddAModifier } from '../../../screenplay/tasks/invoice-modifiers/AddAModifier';
import { ChangeTheModifier } from '../../../screenplay/tasks/invoice-modifiers/ChangeTheModifier';
import { IssueTheOpenDraft } from '../../../screenplay/tasks/invoice-modifiers/IssueTheOpenDraft';
import { OpenTheDraftInvoiceOfANewOrder } from '../../../screenplay/tasks/invoice-modifiers/OpenTheDraftInvoiceOfANewOrder';
import { SaveTheLetterhead } from '../../../screenplay/tasks/letterhead/SaveTheLetterhead';
import { OpenTheInvoicePaper } from '../../../screenplay/tasks/papers/OpenTheInvoicePaper';
import { OpenTheOrderPaper } from '../../../screenplay/tasks/papers/OpenTheOrderPaper';
import { DraftModifierBox as DraftBox, EditModifierBox } from '../../../screenplay/ui/locators/invoice-modifiers';

const anOrder = (): NewOrder => ({ customer: CustomerBuilder.named('Pap'), item: 'E2E item 1', quantity: 2, unitPrice: 12 });

/** The draft of the order, with a discount of $5.00 ("Loyal customer") and a surcharge of $2.50 ("Fuel") typed: $21.50 in all. */
const aDraftWithTwoLines = (order: NewOrder) => [
  OpenTheDraftInvoiceOfANewOrder.for(order),
  AddAModifier.discount(DraftBox, { at: 0, name: 'Loyal customer', amount: '5' }),
  AddAModifier.surcharge(DraftBox, { at: 1, name: 'Fuel', amount: '2.50' }),
];

const TwoLines = [paperDiscount('Loyal customer', '5.00'), paperSurcharge('Fuel', '2.50')];

test.describe('Discounts and surcharges on the invoice paper', { tag: ['@e2e', '@needs-identity', '@invoices'] }, () => {
  // Each test makes an order, opens or issues its invoice and reads a paper.
  test.slow();

  test.beforeEach(async ({ admin }) => {
    await given(admin).wasAbleTo(SaveTheLetterhead.named('E2E Letterhead Co'));
  });

  test('a draft invoice draws each line under the items: a discount with a hyphen, a percent in brackets, and a total that agrees with the screen', async ({ manager }) => {
    await given(manager).wasAbleTo(
      OpenTheDraftInvoiceOfANewOrder.for(anOrder()),
      AddAModifier.discount(DraftBox, { at: 0, name: 'Early payment', percent: '5' }),
      AddAModifier.surcharge(DraftBox, { at: 1, name: 'Rush order', percent: '7.5' }),
    );
    await when(manager).performs(AddAModifier.surcharge(DraftBox, { at: 2, name: 'After-hours delivery', amount: '2.50' }));
    await then(manager)
      .shouldSee(ThePaperModifiers.drawsTheRows([paperDiscount('Early payment (5%)', '1.20'), paperSurcharge('Rush order (7.5%)', '1.80'), paperSurcharge('After-hours delivery', '2.50')]))
      .and(ThePaperModifiers.totalReads('$27.10'), ThePaperModifiers.totalAgreesWithTheScreen());
  });

  test('a line that comes to $0.00 is left off the paper, though its box still shows it', async ({ manager }) => {
    await given(manager).wasAbleTo(
      OpenTheDraftInvoiceOfANewOrder.for(anOrder()),
      AddAModifier.discount(DraftBox, { at: 0, name: 'Early payment', percent: '5' }),
    );
    await when(manager).performs(AddAModifier.discount(DraftBox, { at: 1, name: 'Goodwill', amount: '0' }));
    await then(manager)
      .shouldSee(ThePaperModifiers.drawsTheRows([paperDiscount('Early payment (5%)', '1.20')]))
      .and(
        TheModifierBox.in(DraftBox).showsTheLines([
          { kind: 'Discount', amount: discountOf('1.20'), name: 'Early payment' },
          { kind: 'Discount', amount: discountOf('0.00'), name: 'Goodwill' },
        ]),
        ThePaperModifiers.totalReads('$22.80'),
      );
  });

  test('an issued invoice keeps the lines on its paper, and its total is the one on the screen', async ({ manager }) => {
    await given(manager).wasAbleTo(...aDraftWithTwoLines(anOrder()));
    await when(manager).performs(IssueTheOpenDraft.now());
    await then(manager).shouldSee(ThePaperModifiers.drawsTheRows(TwoLines)).and(ThePaperModifiers.totalReads('$21.50'), TheInvoiceModifiers.issuedTotalIs('$21.50'));
  });

  test('the total on the paper of Edit invoice follows a line as it is typed, and so do the totals beside it', async ({ manager }) => {
    await given(manager).wasAbleTo(...aDraftWithTwoLines(anOrder()), IssueTheOpenDraft.now(), EditTheInvoice.now());
    await when(manager).performs(ChangeTheModifier.in(EditModifierBox).amount(0, '3'));
    await then(manager).shouldSee(ThePaperModifiers.totalReads('$23.50'), TheInvoiceModifiers.editTotalsRead('$23.50'));
  });

  test('the print page of a phone draws the same lines and total', async ({ manager }) => {
    const order = anOrder();
    await given(manager).wasAbleTo(...aDraftWithTwoLines(order), IssueTheOpenDraft.now());
    await when(manager).performs(OpenTheInvoicePaper.of(order.customer.name));
    await then(manager).shouldSee(ThePaperModifiers.drawsTheRows(TwoLines)).and(ThePaperModifiers.totalReads('$21.50'));
  });

  test('the printed delivery order shows no trace of the lines of its invoice', async ({ manager }) => {
    const order = anOrder();
    await given(manager).wasAbleTo(...aDraftWithTwoLines(order), IssueTheOpenDraft.now());
    await when(manager).performs(OpenTheOrderPaper.of(order.customer.name));
    await then(manager).shouldSee(ThePrintedOrder.showsNoTraceOfTheLines(['Loyal customer', 'Fuel']));
  });
});
