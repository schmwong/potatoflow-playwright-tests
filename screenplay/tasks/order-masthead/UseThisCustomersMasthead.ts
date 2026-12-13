/**
 * @fileoverview Press "Use this customer's masthead": the choice follows Billed To again.
 * @module tasks/order-masthead/UseThisCustomersMasthead
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { OrderMastheadLocators as O } from '../../ui/locators/order-masthead';

export class UseThisCustomersMasthead implements Task {
  static now(): UseThisCustomersMasthead {
    return new UseThisCustomersMasthead();
  }

  getStepName(): string {
    return "Press Use this customer's masthead";
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(Click.on(O.follow, "Use this customer's masthead"));
  }
}
