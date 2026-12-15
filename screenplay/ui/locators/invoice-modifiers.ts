/**
 * @fileoverview Locators of the discounts and surcharges of an invoice (contract 5.2k, 2026-12-14 (a)): the box under each order
 * of a draft invoice (`invoice-modifier-*`), the same box on Edit invoice (`invoice-edit-modifier-*`), the lines read-only
 * (`invoice-order-modifier`) and the refusals beside Issue.
 * @module ui/locators/invoice-modifiers
 * @category Locators
 *
 * The two boxes have the same parts under two prefixes, so one builder makes both. The ids of the lines count from 0 over the lines of
 * the box, discounts first. A test that makes one order has one box, so the ids are not scoped to an order.
 */
import type { Target } from '../../core/Target';
import { byTestId } from './byTestId';

export interface ModifierBox {
  /** The region of the box, "DO-000012: Discounts and surcharges". */
  section: Target;
  /** One for each discount or surcharge. */
  rows: Target;
  kind: (i: number) => Target;
  name: (i: number) => Target;
  /** The select of "Amount ($)" or "Percent (%)". */
  mode: (i: number) => Target;
  /** The figure typed. */
  value: (i: number) => Target;
  /** What the line comes to: "−$1.80" or "$2.50". */
  amount: (i: number) => Target;
  remove: (i: number) => Target;
  addDiscount: Target;
  addSurcharge: Target;
  none: Target;
  full: Target;
  problem: Target;
  /** "Items $18.00". */
  items: Target;
  /** "Order total $16.20". */
  total: Target;
}

const boxOf = (prefix: string): ModifierBox => ({
  section: byTestId(`${prefix}-section`),
  rows: byTestId(`${prefix}-row`),
  kind: (i) => byTestId(`${prefix}-kind-${i}`),
  name: (i) => byTestId(`${prefix}-name-${i}`),
  mode: (i) => byTestId(`${prefix}-mode-${i}`),
  value: (i) => byTestId(`${prefix}-value-${i}`),
  amount: (i) => byTestId(`${prefix}-amount-${i}`),
  remove: (i) => byTestId(`${prefix}-remove-${i}`),
  addDiscount: byTestId(`${prefix}-add-discount`),
  addSurcharge: byTestId(`${prefix}-add-surcharge`),
  none: byTestId(`${prefix}-none`),
  full: byTestId(`${prefix}-full`),
  problem: byTestId(`${prefix}-problem`),
  items: byTestId(`${prefix}-items`),
  total: byTestId(`${prefix}-total`),
});

/** The box of a draft invoice (a desktop's block under the paper, or a phone's order card). */
export const DraftModifierBox: ModifierBox = boxOf('invoice-modifier');

/** The box of an order on Edit invoice. */
export const EditModifierBox: ModifierBox = boxOf('invoice-edit-modifier');

export const InvoiceModifierLocators = {
  /** The one block under the paper of a draft on a desktop (a phone has none: each order card holds its own box). */
  block: byTestId('invoice-modifiers'),
  /** The order's heading over its box: "DO-000012 · 2026-12-14". */
  orderHeading: byTestId('invoice-modifier-order'),
  /** "Everything you typed is kept." or "Your last change is not kept yet. It will be tried again.". */
  saved: byTestId('invoice-modifier-saved'),
  /** On a draft: "DO-000012: <the sentence>" while a line has a problem (Issue is disabled). */
  issueBlocked: byTestId('invoice-issue-blocked'),
  /** On Edit invoice: "DO-000012: <the sentence>", after Issue was pressed with a problem. */
  editProblem: byTestId('invoice-edit-problem'),
  /** The lines read-only on an invoice review: "Discount: Loyal customer −$1.80". */
  readOnlyLines: byTestId('invoice-order-modifier'),
  /** The sentence on a viewer's invoice: "You can look at this invoice, but not change it.". */
  viewOnly: byTestId('invoice-view-only'),
  /** The order card of a phone, which holds its own box (a desktop lists the orders in the inspector instead). */
  orderCard: byTestId('invoice-order'),
  /** The box inside an order card: on a phone it is here and nowhere else. */
  sectionInOrderCard: ((page) => page.getByTestId('invoice-order').getByTestId('invoice-modifier-section')) as Target,
  /** The Add buttons, wherever the page puts them (they are none for a viewer or an invoice that is not a draft). */
  anyAddButton: ((page) => page.getByTestId('invoice-modifier-add-discount').or(page.getByTestId('invoice-modifier-add-surcharge'))) as Target,
  /** Every control that changes a line, in either box: nothing of the kind is drawn where the lines are read-only. */
  anyEditControl: ((page) =>
    page.locator(
      '[data-testid^="invoice-modifier-name-"], [data-testid^="invoice-modifier-value-"], [data-testid^="invoice-modifier-mode-"], ' +
        '[data-testid^="invoice-modifier-remove-"], [data-testid^="invoice-modifier-add-"], ' +
        '[data-testid^="invoice-edit-modifier-"]',
    )) as Target,
} as const;
