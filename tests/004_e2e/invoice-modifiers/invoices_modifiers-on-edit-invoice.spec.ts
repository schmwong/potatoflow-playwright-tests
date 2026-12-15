/**
 * @fileoverview End to end: discounts and surcharges on Edit invoice. Each order of an issued invoice being edited has the same box;
 * its totals follow, Issue invoice refuses a wrong line with the order's number and the sentence, and issuing writes the lines to the
 * new invoice (contract 5.2k, 2026-12-14 (a)).
 * @category E2E Tests
 *
 * Paired with the application change on the branch `feat/do-discounts-and-surcharges-invoice-review-ui`.
 *
 * Each test makes its own customer and one order (2 x $12.50 = $25.00) and issues its invoice before Edit invoice is opened. An edit
 * that changes only these lines is a change: issuing it replaces the invoice. A wrong line is refused when Issue is pressed, not
 * while it is typed, and nothing is sent.
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { given, then, when } from '../../../screenplay/bdd/BddHelpers';
import { TheInvoiceModifiers } from '../../../screenplay/questions/invoice-modifiers/TheInvoiceModifiers';
import { TheModifierBox } from '../../../screenplay/questions/invoice-modifiers/TheModifierBox';
import { CustomerBuilder, type NewOrder } from '../../../screenplay/support/data/customers';
import { MODIFIER_WORDS, discountOf, surchargeOf } from '../../../screenplay/support/modifier-words';
import { EditTheInvoice } from '../../../screenplay/tasks/invoices/EditTheInvoice';
import { MakeAnIssuedInvoice } from '../../../screenplay/tasks/invoices/MakeAnIssuedInvoice';
import { AddAModifier } from '../../../screenplay/tasks/invoice-modifiers/AddAModifier';
import { ChangeTheModifier } from '../../../screenplay/tasks/invoice-modifiers/ChangeTheModifier';
import { IssueTheEdit } from '../../../screenplay/tasks/invoice-modifiers/IssueTheEdit';
import { IssueTheOpenDraft } from '../../../screenplay/tasks/invoice-modifiers/IssueTheOpenDraft';
import { OpenTheDraftInvoiceOfANewOrder } from '../../../screenplay/tasks/invoice-modifiers/OpenTheDraftInvoiceOfANewOrder';
import { RemoveTheModifier } from '../../../screenplay/tasks/invoice-modifiers/RemoveTheModifier';
import { DraftModifierBox as DraftBox, EditModifierBox as Box } from '../../../screenplay/ui/locators/invoice-modifiers';

const anOrder = (): NewOrder => ({ customer: CustomerBuilder.named('Mod'), item: 'E2E item 1', quantity: 2, unitPrice: 12.5 });

const Edit = TheModifierBox.in(Box);

/** An invoice issued with a discount of $5.00 ("Loyal customer") and a surcharge of $2.50 ("Fuel"), so it comes to $22.50. */
const anInvoiceIssuedWithLines = (order: NewOrder) => [
  OpenTheDraftInvoiceOfANewOrder.for(order),
  AddAModifier.discount(DraftBox, { at: 0, name: 'Loyal customer', amount: '5' }),
  AddAModifier.surcharge(DraftBox, { at: 1, name: 'Fuel', amount: '2.50' }),
  IssueTheOpenDraft.now(),
];

