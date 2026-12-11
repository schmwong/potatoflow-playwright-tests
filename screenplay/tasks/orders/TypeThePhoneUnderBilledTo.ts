/**
 * @fileoverview TypeThePhoneUnderBilledTo: on an order sheet, type a phone number into Billed To (for a customer picked from
 * the type-ahead who has none yet).
 * @module tasks/orders/TypeThePhoneUnderBilledTo
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Fill } from '../../interactions/Fill';
import { OrderSheetLocators } from '../../ui/locators/order-sheet';

export class TypeThePhoneUnderBilledTo implements Task {
  private constructor(private readonly phone: string) {}

  static number(phone: string): TypeThePhoneUnderBilledTo {
    return new TypeThePhoneUnderBilledTo(phone);
  }

  getStepName(): string {
    return 'Type a phone number under Billed To';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(Fill.field(OrderSheetLocators.billedPhone, 'the billed phone').with(this.phone));
  }
}
