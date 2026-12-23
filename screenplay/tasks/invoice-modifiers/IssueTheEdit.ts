/**
 * @fileoverview IssueTheEdit: on Edit invoice press Issue invoice (it writes what was typed first). It stays on the edit screen when the
 * edit is refused.
 * @module tasks/invoice-modifiers/IssueTheEdit
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { InvoiceEditLocators } from '../../ui/locators/invoices';

export class IssueTheEdit implements Task {
  static now(): IssueTheEdit {
    return new IssueTheEdit();
  }

  getStepName(): string {
    return 'Press Issue invoice on Edit invoice';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(Click.on(InvoiceEditLocators.issue, 'Issue invoice on Edit invoice'));
  }
}
