/**
 * @fileoverview EditTheInvoiceOnAPhone: on an issued invoice opened on a phone, press Edit invoice and wait for the box of discounts and
 * surcharges in the first order's card.
 * @module tasks/invoice-modifiers/EditTheInvoiceOnAPhone
 * @category Tasks
 *
 * `EditTheInvoice` waits for an item box of the desktop paper, which a phone's card does not have, so a phone waits for the box itself.
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { WaitFor } from '../../interactions/WaitFor';
import { EditModifierBox } from '../../ui/locators/invoice-modifiers';
import { InvoiceEditLocators, IssuedInvoiceLocators } from '../../ui/locators/invoices';

export class EditTheInvoiceOnAPhone implements Task {
  static now(): EditTheInvoiceOnAPhone {
    return new EditTheInvoiceOnAPhone();
  }

  getStepName(): string {
    return 'Edit the issued invoice on a phone';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(
      Click.on(IssuedInvoiceLocators.edit, 'Edit invoice'),
      WaitFor.shown(InvoiceEditLocators.screen, 'the invoice edit screen'),
      WaitFor.shown(EditModifierBox.section, "the box of discounts and surcharges in the order's card"),
    );
  }
}
