/**
 * @fileoverview SearchTheInvoices: type words into the search box of the invoice list (contract 5.2g).
 * @module tasks/invoices/SearchTheInvoices
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Fill } from '../../interactions/Fill';
import { InvoicesLocators } from '../../ui/locators/invoices';

export class SearchTheInvoices implements Task {
  private constructor(private readonly words: string) {}

  static for(words: string): SearchTheInvoices {
    return new SearchTheInvoices(words);
  }

  getStepName(): string {
    return 'Search the invoices';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(Fill.field(InvoicesLocators.search, 'the invoice search box').with(this.words));
  }
}
