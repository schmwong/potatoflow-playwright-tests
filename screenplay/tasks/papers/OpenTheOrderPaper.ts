/**
 * @fileoverview OpenTheOrderPaper: on a phone-sized window, open the printed delivery order (`print-do`) of the customer's
 * order and wait for the paper. The order's card is found by the customer's name as it is now.
 * @module tasks/papers/OpenTheOrderPaper
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { ResizeWindow } from '../../interactions/ResizeWindow';
import { WaitFor } from '../../interactions/WaitFor';
import { phoneOrderCardOf, PrintedOrderLocators, printOrderOn } from '../../ui/locators/papers';
import { OpenTheApp } from '../navigation/OpenTheApp';
import { OpenTheOrdersList } from '../navigation/OpenTheOrdersList';

export class OpenTheOrderPaper implements Task {
  private constructor(private readonly customerName: string) {}

  /** `customerName` is the customer's name now, which is what the card of the order reads. */
  static of(customerName: string): OpenTheOrderPaper {
    return new OpenTheOrderPaper(customerName);
  }

  getStepName(): string {
    return 'Open the printed delivery order on a phone';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(
      ResizeWindow.toAPhone(),
      OpenTheApp.now(),
      OpenTheOrdersList.now(),
      Click.on(printOrderOn(phoneOrderCardOf(this.customerName)), 'View or print on the order'),
      WaitFor.shown(PrintedOrderLocators.paper, 'the printed order'),
    );
  }
}
