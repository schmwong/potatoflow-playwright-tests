/**
 * @fileoverview MakeAMasthead: on a customer's page, make a new masthead through the form (a manager, online) and save it; it is attached to the customer in the same press. Starts from the first screen.
 * @module tasks/masthead/MakeAMasthead
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import type { PictureFile } from '../../support/data/pictures';
import { ChooseALogo } from '../logo/ChooseALogo';
import { OpenTheCustomerPage } from '../customers/OpenTheCustomerPage';
import { OpenTheCustomers } from '../customers/OpenTheCustomers';
import { OpenTheApp } from '../navigation/OpenTheApp';
import { FillTheMastheadForm, type MastheadDetails } from './FillTheMastheadForm';
import { SaveTheMasthead } from './SaveTheMasthead';
import { StartAMasthead } from './StartAMasthead';

export class MakeAMasthead implements Task {
  private constructor(
    private readonly customerName: string,
    private readonly details: MastheadDetails,
    private readonly logo?: PictureFile,
  ) {}

  /** The customer's name, the masthead's details and, if there is to be one, its logo. */
  static forTheCustomer(customerName: string, details: MastheadDetails, logo?: PictureFile): MakeAMasthead {
    return new MakeAMasthead(customerName, details, logo);
  }

  getStepName(): string {
    return 'Make a masthead for the customer';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(
      OpenTheApp.now(),
      OpenTheCustomers.now(),
      OpenTheCustomerPage.of(this.customerName),
      StartAMasthead.now(),
      FillTheMastheadForm.with(this.details),
    );
    if (this.logo) await actor.attemptsTo(ChooseALogo.in('masthead-form').from(this.logo));
    await actor.attemptsTo(SaveTheMasthead.now());
  }
}
