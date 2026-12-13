/**
 * @fileoverview Locators for the masthead on the delivery order: the choice under Billed To, the paper's head, the notes, the
 * phone's one line and the paper views (contract 5.2j / 2026-12-13 (c)).
 * @module ui/locators/order-masthead
 *
 * The choice and its notes are drawn only while the computer holds at least one masthead. The paper's head is `letterhead` (the
 * same block as before) and carries `data-source` = `contractor` or `ours`. A viewer opens the paper view `print-do`, not the sheet.
 */
import type { Target } from '../../core/Target';
import { byTestId } from './byTestId';

export const OrderMastheadLocators = {
  /** Billed To and the choice; carries `data-accent="masthead"` only while a main contractor's masthead is on the paper. */
  billedTo: byTestId('sheet-billed-to'),
  /** The wrapper of the choice, with `data-masthead` = `contractor`, `ours` or `waiting`. */
  choice: byTestId('sheet-masthead'),
  /** The choice itself (an order that can be edited). */
  select: byTestId('masthead-select'),
  /** The option the choice shows now. */
  selectedOption: ((page) => page.getByTestId('masthead-select').locator('option:checked')) as Target,
  /** The first option of the choice ("Our letterhead"), and the option of a masthead by its name. */
  firstOption: ((page) => page.getByTestId('masthead-select').locator('option').first()) as Target,
  /** Back to the customer's own masthead, only after a choice was made by hand. */
  follow: byTestId('masthead-follow'),
  /** The masthead's name in place of the choice (an order that cannot be edited). */
  name: byTestId('sheet-masthead-name'),
  note: byTestId('masthead-note'),
  fallbackNote: byTestId('masthead-fallback-note'),
  waiting: byTestId('masthead-waiting'),
  /** Under the Ordered By box on the sheet: it is not printed while it is the same as Billed To. */
  orderedByNote: byTestId('ordered-by-masthead-note'),
  /** The sheet the order is written on (wide window). */
  sheet: byTestId('order-sheet'),
  /** The head of the paper, on the sheet and on the paper view. */
  letterhead: byTestId('letterhead'),
  letterheadName: byTestId('letterhead-name'),
  letterheadLogo: byTestId('letterhead-logo'),
  /** The sheet's Print button (an order that exists). */
  print: byTestId('toolbar-print'),
  /** The paper view's Print button. */
  paperPrint: byTestId('print-button'),
  /** The one read-only line of the phone form, with `data-masthead`. */
  phoneLine: byTestId('order-masthead-line'),
  /** "Same as Billed To" (a switch, on at first) and the box for other names, which shows only while it is off. */
  orderedBySame: byTestId('ordered-by-same'),
  orderedByText: byTestId('ordered-by-text'),
  /** The words of the paper's Ordered By box exist only when there is something to print there. */
  paperOrderedBy: byTestId('paper-ordered-by'),
  paperPage: byTestId('print-do'),
  /** The notice that takes the head of the paper while the masthead is not on this computer (sheet), and its twin on the paper view. */
  sheetMissing: byTestId('sheet-masthead-missing'),
  printMissing: byTestId('print-masthead-missing'),
  /** The sentence a refused Submit shows. */
  orderProblem: byTestId('order-problem'),
  /** The sheet of an order that cannot be changed (an issued invoice). */
  lockedSheet: byTestId('screen-order-locked'),
} as const;

/** The option of the Masthead choice that reads exactly `label`. */
export const mastheadOptionOf =
  (label: string): Target =>
  (page) =>
    page.getByTestId('masthead-select').locator('option').filter({ hasText: new RegExp(`^\\s*${label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`) });

/** The card of the order with this number on the Orders list (search the list for the number first). */
export const orderCardNumbered =
  (orderNumber: string): Target =>
  (page) =>
    page.getByTestId('orders-item').filter({ hasText: orderNumber }).first();
