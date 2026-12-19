/**
 * @fileoverview OpenTheDraftInvoiceOfANewOrder: make one delivery order for a customer of the test's own and open the draft invoice it
 * is on, ready for the boxes of discounts and surcharges.
 * @module tasks/invoice-modifiers/OpenTheDraftInvoiceOfANewOrder
 * @category Tasks
 *
 * A saved order is on a draft invoice at once (contract 2026-12-09 (a)). The run makes its own customers, so the draft holds only
 * this order, and the actor remembers the order's number (`MEMORY.lastOrderNumber`) for the "DO-…:" in front of a refusal.
 *
 * @example await actor.attemptsTo(OpenTheDraftInvoiceOfANewOrder.for({ customer, item: 'E2E item 1', quantity: 3, unitPrice: 6 }));
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import type { NewOrder } from '../../support/data/customers';
import { OpenTheInvoice } from '../invoices/OpenTheInvoice';
import { OpenTheApp } from '../navigation/OpenTheApp';
import { OpenTheInvoicesList } from '../navigation/OpenTheInvoicesList';
import { OpenTheOrdersList } from '../navigation/OpenTheOrdersList';
import { SubmitANewOrder } from '../orders/SubmitANewOrder';

export class OpenTheDraftInvoiceOfANewOrder implements Task {
  private constructor(private readonly order: NewOrder) {}

  static for(order: NewOrder): OpenTheDraftInvoiceOfANewOrder {
    return new OpenTheDraftInvoiceOfANewOrder(order);
  }

  getStepName(): string {
    return 'Make an order and open its draft invoice';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(
      OpenTheApp.now(),
      OpenTheOrdersList.now(),
      SubmitANewOrder.for(this.order),
      OpenTheApp.now(),
      OpenTheInvoicesList.now(),
      OpenTheInvoice.draftOf(this.order.customer),
    );
  }
}
