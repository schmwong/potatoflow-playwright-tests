/**
 * @fileoverview SortTheCustomers: press A → Z or Z → A above the Customers list.
 * @module tasks/customers/SortTheCustomers
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { CheckElement } from '../../checks/CheckElement';
import { Click } from '../../interactions/Click';
import { CustomersLocators } from '../../ui/locators/customers';

export class SortTheCustomers implements Task {
  private constructor(private readonly backwards: boolean) {}

  static aToZ(): SortTheCustomers {
    return new SortTheCustomers(false);
  }

  static zToA(): SortTheCustomers {
    return new SortTheCustomers(true);
  }

  getStepName(): string {
    return this.backwards ? 'Sort the customers Z to A' : 'Sort the customers A to Z';
  }

  async performAs(actor: Actor): Promise<void> {
    const button = this.backwards ? CustomersLocators.sortZa : CustomersLocators.sortAz;
    await actor.attemptsTo(Click.on(button, this.backwards ? 'Z → A' : 'A → Z'));
    // The button says it is pressed a moment after the list is reordered; a press on the rail before that is lost.
    await actor.checks(CheckElement.of(button, 'the sort button pressed').hasAttribute('aria-pressed', 'true'));
  }
}
