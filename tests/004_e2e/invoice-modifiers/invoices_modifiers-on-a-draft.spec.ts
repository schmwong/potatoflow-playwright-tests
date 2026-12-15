/**
 * @fileoverview End to end: discounts and surcharges on a draft invoice, on a desktop. A manager adds them under an order with
 * "+ Add a discount" and "+ Add a surcharge"; each line comes to a sum (a discount with the real minus sign), the order and the
 * invoice totals follow, and what was typed is kept (contract 5.2k, 2026-12-14 (a)).
 * @category E2E Tests
 *
 * Paired with the application change on the branch `feat/do-discounts-and-surcharges-invoice-review-ui`.
 *
 * Each test makes its own customer and one order (3 x $6.00 = $18.00), so the items sum is known: 10% of it is $1.80. There are no
 * seeded modifiers. A percent is worked out on the items only, rounded half up, never on another line.
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { given, then, when } from '../../../screenplay/bdd/BddHelpers';
import { SelectOption } from '../../../screenplay/interactions/SelectOption';
import { TheInvoiceModifiers } from '../../../screenplay/questions/invoice-modifiers/TheInvoiceModifiers';
import { TheModifierBox } from '../../../screenplay/questions/invoice-modifiers/TheModifierBox';
import { CustomerBuilder, type NewOrder } from '../../../screenplay/support/data/customers';
import { MODIFIER_WORDS, discountOf, surchargeOf } from '../../../screenplay/support/modifier-words';
import { AddAModifier } from '../../../screenplay/tasks/invoice-modifiers/AddAModifier';
import { LetTheDraftKeepWhatWasTyped } from '../../../screenplay/tasks/invoice-modifiers/LetTheDraftKeepWhatWasTyped';
import { OpenTheDraftInvoiceOfANewOrder } from '../../../screenplay/tasks/invoice-modifiers/OpenTheDraftInvoiceOfANewOrder';
import { RemoveTheModifier } from '../../../screenplay/tasks/invoice-modifiers/RemoveTheModifier';
import { ReopenTheInvoice } from '../../../screenplay/tasks/invoice-modifiers/ReopenTheInvoice';
import { DraftModifierBox as Box } from '../../../screenplay/ui/locators/invoice-modifiers';

const anOrder = (): NewOrder => ({ customer: CustomerBuilder.named('Mod'), item: 'E2E item 1', quantity: 3, unitPrice: 6 });

const Draft = TheModifierBox.in(Box);

test.describe('Discounts and surcharges on a draft invoice', { tag: ['@e2e', '@needs-identity', '@invoices'] }, () => {
  // Each test makes an order through the screens, then opens its draft invoice, before the step under test.
  test.slow();

  test('a draft with no lines shows the empty box under its order, with both Add buttons and no sums', async ({ manager }) => {
    await when(manager).performs(OpenTheDraftInvoiceOfANewOrder.for(anOrder()));
    await then(manager).shouldSee(Draft.isEmpty()).and(TheInvoiceModifiers.boxIsInOneBlockUnderThePaper(/DO-\d+ · \d{4}-\d{2}-\d{2}/));
  });

  test('a discount of dollars comes to a sum with a minus sign, and lowers the order total and the invoice total', async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheDraftInvoiceOfANewOrder.for(anOrder()));
    await when(manager).performs(AddAModifier.discount(Box, { at: 0, name: 'Loyal customer', amount: '$5.50' }));
    await then(manager)
      .shouldSee(Draft.showsTheLines([{ kind: 'Discount', amount: discountOf('5.50'), name: 'Loyal customer' }]))
      .and(Draft.showsTheSums('$18.00', '$12.50'), TheInvoiceModifiers.draftTotalIs('$12.50'), TheInvoiceModifiers.saysWhatWasTypedIsKept());
  });

  test('a discount of a percent is worked out on the items: 10% of $18.00 is $1.80', async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheDraftInvoiceOfANewOrder.for(anOrder()));
    await when(manager).performs(AddAModifier.discount(Box, { at: 0, name: 'Loyal customer', percent: '10%' }));
    await then(manager)
      .shouldSee(Draft.showsTheLines([{ kind: 'Discount', amount: discountOf('1.80') }]))
      .and(Draft.showsTheSums('$18.00', '$16.20'), TheInvoiceModifiers.draftTotalIs('$16.20'));
  });

  test('a surcharge of dollars comes to a sum with no sign, and raises the totals', async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheDraftInvoiceOfANewOrder.for(anOrder()));
    await when(manager).performs(AddAModifier.surcharge(Box, { at: 0, name: 'Fuel', amount: '2.50' }));
    await then(manager)
      .shouldSee(Draft.showsTheLines([{ kind: 'Surcharge', amount: surchargeOf('2.50'), name: 'Fuel' }]))
      .and(Draft.showsTheSums('$18.00', '$20.50'), TheInvoiceModifiers.draftTotalIs('$20.50'));
  });

  test('a surcharge of a percent is worked out on the items: 7.5% of $18.00 is $1.35', async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheDraftInvoiceOfANewOrder.for(anOrder()));
    await when(manager).performs(AddAModifier.surcharge(Box, { at: 0, name: 'Rush', percent: '7.5' }));
    await then(manager).shouldSee(Draft.showsTheLines([{ kind: 'Surcharge', amount: surchargeOf('1.35') }])).and(Draft.showsTheSums('$18.00', '$19.35'));
  });

  test('a percent is rounded half up: 0.25% of $18.00 is 4.5 cents, which is $0.05', async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheDraftInvoiceOfANewOrder.for(anOrder()));
    await when(manager).performs(AddAModifier.surcharge(Box, { at: 0, name: 'Handling', percent: '0.25' }));
    await then(manager).shouldSee(Draft.showsTheLines([{ kind: 'Surcharge', amount: surchargeOf('0.05') }])).and(Draft.showsTheSums('$18.00', '$18.05'));
  });

  test('a discount added after a surcharge goes above it, and its percent is worked out on the items, not on the surcharge', async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheDraftInvoiceOfANewOrder.for(anOrder()), AddAModifier.surcharge(Box, { at: 0, name: 'Fuel', amount: '2' }));
    await when(manager).performs(AddAModifier.discount(Box, { at: 0, name: 'Loyal customer', percent: '10' }));
    await then(manager)
      .shouldSee(
        Draft.showsTheLines([
          { kind: 'Discount', amount: discountOf('1.80'), name: 'Loyal customer' },
          { kind: 'Surcharge', amount: surchargeOf('2.00'), name: 'Fuel' },
        ]),
      )
      .and(Draft.showsTheSums('$18.00', '$18.20'));
  });

  test('a new discount is named "Discount", then "Discount 2"', async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheDraftInvoiceOfANewOrder.for(anOrder()));
    await when(manager).performs(AddAModifier.discount(Box, { at: 0 }), AddAModifier.discount(Box, { at: 1 }));
    await then(manager).shouldSee(Draft.namesTheLines(['Discount', 'Discount 2']));
  });

  test('a new surcharge is named "Surcharge", then "Surcharge 2"', async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheDraftInvoiceOfANewOrder.for(anOrder()));
    await when(manager).performs(AddAModifier.surcharge(Box, { at: 0 }), AddAModifier.surcharge(Box, { at: 1 }));
    await then(manager).shouldSee(Draft.namesTheLines(['Surcharge', 'Surcharge 2']));
  });

  test('changing how much a line is empties its figure', async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheDraftInvoiceOfANewOrder.for(anOrder()), AddAModifier.discount(Box, { at: 0, name: 'Loyal customer', amount: '5' }));
    await when(manager).performs(SelectOption.in(Box.mode(0), 'how much the discount is').named(MODIFIER_WORDS.percentMode));
    await then(manager).shouldSee(Draft.hasAnEmptyFigure(0, MODIFIER_WORDS.percentMode));
  });

  test('removing a line takes it out and the totals follow', async ({ manager }) => {
    await given(manager).wasAbleTo(
      OpenTheDraftInvoiceOfANewOrder.for(anOrder()),
      AddAModifier.discount(Box, { at: 0, name: 'Loyal customer', amount: '5' }),
      AddAModifier.surcharge(Box, { at: 1, name: 'Fuel', amount: '2.50' }),
    );
    await when(manager).performs(RemoveTheModifier.in(Box).at(0));
    await then(manager)
      .shouldSee(Draft.showsTheLines([{ kind: 'Surcharge', amount: surchargeOf('2.50'), name: 'Fuel' }]))
      .and(Draft.showsTheSums('$18.00', '$20.50'), TheInvoiceModifiers.draftTotalIs('$20.50'));
  });

  test('removing the last line brings back the empty box, with no sums', async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheDraftInvoiceOfANewOrder.for(anOrder()), AddAModifier.discount(Box, { at: 0, name: 'Loyal customer', amount: '5' }));
    await when(manager).performs(RemoveTheModifier.in(Box).at(0));
    await then(manager).shouldSee(Draft.isEmpty()).and(TheInvoiceModifiers.draftTotalIs('$18.00'));
  });

  test('the inspector lists the lines read-only beside the boxes, with the same sums', async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheDraftInvoiceOfANewOrder.for(anOrder()));
    await when(manager).performs(
      AddAModifier.discount(Box, { at: 0, name: 'Loyal customer', amount: '5' }),
      AddAModifier.surcharge(Box, { at: 1, name: 'Fuel', amount: '2.50' }),
    );
    await then(manager).shouldSee(TheInvoiceModifiers.listsTheLines([`Discount: Loyal customer ${discountOf('5.00')}`, `Surcharge: Fuel ${surchargeOf('2.50')}`]));
  });

  test('what was typed is kept: the draft shows the same lines when it is opened again', async ({ manager }) => {
    const order = anOrder();
    await given(manager).wasAbleTo(
      OpenTheDraftInvoiceOfANewOrder.for(order),
      AddAModifier.discount(Box, { at: 0, name: 'Loyal customer', percent: '10' }),
      AddAModifier.surcharge(Box, { at: 1, name: 'Fuel', amount: '2.50' }),
      LetTheDraftKeepWhatWasTyped.now(),
    );
    await when(manager).performs(ReopenTheInvoice.draftOf(order.customer));
    await then(manager)
      .shouldSee(
        Draft.showsTheLines([
          { kind: 'Discount', amount: discountOf('1.80'), name: 'Loyal customer' },
          { kind: 'Surcharge', amount: surchargeOf('2.50'), name: 'Fuel' },
        ]),
      )
      .and(Draft.holdsTheFigure(0, 'percent', '10'), Draft.showsTheSums('$18.00', '$18.70'), TheInvoiceModifiers.draftTotalIs('$18.70'));
  });
});
