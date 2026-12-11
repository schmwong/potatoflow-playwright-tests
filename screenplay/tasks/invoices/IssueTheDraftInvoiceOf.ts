/**
 * @fileoverview IssueTheDraftInvoiceOf: from the first screen, open the customer's draft invoice and issue it, and wait for
 * the issued invoice (Edit invoice is on it). The customer's name on the card is the name now.
 * @module tasks/invoices/IssueTheDraftInvoiceOf
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { WaitFor } from '../../interactions/WaitFor';
import type { Customer } from '../../support/data/customers';
import { IssuedInvoiceLocators } from '../../ui/locators/invoices';
import { OpenTheApp } from '../navigation/OpenTheApp';
import { OpenTheInvoicesList } from '../navigation/OpenTheInvoicesList';
import { IssueTheInvoice } from './IssueTheInvoice';
import { OpenTheInvoice } from './OpenTheInvoice';

export class IssueTheDraftInvoiceOf implements Task {
  private constructor(private readonly customer: Customer) {}

  static for(customer: Customer): IssueTheDraftInvoiceOf {
    return new IssueTheDraftInvoiceOf(customer);
  }

  getStepName(): string {
    return 'Issue the draft invoice of the customer';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(
      OpenTheApp.now(),
      OpenTheInvoicesList.now(),
      OpenTheInvoice.draftOf(this.customer),
      IssueTheInvoice.now(),
      WaitFor.shown(IssuedInvoiceLocators.edit, 'Edit invoice on the issued invoice'),
    );
  }
}
