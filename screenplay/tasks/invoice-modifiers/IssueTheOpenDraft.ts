/**
 * @fileoverview IssueTheOpenDraft: on the open draft invoice press Issue invoice (it writes what was typed in the boxes first) and wait
 * for the issued invoice, with Edit invoice on it.
 * @module tasks/invoice-modifiers/IssueTheOpenDraft
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { WaitFor } from '../../interactions/WaitFor';
import { IssuedInvoiceLocators } from '../../ui/locators/invoices';
import { IssueTheInvoice } from '../invoices/IssueTheInvoice';

export class IssueTheOpenDraft implements Task {
  static now(): IssueTheOpenDraft {
    return new IssueTheOpenDraft();
  }

  getStepName(): string {
    return 'Issue the open draft and wait for the issued invoice';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(IssueTheInvoice.now(), WaitFor.shown(IssuedInvoiceLocators.edit, 'Edit invoice on the issued invoice'));
  }
}
