/**
 * @fileoverview Locators for the invoice list and an invoice screen (contract 5.5.5, 5.5.6).
 * @module ui/locators/invoices
 */
import type { Target } from '../../core/Target';
import { byTestId } from './byTestId';

export const InvoicesLocators = {
  back: byTestId('invoices-back'),
  search: byTestId('invoices-search'),
  list: byTestId('invoices-list'),
  cards: byTestId('invoices-item'),
  note: byTestId('invoices-note'),
  groupHeads: byTestId('invoices-group-head'),
  viewOnly: byTestId('invoices-view-only'),
} as const;

export type InvoiceState = 'DRAFT' | 'ISSUED' | 'PAID' | 'VOIDED';

/** Invoice cards billed to a customer, optionally in one state. */
export const invoiceCardsBilledTo =
  (billedName: string, state?: InvoiceState): Target =>
  (page) => {
    const cards = page.getByTestId('invoices-item').filter({ has: page.getByTestId('invoices-party').filter({ hasText: billedName }) });
    return state ? cards.and(page.locator(`[data-stage="${state}"]`)) : cards;
  };

/** The headline of an invoice card: its number, or "Draft invoice". */
export const invoiceTitleOf =
  (card: Target): Target =>
  (page) =>
    card(page).getByTestId('invoices-title');

export const invoiceOpenOf =
  (card: Target): Target =>
  (page) =>
    card(page).first().getByTestId('invoices-open');

export const InvoiceLocators = {
  back: byTestId('invoice-back'),
  bucket: byTestId('invoice-bucket'),
  issue: byTestId('invoice-issue'),
  void: byTestId('invoice-void'),
  voidConfirm: byTestId('invoice-void-confirm'),
  markPaid: byTestId('invoice-mark-paid'),
  paidConfirm: byTestId('invoice-paid-confirm'),
  undoVoided: byTestId('invoice-undo-voided'),
  undoConfirm: byTestId('invoice-undo-confirm'),
  /** On a voided invoice once it was undone: "Restored as a new draft…" (contract 2026-12-07 (a)). */
  restoredTo: byTestId('invoice-restored-to'),
} as const;

/** On an issued invoice: Edit invoice, and the figures read before and after an edit (contract 5.5.5). */
export const IssuedInvoiceLocators = {
  edit: byTestId('invoice-edit'),
  number: byTestId('invoice-number'),
  total: byTestId('invoice-total'),
} as const;

/**
 * One order's block on the edit screen: the `n`-th `invoice-edit-order` in `screen-invoice-edit`. With a letterhead it is
 * inside `invoice-paper`; in a contract run, which has no letterhead, `invoice-edit-no-letterhead` stands in place of the
 * paper and the blocks are in the screen itself (seen on 2026-12-11), so the scope is the screen, not the paper.
 */
const editOrder =
  (n: number): Target =>
  (page) =>
    page.getByTestId('screen-invoice-edit').getByTestId('invoice-edit-order').nth(n);

/** A test id inside the `n`-th order block. Item ids repeat in every order, so they are always scoped to one. */
const inEditOrder =
  (n: number, testId: string): Target =>
  (page) =>
    editOrder(n)(page).getByTestId(testId);

/** A test id inside the panel beside the paper. */
const inEditPanel =
  (testId: string): Target =>
  (page) =>
    page.getByTestId('invoice-edit-panel').getByTestId(testId);

/**
 * Changing an issued invoice on a desktop (`screen-invoice-edit`). Since 2026-12-11 (d) the items are edited on the paper:
 * each order is an `invoice-edit-order` (inside `invoice-paper` when there is a letterhead); the orders that can be put on
 * are in `invoice-edit-others` under it; `invoice-edit-panel` holds the buttons, the summary and the total, and no text
 * boxes (contract 5.5.1, 5.5.7). Item numbers `<i>` start at 0 within each order.
 */
export const InvoiceEditLocators = {
  screen: byTestId('screen-invoice-edit'),
  panel: byTestId('invoice-edit-panel'),
  order: editOrder,
  line: (n: number, i: number): Target => (page) => editOrder(n)(page).getByTestId('invoice-edit-line').nth(i),
  description: (n: number, i: number): Target => inEditOrder(n, `invoice-edit-description-${i}`),
  quantity: (n: number, i: number): Target => inEditOrder(n, `invoice-edit-quantity-${i}`),
  price: (n: number, i: number): Target => inEditOrder(n, `invoice-edit-price-${i}`),
  amount: (n: number, i: number): Target => inEditOrder(n, `invoice-edit-amount-${i}`),
  removeLine: (n: number, i: number): Target => inEditOrder(n, `invoice-edit-remove-line-${i}`),
  addLine: (n: number): Target => inEditOrder(n, 'invoice-edit-add-line'),
  orderTotal: (n: number): Target => inEditOrder(n, 'invoice-edit-order-total'),
  untick: (n: number): Target => inEditOrder(n, 'invoice-edit-untick'),
  /** Under the paper: the orders that can be put on, or the sentence that there are none. */
  others: byTestId('invoice-edit-others'),
  otherOrNone: ((page) =>
    page.getByTestId('invoice-edit-others').getByTestId('invoice-edit-other').or(page.getByTestId('invoice-edit-others').getByTestId('invoice-edit-none-to-add'))) as Target,
  issue: inEditPanel('invoice-edit-issue'),
  cancel: inEditPanel('invoice-edit-cancel'),
  summary: inEditPanel('invoice-edit-summary'),
  summaryOrders: inEditPanel('invoice-edit-summary-order'),
  total: inEditPanel('invoice-edit-total'),
  /** Every box a person can type in, inside the panel: there must be none on a desktop. */
  panelTextBoxes: ((page) => page.getByTestId('invoice-edit-panel').locator('input, textarea, select, [contenteditable="true"]')) as Target,
  /** The line controls looked for inside the panel, where they no longer are (2026-12-11 (d)). */
  panelLineControls: ((page) =>
    page
      .getByTestId('invoice-edit-panel')
      .locator(
        '[data-testid^="invoice-edit-description-"], [data-testid^="invoice-edit-quantity-"], [data-testid^="invoice-edit-price-"], ' +
          '[data-testid^="invoice-edit-remove-line-"], [data-testid="invoice-edit-add-line"], [data-testid="invoice-edit-untick"], ' +
          '[data-testid="invoice-edit-other"], [data-testid="invoice-edit-tick"]',
      )) as Target,
} as const;
