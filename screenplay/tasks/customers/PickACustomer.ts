/**
 * @fileoverview PickACustomer: under Billed To, type words in the name box and press the customer in the type-ahead whose
 * name starts with them (contract 5.2f).
 * @module tasks/customers/PickACustomer
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Target } from '../../core/Target';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { Fill } from '../../interactions/Fill';
import { WaitFor } from '../../interactions/WaitFor';
import { BilledToLocators } from '../../ui/locators/customers';
import { OrderSheetLocators } from '../../ui/locators/order-sheet';

export class PickACustomer implements Task {
  private constructor(private readonly name: string) {}

  static named(name: string): PickACustomer {
    return new PickACustomer(name);
  }

  getStepName(): string {
    return 'Pick a customer from the type-ahead';
  }

  async performAs(actor: Actor): Promise<void> {
    const row: Target = (page) => BilledToLocators.option(page).filter({ hasText: this.name });
    await actor.attemptsTo(
      Fill.field(OrderSheetLocators.billedName, 'the billed name').with(this.name),
      WaitFor.shown(row, 'the customer in the type-ahead'),
      Click.on(row, 'the customer in the type-ahead'),
    );
  }
}
