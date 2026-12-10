/**
 * @fileoverview ChangeTheQuantity: on the invoice edit screen, type a new quantity into one item of one order on the
 * paper (`invoice-edit-quantity-<i>` inside the `n`-th `invoice-edit-order`).
 * @module tasks/invoices/ChangeTheQuantity
 * @category Tasks
 *
 * Each box is saved by itself as it is typed (contract 5.5.7), so there is nothing to press afterwards.
 *
 * @example await actor.attemptsTo(ChangeTheQuantity.ofItem(0).onOrder(0).to(3));
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Fill } from '../../interactions/Fill';
import { InvoiceEditLocators } from '../../ui/locators/invoices';

export class ChangeTheQuantity implements Task {
  private constructor(
    private readonly order: number,
    private readonly item: number,
    private readonly quantity: number,
  ) {}

  static ofItem(item: number) {
    return { onOrder: (order: number) => ({ to: (quantity: number) => new ChangeTheQuantity(order, item, quantity) }) };
  }

  getStepName(): string {
    return `Change the quantity of item ${this.item + 1} of order ${this.order + 1} on the paper`;
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(Fill.field(InvoiceEditLocators.quantity(this.order, this.item), 'the quantity').with(String(this.quantity)));
  }
}
