/**
 * @fileoverview Business tasks for making a delivery order on the desktop sheet.
 * @module tasks/business/orders
 *
 * The contract has no HTTP route that writes orders, so a scenario makes its own orders through the screen
 * (contract 5.5.10). Saving an order puts it on a solo draft invoice at once ("Pair-at-Save", 2026-12-09 (a)).
 * The order number is read after Submit and remembered for later steps; it is never written to a report.
 */
import { MemoryKey } from '../../core/Actor';
import type { Task } from '../../core/types';
import { Click } from '../../interactions/Click';
import { Fill } from '../../interactions/Fill';
import { TheText } from '../../questions/page';
import { OrdersList, OrderSheet } from '../../ui/targets';
import { doing, doingWith } from '../compose';

export interface NewOrder {
  billedName: string;
  billedPhone: string;
  item: string;
  quantity?: number;
  unitPrice?: number;
}

/** The number of the order made most recently (`DO-…`). */
export const LAST_ORDER_NUMBER = MemoryKey.of<string>('the number of the last order made');

export const SubmitANewOrder = {
  /** From the order list: start a new order, type it, Submit, remember its number, and go back to the list. */
  for: (order: NewOrder): Task =>
    doing(
      'submits a new delivery order',
      Click.on(OrdersList.newOrder, 'New order'),
      Fill.in(OrderSheet.billedName, 'the billed name').with(order.billedName),
      Fill.in(OrderSheet.billedPhone, 'the billed phone').with(order.billedPhone),
      Click.on(OrderSheet.deliverySameAsBilled, 'Same as Billed To'),
      Fill.in(OrderSheet.lineDescription(0), 'the first item').with(order.item),
      Fill.in(OrderSheet.lineQuantity(0), 'its quantity').with(String(order.quantity ?? 1)),
      Fill.in(OrderSheet.linePrice(0), 'its price').with(String(order.unitPrice ?? 10)),
      Click.on(OrderSheet.submit, 'Submit order'),
      doingWith('notes the order number', async (actor) => {
        actor.remember(LAST_ORDER_NUMBER, (await actor.asks(TheText.of(OrderSheet.doNumber))).trim());
      }),
      Click.on(OrderSheet.back, 'Back'),
    ),
};
