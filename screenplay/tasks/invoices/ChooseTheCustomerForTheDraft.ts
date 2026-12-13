/**
 * @fileoverview ChooseTheCustomerForTheDraft: in the Change customer dialog, type words into the picker and press the customer
 * whose row holds them; the dialog then says what will happen (contract 5.5.5, 2026-12-13 (a)).
 * @module tasks/invoices/ChooseTheCustomerForTheDraft
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { Fill } from '../../interactions/Fill';
import { WaitFor } from '../../interactions/WaitFor';
import { InvoiceRebillLocators as R, rebillOptionNamed } from '../../ui/locators/invoices';

export class ChooseTheCustomerForTheDraft implements Task {
  private constructor(private readonly name: string) {}

  static named(name: string): ChooseTheCustomerForTheDraft {
    return new ChooseTheCustomerForTheDraft(name);
  }

  getStepName(): string {
    return 'Choose the customer the draft is billed to instead';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(
      Fill.field(R.name, 'the name box of Change customer').with(this.name),
      WaitFor.shown(rebillOptionNamed(this.name), 'the customer in the picker'),
      Click.on(rebillOptionNamed(this.name), 'the customer in the picker'),
      WaitFor.shown(R.ask, 'the sentence about what will happen'),
    );
  }
}
