/**
 * @fileoverview Locators for a new order sheet (contract 5.5.1, 5.5.4).
 * @module ui/locators/order-sheet
 */
import type { Target } from '../../core/Target';
import { byTestId } from './byTestId';

export const OrderSheetLocators = {
  billedName: byTestId('billed-name'),
  billedPhone: byTestId('billed-phone'),
  deliverySameAsBilled: byTestId('delivery-same-as-billed'),
  submit: byTestId('toolbar-submit'),
  back: byTestId('toolbar-back'),
  doNumber: byTestId('sheet-do-no'),
  lineDescription: (n: number): Target => byTestId(`order-line-${n}-description`),
  lineQuantity: (n: number): Target => byTestId(`order-line-${n}-quantity`),
  linePrice: (n: number): Target => byTestId(`order-line-${n}-price`),
} as const;
