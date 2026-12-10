/**
 * @fileoverview NoteTheListDensity: remember the card density the order list shows now, to compare later.
 * @module tasks/view/NoteTheListDensity
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { AttributeOf } from '../../questions/common/AttributeOf';
import { MEMORY } from '../../support/memory';
import { OrdersLocators } from '../../ui/locators/orders';

export class NoteTheListDensity implements Task {
  static now(): NoteTheListDensity {
    return new NoteTheListDensity();
  }

  getStepName(): string {
    return 'Note the density of the order list';
  }

  async performAs(actor: Actor): Promise<void> {
    actor.remember(MEMORY.density, await actor.asks(AttributeOf.first(OrdersLocators.list, 'data-density')));
  }
}
