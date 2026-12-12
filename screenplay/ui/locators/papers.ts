/**
 * @fileoverview Locators for the letterhead editor and the two paper views, `print-do` and `print-invoice` (contract 5.2e,
 * 2026-12-11 (h)).
 * @module ui/locators/papers
 *
 * A paper shows only once a letterhead is saved; a contract run has none until the account admin saves one. The paper
 * views are the pages a phone, or a viewer, opens from a card: `orders-print` on a delivery order card and `invoice-print`
 * on the invoice screen.
 */
import type { Target } from '../../core/Target';
import { byTestId } from './byTestId';

/** The letterhead editor of the account admin. The business name box is `letterhead-businessName`. */
export const LetterheadLocators = {
  open: byTestId('open-letterhead'),
  businessName: byTestId('letterhead-businessName'),
  address: byTestId('letterhead-address'),
  save: byTestId('letterhead-save'),
  saved: byTestId('letterhead-result-saved'),
} as const;

/** The printed delivery order: the paper inside the page `print-do`. */
export const PrintedOrderLocators = {
  page: byTestId('print-do'),
  paper: byTestId('customer-copy'),
  deliveryTo: byTestId('paper-delivery-to'),
  orderedBy: byTestId('paper-ordered-by'),
} as const;

/** The printed invoice: the paper inside the page `print-invoice`, or on the invoice screen of a wide window. */
export const PrintedInvoiceLocators = {
  paper: byTestId('invoice-paper'),
  billTo: byTestId('invoice-paper-bill-to'),
  printButton: byTestId('invoice-print'),
} as const;

/** The invoice screen's own Billed To line (a screen, not the paper). */
export const InvoiceScreenLocators = {
  billedTo: byTestId('invoice-for'),
} as const;

/**
 * The order sheet of a locked order (billed, paid or voided) on a wide window (contract 5.2e, 2026-12-11 (j)). It is a paper
 * too: Delivery To, Ordered By (when it is "Same as Billed To") and Billed To read the names the order was saved with.
 */
export const LockedOrderSheetLocators = {
  screen: byTestId('screen-order-locked'),
  deliveryTo: byTestId('sheet-delivery-to'),
  orderedByName: byTestId('ordered-by-name'),
  billed: byTestId('sheet-billed'),
  /** The phone as it is now: the paper never prints it. */
  billedPhone: byTestId('sheet-billed-phone'),
} as const;

/** The card of a delivery order on a phone. A phone card has no `orders-billed`; its words hold the customer's current name. */
export const phoneOrderCardOf =
  (customerName: string): Target =>
  (page) =>
    page.getByTestId('orders-item').filter({ hasText: customerName }).first();

/** The press that opens the paper view of the delivery order on a phone card. */
export const printOrderOn =
  (card: Target): Target =>
  (page) =>
    card(page).getByTestId('orders-print');

/** The card of an invoice on a phone, found by the customer's current name. */
export const phoneInvoiceCardOf =
  (customerName: string): Target =>
  (page) =>
    page.getByTestId('invoices-item').filter({ hasText: customerName }).first();

export const openInvoiceOn =
  (card: Target): Target =>
  (page) =>
    card(page).getByTestId('invoices-open');
