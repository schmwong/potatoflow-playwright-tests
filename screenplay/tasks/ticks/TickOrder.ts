/**
 * @fileoverview TickOrder: tick a delivery order by pressing its 48 px tick label (the first tick locks the
 * list to that customer; contract 5.2b, 2026-12-10 (d)).
 * @module tasks/ticks/TickOrder
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Target } from '../../core/Target';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import type { Customer } from '../../support/data/customers';
import { nthOf, orderCardsBilledTo, tickLabelOf } from '../../ui/locators/orders';

export class TickOrder implements Task {
  private constructor(private readonly card: Target) {}

  /** The n-th order of a customer (0 is the first). */
  static number(n: number) {
    return { of: (customer: Customer): TickOrder => new TickOrder(nthOf(orderCardsBilledTo(customer.name), n)) };
  }

  /** The first order of a customer. */
  static firstOf(customer: Customer): TickOrder {
    return TickOrder.number(0).of(customer);
  }

  /** The second order of a customer. */
  static secondOf(customer: Customer): TickOrder {
    return TickOrder.number(1).of(customer);
  }

  getStepName(): string {
    return 'Tick a delivery order';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(Click.on(tickLabelOf(this.card), 'the tick box'));
  }
}
