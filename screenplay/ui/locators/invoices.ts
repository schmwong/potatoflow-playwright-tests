/**
 * @fileoverview Locators for the invoice list and an invoice screen (contract 5.5.5, 5.5.6).
 * @module ui/locators/invoices
 */
import type { Target } from '../../core/Target';
import { byTestId } from './byTestId';

export const InvoicesLocators = {
  back: byTestId('invoices-back'),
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
