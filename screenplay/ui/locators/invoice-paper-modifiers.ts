/**
 * @fileoverview Locators of the discounts and surcharges drawn on the invoice paper and in an order's History (contract 5.2l,
 * 2026-12-25 (a)).
 * @module ui/locators/invoice-paper-modifiers
 * @category Locators
 *
 * The paper (`invoice-paper`) is drawn on the invoice screen, on Edit invoice and on the print page, and only once a letterhead is
 * saved. Inside each order's table, directly under its items, it has one `invoice-paper-modifier` row for each discount or surcharge
 * that comes to more than $0.00. The paper writes a discount with a plain hyphen ("-$1.80"); the boxes on the screen write U+2212.
 */
import type { Target } from '../../core/Target';
import { byTestId } from './byTestId';

export const PaperModifierLocators = {
  /** One row for each line that comes to more than $0.00, in page order: discounts first, then surcharges, for each order in turn. */
  row: byTestId('invoice-paper-modifier'),
  /** The name as typed, with the percent in brackets after it when the line is a percentage: "Early payment (5%)". */
  label: byTestId('invoice-paper-modifier-label'),
  /** What the line comes to: "-$1.80" for a discount, "$2.50" for a surcharge. */
  amount: byTestId('invoice-paper-modifier-amount'),
  /** The invoice's total on the paper: the items of every order, less the discounts, plus the surcharges. */
  total: byTestId('invoice-paper-total'),
} as const;

/** An order's History (`order-history`), on the locked sheet of a wide window. Read it again by closing and opening it. */
export const OrderHistoryLocators = {
  toggle: byTestId('order-history-toggle'),
  /** One event: its headline, its person and its times, and one detail for each change. */
  event: byTestId('order-history-item'),
} as const;

/** The details of the "Changed (version n)" event of an order, in the order the History lists them. */
export const detailsOfTheChange =
  (version: number): Target =>
  (page) =>
    page
      .getByTestId('order-history-item')
      .filter({ has: page.getByTestId('order-history-headline').filter({ hasText: `Changed (version ${version})` }) })
      .getByTestId('order-history-detail');

/** The "Changed (version n)" events of an order. */
export const changeEventOf =
  (version: number): Target =>
  (page) =>
    page.getByTestId('order-history-item').filter({ has: page.getByTestId('order-history-headline').filter({ hasText: `Changed (version ${version})` }) });
