/**
 * @fileoverview FillTheCustomerForm: type into the boxes of the customer form, on the Customers screen or in the dialog on
 * an order. A box left out is not touched; an empty text clears it.
 * @module tasks/customers/FillTheCustomerForm
 * @category Tasks
 *
 * @example await actor.attemptsTo(FillTheCustomerForm.in('dialog').with({ phone: '81234567' }));
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Fill } from '../../interactions/Fill';
import { CustomerFormLocators, type FormPlace } from '../../ui/locators/customers';

export interface CustomerDetails {
  company?: string;
  person?: string;
  aliases?: string;
  phone?: string;
  address?: string;
}

export class FillTheCustomerForm implements Task {
  private constructor(
    private readonly place: FormPlace,
    private readonly details: CustomerDetails,
  ) {}

  static in(place: FormPlace) {
    return { with: (details: CustomerDetails): FillTheCustomerForm => new FillTheCustomerForm(place, details) };
  }

  getStepName(): string {
    return 'Fill the customer form';
  }

  async performAs(actor: Actor): Promise<void> {
    const { company, person, aliases, phone, address } = this.details;
    const F = CustomerFormLocators;
    const steps = [
      company !== undefined && Fill.field(F.company(this.place), 'Company name').with(company),
      person !== undefined && Fill.field(F.person(this.place), 'Person’s name').with(person),
      aliases !== undefined && Fill.field(F.aliases(this.place), 'Other names').with(aliases),
      phone !== undefined && Fill.field(F.phone(this.place), 'Phone number').with(phone),
      address !== undefined && Fill.field(F.address(this.place), 'Address').with(address),
    ].filter((step) => step !== false);
    await actor.attemptsTo(...steps);
  }
}