test.describe('Discounts and surcharges on Edit invoice', { tag: ['@e2e', '@needs-identity', '@invoices'] }, () => {
  // Each test makes an order, issues its invoice and opens Edit invoice through the screens before the step under test.
  test.slow();

  test('an invoice with no lines shows the empty box under its order on Edit invoice', async ({ manager }) => {
    await given(manager).wasAbleTo(MakeAnIssuedInvoice.for(anOrder()));
    await when(manager).performs(EditTheInvoice.now());
    await then(manager).shouldSee(Edit.isEmpty());
  });

  test('a discount typed on Edit invoice comes to a sum with a minus sign, and lowers the order total and the total of the edit', async ({ manager }) => {
    await given(manager).wasAbleTo(MakeAnIssuedInvoice.for(anOrder()), EditTheInvoice.now());
    await when(manager).performs(AddAModifier.discount(Box, { at: 0, name: 'Loyal customer', amount: '5' }));
    await then(manager)
      .shouldSee(Edit.showsTheLines([{ kind: 'Discount', amount: discountOf('5.00'), name: 'Loyal customer' }]))
      .and(Edit.showsTheSums('$25.00', '$20.00'), TheInvoiceModifiers.editTotalsRead('$20.00'));
  });

  test('a surcharge of a percent on Edit invoice is worked out on the items: 10% of $25.00 is $2.50', async ({ manager }) => {
    await given(manager).wasAbleTo(MakeAnIssuedInvoice.for(anOrder()), EditTheInvoice.now());
    await when(manager).performs(AddAModifier.surcharge(Box, { at: 0, name: 'Rush', percent: '10' }));
    await then(manager)
      .shouldSee(Edit.showsTheLines([{ kind: 'Surcharge', amount: surchargeOf('2.50'), name: 'Rush' }]))
      .and(Edit.showsTheSums('$25.00', '$27.50'), TheInvoiceModifiers.editTotalsRead('$27.50'));
  });

  test('a wrong line on Edit invoice is not refused while it is typed: it says so beside the lines, and Issue stays enabled', async ({ manager }) => {
    await given(manager).wasAbleTo(MakeAnIssuedInvoice.for(anOrder()), EditTheInvoice.now());
    await when(manager).performs(AddAModifier.discount(Box, { at: 0, name: 'Loyal customer', amount: '25.01' }));
    await then(manager).shouldSee(Edit.showsTheProblem(MODIFIER_WORDS.discountsMoreThanItems)).and(Edit.showsTheSums('$25.00', '$25.00'));
  });

  test('Issue invoice on Edit invoice is refused for discounts of more than the items, with the order number and the sentence', async ({ manager }) => {
    await given(manager).wasAbleTo(MakeAnIssuedInvoice.for(anOrder()), EditTheInvoice.now(), AddAModifier.discount(Box, { at: 0, name: 'Loyal customer', amount: '25.01' }));
    await when(manager).performs(IssueTheEdit.now());
    await then(manager).shouldSee(TheInvoiceModifiers.editWasRefused(MODIFIER_WORDS.discountsMoreThanItems));
  });

  test('Issue invoice on Edit invoice is refused for a line with no name', async ({ manager }) => {
    await given(manager).wasAbleTo(MakeAnIssuedInvoice.for(anOrder()), EditTheInvoice.now(), AddAModifier.surcharge(Box, { at: 0, amount: '3' }), ChangeTheModifier.in(Box).name(0, ''));
    await when(manager).performs(IssueTheEdit.now());
    await then(manager).shouldSee(TheInvoiceModifiers.editWasRefused(MODIFIER_WORDS.surchargeNeedsAName));
  });

  test('issuing an edit that only adds lines replaces the invoice: its total includes them and it lists them read-only', async ({ manager }) => {
    await given(manager).wasAbleTo(
      MakeAnIssuedInvoice.for(anOrder()),
      EditTheInvoice.now(),
      AddAModifier.discount(Box, { at: 0, name: 'Loyal customer', amount: '5' }),
      AddAModifier.surcharge(Box, { at: 1, name: 'Fuel', amount: '3' }),
    );
    await when(manager).performs(IssueTheEdit.now());
    await then(manager)
      .shouldSee(TheInvoiceModifiers.issuedTotalIs('$23.00'))
      .and(TheInvoiceModifiers.listsTheLines([`Discount: Loyal customer ${discountOf('5.00')}`, `Surcharge: Fuel ${surchargeOf('3.00')}`]));
  });

  test('an invoice issued with lines shows them again, as they were typed, when it is edited', async ({ manager }) => {
    await given(manager).wasAbleTo(...anInvoiceIssuedWithLines(anOrder()));
    await when(manager).performs(EditTheInvoice.now());
    await then(manager)
      .shouldSee(
        Edit.showsTheLines([
          { kind: 'Discount', amount: discountOf('5.00'), name: 'Loyal customer' },
          { kind: 'Surcharge', amount: surchargeOf('2.50'), name: 'Fuel' },
        ]),
      )
      .and(Edit.showsTheSums('$25.00', '$22.50'), TheInvoiceModifiers.editTotalsRead('$22.50'));
  });

  test('a line changed and a line removed on Edit invoice are issued: the new invoice has the new figures', async ({ manager }) => {
    await given(manager).wasAbleTo(...anInvoiceIssuedWithLines(anOrder()), EditTheInvoice.now());
    await when(manager).performs(ChangeTheModifier.in(Box).percent(0, '10'), RemoveTheModifier.in(Box).at(1), IssueTheEdit.now());
    await then(manager).shouldSee(TheInvoiceModifiers.issuedTotalIs('$22.50')).and(TheInvoiceModifiers.listsTheLines([`Discount: Loyal customer ${discountOf('2.50')}`]));
  });

  test('every line removed on Edit invoice and issued takes the lines off the invoice', async ({ manager }) => {
    await given(manager).wasAbleTo(...anInvoiceIssuedWithLines(anOrder()), EditTheInvoice.now());
    await when(manager).performs(RemoveTheModifier.in(Box).at(1), RemoveTheModifier.in(Box).at(0), IssueTheEdit.now());
    await then(manager).shouldSee(TheInvoiceModifiers.issuedTotalIs('$25.00')).and(TheInvoiceModifiers.listsNoLines());
  });
});
