/**
 * @fileoverview FillTheNewCustomer: type into the boxes of the Add New Customer dialog. A box left out is not touched.
 * @module tasks/customers/FillTheNewCustomer
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { Fill } from '../../interactions/Fill';
import { NewCustomerLocators as N } from '../../ui/locators/customers';

export interface NewCustomerDetails {
  name?: string;
  kind?: 'company' | 'person';
  /** Who to ask for at the company: the box shows only while Company is chosen. */
  person?: string;
  /** Other names, never printed. */
  aliases?: string;
  phone?: string;
  address?: string;
}

export class FillTheNewCustomer implements Task {
  private constructor(private readonly details: NewCustomerDetails) {}

  static with(details: NewCustomerDetails): FillTheNewCustomer {
    return new FillTheNewCustomer(details);
  }

  getStepName(): string {
    return 'Fill the Add New Customer dialog';
  }

  async performAs(actor: Actor): Promise<void> {
    const { name, kind, person, aliases, phone, address } = this.details;
    const steps = [
      name !== undefined && Fill.field(N.name, 'Name').with(name),
      kind !== undefined && Click.on(kind === 'company' ? N.kindCompany : N.kindPerson, kind === 'company' ? 'Company' : 'Person'),
      person !== undefined && Fill.field(N.person, "Person's name (optional)").with(person),
      aliases !== undefined && Fill.field(N.aliases, 'Other names (optional)').with(aliases),
      phone !== undefined && Fill.field(N.phone, 'Phone (needed)').with(phone),
      address !== undefined && Fill.field(N.address, 'Address (optional)').with(address),
    ].filter((step) => step !== false);
    await actor.attemptsTo(...steps);
  }
}
