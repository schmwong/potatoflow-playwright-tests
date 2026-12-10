/**
 * @fileoverview OpenTheInvoicesList: from the first screen, open the invoices.
 * @module tasks/navigation/OpenTheInvoicesList
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { HomeLocators } from '../../ui/locators/shell';

export class OpenTheInvoicesList implements Task {
  static now(): OpenTheInvoicesList {
    return new OpenTheInvoicesList();
  }

  getStepName(): string {
    return 'Open the invoices';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(Click.on(HomeLocators.invoices, 'Invoices'));
  }
}
