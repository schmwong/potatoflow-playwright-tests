/**
 * @fileoverview MakeAnIssuedInvoice: make one delivery order for a customer of the test's own, issue its draft invoice,
 * and stay on that issued invoice (`screen-invoice`, with Edit invoice).
 * @module tasks/invoices/MakeAnIssuedInvoice
 * @category Tasks
 *
 * A saved order is on a draft invoice at once (contract 2026-12-09 (a)); Issue invoice gives it a number. The run makes
 * its own customers, so the invoice is the only one billed to that customer.
 *
 * @example await actor.attemptsTo(MakeAnIssuedInvoice.for({ customer: alpha, item: 'E2E item 1', quantity: 2, unitPrice: 12.5 }));
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { WaitFor } from '../../interactions/WaitFor';
import type { NewOrder } from '../../support/data/customers';
import { IssuedInvoiceLocators } from '../../ui/locators/invoices';
import { OpenTheApp } from '../navigation/OpenTheApp';
import { OpenTheInvoicesList } from '../navigation/OpenTheInvoicesList';
import { OpenTheOrdersList } from '../navigation/OpenTheOrdersList';
import { SubmitANewOrder } from '../orders/SubmitANewOrder';
import { IssueTheInvoice } from './IssueTheInvoice';
import { OpenTheInvoice } from './OpenTheInvoice';

export class MakeAnIssuedInvoice implements Task {
  private constructor(private readonly order: NewOrder) {}

  static for(order: NewOrder): MakeAnIssuedInvoice {
    return new MakeAnIssuedInvoice(order);
  }

  getStepName(): string {
    return 'Make an order and issue its invoice';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(
      OpenTheApp.now(),
      OpenTheOrdersList.now(),
      SubmitANewOrder.for(this.order),
      OpenTheApp.now(),
      OpenTheInvoicesList.now(),
      OpenTheInvoice.draftOf(this.order.customer),
      IssueTheInvoice.now(),
      WaitFor.shown(IssuedInvoiceLocators.edit, 'Edit invoice on the issued invoice'),
    );
  }
}
