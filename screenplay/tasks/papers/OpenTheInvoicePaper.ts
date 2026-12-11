/**
 * @fileoverview OpenTheInvoicePaper: on a phone-sized window, open the invoice of the customer, press "View or print
 * invoice" and wait for the printed invoice (`print-invoice`). The invoice's card is found by the customer's name as it is
 * now.
 * @module tasks/papers/OpenTheInvoicePaper
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { ResizeWindow } from '../../interactions/ResizeWindow';
import { WaitFor } from '../../interactions/WaitFor';
import { openInvoiceOn, phoneInvoiceCardOf, PrintedInvoiceLocators } from '../../ui/locators/papers';
import { OpenTheApp } from '../navigation/OpenTheApp';
import { OpenTheInvoicesList } from '../navigation/OpenTheInvoicesList';

export class OpenTheInvoicePaper implements Task {
  private constructor(private readonly customerName: string) {}

  static of(customerName: string): OpenTheInvoicePaper {
    return new OpenTheInvoicePaper(customerName);
  }

  getStepName(): string {
    return 'Open the printed invoice on a phone';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(
      ResizeWindow.toAPhone(),
      OpenTheApp.now(),
      OpenTheInvoicesList.now(),
      Click.on(openInvoiceOn(phoneInvoiceCardOf(this.customerName)), 'the invoice card'),
      Click.on(PrintedInvoiceLocators.printButton, 'View or print invoice'),
      WaitFor.shown(PrintedInvoiceLocators.paper, 'the printed invoice'),
    );
  }
}
