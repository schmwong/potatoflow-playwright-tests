/**
 * @fileoverview PickTheCustomersFilter: on the Customers screen, press All or Main contractors.
 * @module tasks/masthead/PickTheCustomersFilter
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { WaitFor } from '../../interactions/WaitFor';
import { CustomersLocators } from '../../ui/locators/customers';
import { CustomersFilterLocators } from '../../ui/locators/masthead';

export class PickTheCustomersFilter implements Task {
  private constructor(private readonly which: 'all' | 'main-contractors') {}

  static all(): PickTheCustomersFilter {
    return new PickTheCustomersFilter('all');
  }

  static mainContractors(): PickTheCustomersFilter {
    return new PickTheCustomersFilter('main-contractors');
  }

  getStepName(): string {
    return this.which === 'all' ? 'Press All in the Customers filter' : 'Press Main contractors in the Customers filter';
  }

  async performAs(actor: Actor): Promise<void> {
    const pill = this.which === 'all' ? CustomersFilterLocators.all : CustomersFilterLocators.mainContractors;
    await actor.attemptsTo(Click.on(pill, this.which === 'all' ? 'All' : 'Main contractors'), WaitFor.shown(CustomersLocators.listOrNone, 'the list or the sentence that nothing is in it'));
  }
}
