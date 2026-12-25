/**
 * @fileoverview IssueTheEditAndWait: on Edit invoice press Issue invoice and wait for the new issued invoice, with Edit invoice on it.
 * @module tasks/invoice-modifiers/IssueTheEditAndWait
 * @category Tasks
 *
 * The edit is written when the issued invoice is on the screen, so a test that reads what the edit wrote (the order's History) waits for
 * it first. `IssueTheEdit` is for a refusal: it stays on the edit screen.
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { WaitFor } from '../../interactions/WaitFor';
import { IssuedInvoiceLocators } from '../../ui/locators/invoices';
import { IssueTheEdit } from './IssueTheEdit';

export class IssueTheEditAndWait implements Task {
  static now(): IssueTheEditAndWait {
    return new IssueTheEditAndWait();
  }

  getStepName(): string {
    return 'Issue the edit and wait for the issued invoice';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(IssueTheEdit.now(), WaitFor.shown(IssuedInvoiceLocators.edit, 'Edit invoice on the new issued invoice'));
  }
}
