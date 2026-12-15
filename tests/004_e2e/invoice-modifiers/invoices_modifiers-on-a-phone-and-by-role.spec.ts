/**
 * @fileoverview End to end: discounts and surcharges on a phone, and who sees what. On a phone each order card holds its own box;
 * a viewer and an invoice that is not a draft (issued, paid, voided) show the lines read-only with nothing to type in; an account
 * admin has no invoices (contract 5.2k, 2026-12-14 (a)).
 * @category E2E Tests
 *
 * Paired with the application change on the branch `feat/do-discounts-and-surcharges-invoice-review-ui`.
 *
 * Each test makes its own customer and one order on a desktop window (3 x $6.00 = $18.00), then makes the window the size of a
 * phone before it opens the invoice (the window gets its size back before the next test). There are no seeded modifiers.
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { given, then, when } from '../../../screenplay/bdd/BddHelpers';
import { ResizeWindow } from '../../../screenplay/interactions/ResizeWindow';
import { TheInvoiceModifiers } from '../../../screenplay/questions/invoice-modifiers/TheInvoiceModifiers';
import { TheModifierBox } from '../../../screenplay/questions/invoice-modifiers/TheModifierBox';
import { CustomerBuilder, type NewOrder } from '../../../screenplay/support/data/customers';
import { MODIFIER_WORDS, discountOf, surchargeOf } from '../../../screenplay/support/modifier-words';
import { AddAModifier } from '../../../screenplay/tasks/invoice-modifiers/AddAModifier';
import { ChangeTheModifier } from '../../../screenplay/tasks/invoice-modifiers/ChangeTheModifier';
import { EditTheInvoiceOnAPhone } from '../../../screenplay/tasks/invoice-modifiers/EditTheInvoiceOnAPhone';
import { IssueTheOpenDraft } from '../../../screenplay/tasks/invoice-modifiers/IssueTheOpenDraft';
import { LetTheDraftKeepWhatWasTyped } from '../../../screenplay/tasks/invoice-modifiers/LetTheDraftKeepWhatWasTyped';
import { OpenTheDraftInvoiceOfANewOrder } from '../../../screenplay/tasks/invoice-modifiers/OpenTheDraftInvoiceOfANewOrder';
import { ReopenTheInvoice } from '../../../screenplay/tasks/invoice-modifiers/ReopenTheInvoice';
import { MarkTheInvoicePaid } from '../../../screenplay/tasks/invoices/MarkTheInvoicePaid';
import { VoidTheInvoice } from '../../../screenplay/tasks/invoices/VoidTheInvoice';
import { OpenTheApp } from '../../../screenplay/tasks/navigation/OpenTheApp';
import { DraftModifierBox as Box, EditModifierBox as EditBox } from '../../../screenplay/ui/locators/invoice-modifiers';

const anOrder = (): NewOrder => ({ customer: CustomerBuilder.named('Mod'), item: 'E2E item 1', quantity: 3, unitPrice: 6 });

const Draft = TheModifierBox.in(Box);
const Edit = TheModifierBox.in(EditBox);

/** The lines every read-only test starts from: a discount of $5.00 and a surcharge of $2.50 on an $18.00 order, so $15.50. */
const THE_LINES = [`Discount: Loyal customer ${discountOf('5.00')}`, `Surcharge: Fuel ${surchargeOf('2.50')}`];

/** An order, its draft with the two lines typed and kept, and the draft issued: an issued invoice that holds the lines. */
const anIssuedInvoiceWithLines = (order: NewOrder) => [
  OpenTheDraftInvoiceOfANewOrder.for(order),
  AddAModifier.discount(Box, { at: 0, name: 'Loyal customer', amount: '5' }),
  AddAModifier.surcharge(Box, { at: 1, name: 'Fuel', amount: '2.50' }),
  IssueTheOpenDraft.now(),
];

