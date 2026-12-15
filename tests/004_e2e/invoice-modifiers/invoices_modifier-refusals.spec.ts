/**
 * @fileoverview End to end: what a draft invoice says when a discount or surcharge is wrong. The sentence shows at once beside the
 * lines, nothing typed is changed, Issue invoice is disabled with the order's number and the sentence beside it, and putting the line
 * right frees it again (contract 5.2k, 2026-12-14 (a)).
 * @category E2E Tests
 *
 * Paired with the application change on the branch `feat/do-discounts-and-surcharges-invoice-review-ui`.
 *
 * Each test makes its own customer and one order (3 x $6.00 = $18.00). A line that cannot be read counts as $0.00 (a discount
 * shows "−$0.00") until it is put right; discounts above the items sum show the items as the order total. Exactly the items sum is allowed.
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { given, then, when } from '../../../screenplay/bdd/BddHelpers';
import { TheInvoiceModifiers } from '../../../screenplay/questions/invoice-modifiers/TheInvoiceModifiers';
import { TheModifierBox } from '../../../screenplay/questions/invoice-modifiers/TheModifierBox';
import { CustomerBuilder, type NewOrder } from '../../../screenplay/support/data/customers';
import { MODIFIER_WORDS, discountOf, surchargeOf } from '../../../screenplay/support/modifier-words';
import { AddAModifier } from '../../../screenplay/tasks/invoice-modifiers/AddAModifier';
import { ChangeTheModifier } from '../../../screenplay/tasks/invoice-modifiers/ChangeTheModifier';
import { FillTheBoxWithLines } from '../../../screenplay/tasks/invoice-modifiers/FillTheBoxWithLines';
import { OpenTheDraftInvoiceOfANewOrder } from '../../../screenplay/tasks/invoice-modifiers/OpenTheDraftInvoiceOfANewOrder';
import { RemoveTheModifier } from '../../../screenplay/tasks/invoice-modifiers/RemoveTheModifier';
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

  test('a surcharge with no name is refused with its own sentence', async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheDraftInvoiceOfANewOrder.for(anOrder()), AddAModifier.surcharge(Box, { at: 0, amount: '2' }));
    await when(manager).performs(ChangeTheModifier.in(Box).name(0, ''));
    await then(manager).shouldSee(Draft.showsTheProblem(MODIFIER_WORDS.surchargeNeedsAName)).and(TheInvoiceModifiers.issueWaitsFor(MODIFIER_WORDS.surchargeNeedsAName));
  });

  test('a name cannot be made longer than 60 characters: the box keeps the first 60 and says nothing is wrong', async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheDraftInvoiceOfANewOrder.for(anOrder()), AddAModifier.discount(Box, { at: 0, amount: '5' }));
    await when(manager).performs(ChangeTheModifier.in(Box).name(0, 'x'.repeat(61)));
    await then(manager).shouldSee(Draft.keepsTheName(0, 'x'.repeat(60))).and(Draft.showsNoProblem(), TheInvoiceModifiers.issueIsFree());
  });

  test('an amount that is not a number is refused, and the line comes to $0.00 meanwhile', async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheDraftInvoiceOfANewOrder.for(anOrder()), AddAModifier.discount(Box, { at: 0, name: 'Loyal customer' }));
    await when(manager).performs(ChangeTheModifier.in(Box).amount(0, 'abc'));
    await then(manager)
      .shouldSee(Draft.showsTheProblem(MODIFIER_WORDS.amountProblem))
      .and(Draft.showsTheLines([{ kind: 'Discount', amount: discountOf('0.00') }]), TheInvoiceModifiers.issueWaitsFor(MODIFIER_WORDS.amountProblem));
  });

  test('an amount with three decimals is refused', async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheDraftInvoiceOfANewOrder.for(anOrder()), AddAModifier.discount(Box, { at: 0, name: 'Loyal customer' }));
    await when(manager).performs(ChangeTheModifier.in(Box).amount(0, '1.005'));
    await then(manager).shouldSee(Draft.showsTheProblem(MODIFIER_WORDS.amountProblem)).and(Draft.holdsTheFigure(0, 'amount', '1.005'));
  });

  test('a surcharge amount that is not a number is refused with the sentence of a surcharge', async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheDraftInvoiceOfANewOrder.for(anOrder()), AddAModifier.surcharge(Box, { at: 0, name: 'Fuel' }));
    await when(manager).performs(ChangeTheModifier.in(Box).amount(0, 'abc'));
    await then(manager)
      .shouldSee(Draft.showsTheProblem(MODIFIER_WORDS.surchargeAmountProblem))
      .and(Draft.showsTheLines([{ kind: 'Surcharge', amount: surchargeOf('0.00') }]));
  });

  test('a percent that is not a number is refused', async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheDraftInvoiceOfANewOrder.for(anOrder()), AddAModifier.discount(Box, { at: 0, name: 'Loyal customer' }));
    await when(manager).performs(ChangeTheModifier.in(Box).percent(0, 'abc'));
    await then(manager).shouldSee(Draft.showsTheProblem(MODIFIER_WORDS.percentProblem)).and(TheInvoiceModifiers.issueWaitsFor(MODIFIER_WORDS.percentProblem));
  });

  test('a percent above one hundred is refused, and the figure is left as typed', async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheDraftInvoiceOfANewOrder.for(anOrder()), AddAModifier.discount(Box, { at: 0, name: 'Loyal customer' }));
    await when(manager).performs(ChangeTheModifier.in(Box).percent(0, '101'));
    await then(manager).shouldSee(Draft.showsTheProblem(MODIFIER_WORDS.percentProblem)).and(Draft.holdsTheFigure(0, 'percent', '101'), Draft.showsTheSums('$18.00', '$18.00'));
  });

  test('discounts of more than the items are refused: the figures stay as typed and the order total shows the items', async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheDraftInvoiceOfANewOrder.for(anOrder()), AddAModifier.discount(Box, { at: 0, name: 'Loyal customer' }));
    await when(manager).performs(ChangeTheModifier.in(Box).amount(0, '18.01'));
    await then(manager)
      .shouldSee(Draft.showsTheProblem(MODIFIER_WORDS.discountsMoreThanItems))
      .and(Draft.holdsTheFigure(0, 'amount', '18.01'), Draft.showsTheSums('$18.00', '$18.00'), TheInvoiceModifiers.issueWaitsFor(MODIFIER_WORDS.discountsMoreThanItems));
  });

  test('two discounts that together are more than the items are refused', async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheDraftInvoiceOfANewOrder.for(anOrder()), AddAModifier.discount(Box, { at: 0, name: 'First', amount: '10' }));
    await when(manager).performs(AddAModifier.discount(Box, { at: 1, name: 'Second', amount: '10' }));
    await then(manager).shouldSee(Draft.showsTheProblem(MODIFIER_WORDS.discountsMoreThanItems)).and(TheInvoiceModifiers.issueWaitsFor(MODIFIER_WORDS.discountsMoreThanItems));
  });

  test('a discount of exactly the items is allowed: the order comes to $0.00 and Issue is free', async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheDraftInvoiceOfANewOrder.for(anOrder()), AddAModifier.discount(Box, { at: 0, name: 'Loyal customer' }));
    await when(manager).performs(ChangeTheModifier.in(Box).amount(0, '18'));
    await then(manager).shouldSee(Draft.showsNoProblem()).and(Draft.showsTheSums('$18.00', '$0.00'), TheInvoiceModifiers.issueIsFree());
  });

  test('a line with a name and no figure is allowed: it comes to $0.00 and Issue is free', async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheDraftInvoiceOfANewOrder.for(anOrder()));
    await when(manager).performs(AddAModifier.discount(Box, { at: 0, name: 'Loyal customer' }));
    await then(manager).shouldSee(Draft.showsNoProblem()).and(Draft.showsTheLines([{ kind: 'Discount', amount: discountOf('0.00') }]), TheInvoiceModifiers.issueIsFree());
  });

  test('putting the line right takes the sentence away and frees Issue', async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheDraftInvoiceOfANewOrder.for(anOrder()), AddAModifier.discount(Box, { at: 0, name: 'Loyal customer', amount: '18.01' }));
    await when(manager).performs(ChangeTheModifier.in(Box).amount(0, '5'));
    await then(manager).shouldSee(Draft.showsNoProblem()).and(Draft.showsTheSums('$18.00', '$13.00'), TheInvoiceModifiers.issueIsFree());
  });

  test('removing the wrong line takes the sentence away and frees Issue', async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheDraftInvoiceOfANewOrder.for(anOrder()), AddAModifier.discount(Box, { at: 0, name: 'Loyal customer', amount: '18.01' }));
    await when(manager).performs(RemoveTheModifier.in(Box).at(0));
    await then(manager).shouldSee(Draft.showsNoProblem()).and(Draft.isEmpty(), TheInvoiceModifiers.issueIsFree());
  });

  test('an order can have at most 10 lines: at ten the box says so and both Add buttons are disabled', async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheDraftInvoiceOfANewOrder.for(anOrder()));
    await when(manager).performs(FillTheBoxWithLines.of(Box).withSurcharges(10));
    await then(manager).shouldSee(Draft.isFull());
  });

  test('removing one line from a full box makes room for another', async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheDraftInvoiceOfANewOrder.for(anOrder()), FillTheBoxWithLines.of(Box).withSurcharges(10));
    await when(manager).performs(RemoveTheModifier.in(Box).at(9));
    await then(manager).shouldSee(Draft.hasRoom());
  });
});
