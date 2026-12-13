/**
 * @fileoverview FillTheMastheadForm: type into the boxes of the masthead form that are given; the others are left as they are.
 * @module tasks/masthead/FillTheMastheadForm
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Fill } from '../../interactions/Fill';
import { MastheadFormLocators as F } from '../../ui/locators/masthead';

export interface MastheadDetails {
  /** "Name of this masthead": only for the manager, to tell mastheads apart. */
  label?: string;
  /** "Heading": the business name printed at the top. */
  heading?: string;
  address?: string;
  phone?: string;
  mobile?: string;
  email?: string;
  registrationNo?: string;
}

export class FillTheMastheadForm implements Task {
  private constructor(private readonly details: MastheadDetails) {}

  static with(details: MastheadDetails): FillTheMastheadForm {
    return new FillTheMastheadForm(details);
  }

  getStepName(): string {
    return 'Fill the masthead form';
  }

  async performAs(actor: Actor): Promise<void> {
    const boxes: [keyof MastheadDetails, typeof F.label, string][] = [
      ['label', F.label, 'the name of the masthead'],
      ['heading', F.heading, 'the heading'],
      ['address', F.address, 'the address'],
      ['phone', F.phone, 'the phone'],
      ['mobile', F.mobile, 'the mobile'],
      ['email', F.email, 'the email'],
      ['registrationNo', F.registrationNo, 'the registration number'],
    ];
    for (const [key, target, what] of boxes) {
      const text = this.details[key];
      if (text !== undefined) await actor.attemptsTo(Fill.field(target, what).with(text));
    }
  }
}
