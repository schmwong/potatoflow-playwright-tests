/**
 * @fileoverview OpenTheMainContractors: on the first screen, press Main contractor profiles; the Customers screen opens already on the Main contractors filter.
 * @module tasks/masthead/OpenTheMainContractors
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { WaitFor } from '../../interactions/WaitFor';
import { CustomersLocators } from '../../ui/locators/customers';
import { centreMainContractors } from '../../ui/locators/masthead';

export class OpenTheMainContractors implements Task {
  static now(): OpenTheMainContractors {
    return new OpenTheMainContractors();
  }

  getStepName(): string {
    return 'Open Main contractor profiles from the first screen';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(
      Click.on(centreMainContractors, 'Main contractor profiles'),
      WaitFor.shown(CustomersLocators.listOrNone, 'the customers or the sentence that no customer has a masthead'),
    );
  }
}
