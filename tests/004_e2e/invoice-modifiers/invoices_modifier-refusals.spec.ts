/**
 * @fileoverview End to end: what a draft invoice says when a discount or surcharge is wrong. The sentence shows at once beside the
 * lines, nothing typed is changed, Issue invoice is disabled with the order's number and the sentence beside it, and putting the line
 * right frees it again (contract 5.2k, 2026-12-14 (a)).
 * @category E2E Tests
 *
 * Paired with the application change on the branch `feat/do-discounts-and-surcharges-invoice-review-ui`.
 *
 * Each test makes its own customer and one order (3 x $6.00 = $18.00). A line that cannot be read counts as $0.00 (a discount
 * shows "−$0.00") until it is put right; discounts above the items sum show the items as the order total. The rules and their many
 * cases are proved below the browser; these tests show one example of each kind of refusal on the screen.
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { given, then, when } from '../../../screenplay/bdd/BddHelpers';
import { TheInvoiceModifiers } from '../../../screenplay/questions/invoice-modifiers/TheInvoiceModifiers';
import { TheModifierBox } from '../../../screenplay/questions/invoice-modifiers/TheModifierBox';
import { CustomerBuilder, type NewOrder } from '../../../screenplay/support/data/customers';
import { MODIFIER_WORDS } from '../../../screenplay/support/modifier-words';
import { AddAModifier } from '../../../screenplay/tasks/invoice-modifiers/AddAModifier';
import { ChangeTheModifier } from '../../../screenplay/tasks/invoice-modifiers/ChangeTheModifier';
import { FillTheBoxWithLines } from '../../../screenplay/tasks/invoice-modifiers/FillTheBoxWithLines';
import { OpenTheDraftInvoiceOfANewOrder } from '../../../screenplay/tasks/invoice-modifiers/OpenTheDraftInvoiceOfANewOrder';
import { DraftModifierBox as Box } from '../../../screenplay/ui/locators/invoice-modifiers';

const anOrder = (): NewOrder => ({ customer: CustomerBuilder.named('Mod'), item: 'E2E item 1', quantity: 3, unitPrice: 6 });

const Draft = TheModifierBox.in(Box);

test.describe('A discount or surcharge that is wrong on a draft invoice', { tag: ['@e2e', '@needs-identity', '@invoices'] }, () => {
  // Each test makes an order through the screens, then opens its draft invoice, before the step under test.
  test.slow();

  test('a discount with no name is refused at once, and Issue waits with the order number and the sentence', async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheDraftInvoiceOfANewOrder.for(anOrder()), AddAModifier.discount(Box, { at: 0, amount: '5' }));
    await when(manager).performs(ChangeTheModifier.in(Box).name(0, ''));
    await then(manager).shouldSee(Draft.showsTheProblem(MODIFIER_WORDS.discountNeedsAName)).and(TheInvoiceModifiers.issueWaitsFor(MODIFIER_WORDS.discountNeedsAName));
  });

  test('a percent that is not a number is refused', async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheDraftInvoiceOfANewOrder.for(anOrder()), AddAModifier.discount(Box, { at: 0, name: 'Loyal customer' }));
    await when(manager).performs(ChangeTheModifier.in(Box).percent(0, 'abc'));
    await then(manager).shouldSee(Draft.showsTheProblem(MODIFIER_WORDS.percentProblem)).and(TheInvoiceModifiers.issueWaitsFor(MODIFIER_WORDS.percentProblem));
  });

  test('discounts of more than the items are refused: the figures stay as typed and the order total shows the items', async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheDraftInvoiceOfANewOrder.for(anOrder()), AddAModifier.discount(Box, { at: 0, name: 'Loyal customer' }));
    await when(manager).performs(ChangeTheModifier.in(Box).amount(0, '18.01'));
    await then(manager)
      .shouldSee(Draft.showsTheProblem(MODIFIER_WORDS.discountsMoreThanItems))
      .and(Draft.holdsTheFigure(0, 'amount', '18.01'), Draft.showsTheSums('$18.00', '$18.00'), TheInvoiceModifiers.issueWaitsFor(MODIFIER_WORDS.discountsMoreThanItems));
  });

  test('putting the line right takes the sentence away and frees Issue', async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheDraftInvoiceOfANewOrder.for(anOrder()), AddAModifier.discount(Box, { at: 0, name: 'Loyal customer', amount: '18.01' }));
    await when(manager).performs(ChangeTheModifier.in(Box).amount(0, '5'));
    await then(manager).shouldSee(Draft.showsNoProblem()).and(Draft.showsTheSums('$18.00', '$13.00'), TheInvoiceModifiers.issueIsFree());
  });

  test('an order can have at most 10 lines: at ten the box says so and both Add buttons are disabled', async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheDraftInvoiceOfANewOrder.for(anOrder()));
    await when(manager).performs(FillTheBoxWithLines.of(Box).withSurcharges(10));
    await then(manager).shouldSee(Draft.isFull());
  });

});
