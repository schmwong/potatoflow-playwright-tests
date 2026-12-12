/**
 * @fileoverview Locators for a new order sheet (contract 5.5.1, 5.5.4).
 * @module ui/locators/order-sheet
 */
import type { Target } from '../../core/Target';
import { byTestId } from './byTestId';

export const OrderSheetLocators = {
  billedName: byTestId('billed-name'),
  billedPhone: byTestId('billed-phone'),
  /** Billed To when the sheet is not being edited. */
  sheetBilled: byTestId('sheet-billed'),
  /** A saved order opens in view mode; Edit turns it into the sheet with boxes (contract 5.5.7). */
  edit: byTestId('order-edit'),
  done: byTestId('order-done'),
  deliverySameAsBilled: byTestId('delivery-same-as-billed'),
  /** Under the Billed To heading: who pays (contract 2026-12-13 (a)). */
  billedHint: byTestId('billed-hint'),
  /** Under the Delivery To heading: who gets the goods (contract 2026-12-13 (a)). */
  deliveryToHint: byTestId('delivery-to-hint'),
  /** Required on a new order. "Same as Billed To" copies the name, not an address a new customer does not have yet. */
  deliveryAddress: byTestId('order-address'),
  submit: byTestId('toolbar-submit'),
  back: byTestId('toolbar-back'),
  doNumber: byTestId('sheet-do-no'),
  /** The DO number once the order is saved; before that the same place holds words ("Given when you submit"). */
  savedDoNumber: ((page) => page.getByTestId('sheet-do-no').filter({ hasText: /^\s*DO-/ })) as Target,
  lineDescription: (n: number): Target => byTestId(`order-line-${n}-description`),
  lineQuantity: (n: number): Target => byTestId(`order-line-${n}-quantity`),
  linePrice: (n: number): Target => byTestId(`order-line-${n}-price`),
} as const;