test.describe('Discounts and surcharges on a phone, and by role', { tag: ['@e2e', '@needs-identity', '@invoices'] }, () => {
  // Each test makes an order through the screens, then opens its invoice, before the step under test.
  test.slow();

  test('on a phone the order card holds its own box, and there is no single block under a paper', async ({ manager }) => {
    const order = anOrder();
    await given(manager).wasAbleTo(OpenTheDraftInvoiceOfANewOrder.for(order), ResizeWindow.toAPhone());
    await when(manager).performs(ReopenTheInvoice.onAPhoneOf(order.customer));
    await then(manager).shouldSee(TheInvoiceModifiers.boxIsInTheOrderCard()).and(Draft.isEmpty());
  });

  test('on a phone a percent discount comes to a sum with a minus sign, and the order total and the invoice total follow', async ({ manager }) => {
    const order = anOrder();
    await given(manager).wasAbleTo(OpenTheDraftInvoiceOfANewOrder.for(order), ResizeWindow.toAPhone(), ReopenTheInvoice.onAPhoneOf(order.customer));
    await when(manager).performs(AddAModifier.discount(Box, { at: 0, name: 'Loyal customer', percent: '10' }));
    await then(manager)
      .shouldSee(Draft.showsTheLines([{ kind: 'Discount', amount: discountOf('1.80'), name: 'Loyal customer' }]))
      .and(Draft.showsTheSums('$18.00', '$16.20'), TheInvoiceModifiers.draftTotalIs('$16.20'));
  });

  test('on a phone a surcharge of dollars raises the totals', async ({ manager }) => {
    const order = anOrder();
    await given(manager).wasAbleTo(OpenTheDraftInvoiceOfANewOrder.for(order), ResizeWindow.toAPhone(), ReopenTheInvoice.onAPhoneOf(order.customer));
    await when(manager).performs(AddAModifier.surcharge(Box, { at: 0, name: 'Fuel', amount: '2.50' }));
    await then(manager)
      .shouldSee(Draft.showsTheLines([{ kind: 'Surcharge', amount: surchargeOf('2.50'), name: 'Fuel' }]))
      .and(Draft.showsTheSums('$18.00', '$20.50'), TheInvoiceModifiers.draftTotalIs('$20.50'));
  });

  test('on a phone a wrong line is refused at once and Issue waits with the order number and the sentence', async ({ manager }) => {
    const order = anOrder();
    await given(manager).wasAbleTo(
      OpenTheDraftInvoiceOfANewOrder.for(order),
      ResizeWindow.toAPhone(),
      ReopenTheInvoice.onAPhoneOf(order.customer),
      AddAModifier.discount(Box, { at: 0, name: 'Loyal customer' }),
    );
    await when(manager).performs(ChangeTheModifier.in(Box).percent(0, '101'));
    await then(manager).shouldSee(Draft.showsTheProblem(MODIFIER_WORDS.percentProblem)).and(TheInvoiceModifiers.issueWaitsFor(MODIFIER_WORDS.percentProblem));
  });

  test('on a phone what was typed is kept: the draft shows the same lines when it is opened again', async ({ manager }) => {
    const order = anOrder();
    await given(manager).wasAbleTo(
      OpenTheDraftInvoiceOfANewOrder.for(order),
      ResizeWindow.toAPhone(),
      ReopenTheInvoice.onAPhoneOf(order.customer),
      AddAModifier.discount(Box, { at: 0, name: 'Loyal customer', amount: '5' }),
      LetTheDraftKeepWhatWasTyped.now(),
    );
    await when(manager).performs(ReopenTheInvoice.onAPhoneOf(order.customer));
    await then(manager).shouldSee(Draft.showsTheLines([{ kind: 'Discount', amount: discountOf('5.00'), name: 'Loyal customer' }])).and(Draft.showsTheSums('$18.00', '$13.00'));
  });

  test('on a phone Edit invoice has the box in the order card, with the lines the invoice was issued with', async ({ manager }) => {
    const order = anOrder();
    await given(manager).wasAbleTo(...anIssuedInvoiceWithLines(order), ResizeWindow.toAPhone(), ReopenTheInvoice.onAPhoneOf(order.customer));
    await when(manager).performs(EditTheInvoiceOnAPhone.now());
    await then(manager)
      .shouldSee(
        Edit.showsTheLines([
          { kind: 'Discount', amount: discountOf('5.00'), name: 'Loyal customer' },
          { kind: 'Surcharge', amount: surchargeOf('2.50'), name: 'Fuel' },
        ]),
      )
      .and(Edit.showsTheSums('$18.00', '$15.50'));
  });

  test('a manager who opens the issued invoice sees the lines read-only and nothing to type in', async ({ manager }) => {
    const order = anOrder();
    await given(manager).wasAbleTo(...anIssuedInvoiceWithLines(order));
    await when(manager).performs(ReopenTheInvoice.issuedOf(order.customer));
    await then(manager).shouldSee(TheInvoiceModifiers.listsTheLines(THE_LINES)).and(TheInvoiceModifiers.hasNoBoxToType(), TheInvoiceModifiers.issuedTotalIs('$15.50'));
  });

  test('a paid invoice shows its lines read-only and nothing to type in', async ({ manager }) => {
    await given(manager).wasAbleTo(...anIssuedInvoiceWithLines(anOrder()));
    await when(manager).performs(MarkTheInvoicePaid.now());
    await then(manager).shouldSee(TheInvoiceModifiers.listsTheLines(THE_LINES)).and(TheInvoiceModifiers.hasNoBoxToType());
  });

  test('a voided invoice shows its lines read-only and nothing to type in', async ({ manager }) => {
    await given(manager).wasAbleTo(...anIssuedInvoiceWithLines(anOrder()));
    await when(manager).performs(VoidTheInvoice.now());
    await then(manager).shouldSee(TheInvoiceModifiers.listsTheLines(THE_LINES)).and(TheInvoiceModifiers.hasNoBoxToType());
  });

  test('a viewer who opens the issued invoice sees the lines read-only, with no box and no buttons to change them', async ({ manager, viewer }) => {
    const order = anOrder();
    await given(manager).wasAbleTo(...anIssuedInvoiceWithLines(order));
    await when(viewer).performs(OpenTheApp.now(), ReopenTheInvoice.issuedOf(order.customer));
    await then(viewer)
      .shouldSee(TheInvoiceModifiers.listsTheLines(THE_LINES))
      .and(TheInvoiceModifiers.hasNoBoxToType(), TheInvoiceModifiers.isForLookingAtOnly(), TheInvoiceModifiers.issuedTotalIs('$15.50'));
  });

  test("a viewer who opens a draft sees no box to type in: a draft's lines are the manager's until it is issued", async ({ manager, viewer }) => {
    const order = anOrder();
    await given(manager).wasAbleTo(OpenTheDraftInvoiceOfANewOrder.for(order), AddAModifier.discount(Box, { at: 0, name: 'Loyal customer', amount: '5' }), LetTheDraftKeepWhatWasTyped.now());
    await when(viewer).performs(ReopenTheInvoice.draftOf(order.customer));
    await then(viewer).shouldSee(TheInvoiceModifiers.hasNoBoxToType()).and(TheInvoiceModifiers.isForLookingAtOnly());
  });

  test('an account admin has no Invoices on the first screen', async ({ admin }) => {
    await when(admin).performs(OpenTheApp.now());
    await then(admin).shouldSee(TheInvoiceModifiers.homeOffersNoInvoices());
  });
});
