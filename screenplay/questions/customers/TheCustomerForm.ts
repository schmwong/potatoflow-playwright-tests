/**
 * @fileoverview TheCustomerForm: Questions about the customer form, on the Customers screen or in the dialog on an order:
 * its labels and helper, its boxes, and the refusals (contract 5.2e, 2026-12-11 (e)).
 * @module questions/customers/TheCustomerForm
 * @category Questions
 */
import { CheckElement } from '../../checks/CheckElement';
import { Observation } from '../common/Observation';
import { exactly } from '../../support/words';
import { CustomerFormLocators, type FormPlace } from '../../ui/locators/customers';
import type { CustomerDetails } from '../../tasks/customers/FillTheCustomerForm';

/** The five refusals, word for word. */
export const REFUSALS = {
  noName: 'Please type a company name or a person’s name.',
  noPhone: 'Please keep a phone number for this customer.',
  shortPhone: 'Please type a phone number of at least six digits.',
  duplicate: 'Another customer already has this name and phone number.',
  notSaved: 'The details could not be saved. Please try again.',
} as const;

export const TheCustomerForm = (place: FormPlace) => {
  const F = CustomerFormLocators;
  return {
    /** The five labels, the helper, Save and Close, and no Cancel. */
    hasItsWordsAndButtons: () =>
      Observation.that('the form has its labels, its helper, Save and Close, and no Cancel', (actor) =>
        actor.checks(
          CheckElement.of(F.form(place), 'the form').hasText('Company name'),
          CheckElement.of(F.form(place), 'the form').hasText('Person’s name'),
          CheckElement.of(F.form(place), 'the form').hasText('Other names'),
          CheckElement.of(F.form(place), 'the form').hasText('Phone number'),
          CheckElement.of(F.form(place), 'the form').hasText('Address'),
          CheckElement.of(F.helper(place), 'the helper').hasText(exactly('Updates future orders. Orders already saved and invoices already issued keep the details they had.')),
          CheckElement.of(F.save(place), 'Save').hasText(exactly('Save')),
          CheckElement.of(F.close(place), 'Close').hasText(exactly('Close')),
          CheckElement.of(F.form(place), 'the form').doesNotShow(/\bCancel\b/),
        ),
      ),

    /** The boxes hold these values; a box left out is not checked. */
    holds: (details: CustomerDetails) =>
      Observation.that('the form holds the details expected', (actor) =>
        actor.checks(
          ...[
            details.company !== undefined && CheckElement.of(F.company(place), 'Company name').hasValue(details.company),
            details.person !== undefined && CheckElement.of(F.person(place), 'Person’s name').hasValue(details.person),
            details.aliases !== undefined && CheckElement.of(F.aliases(place), 'Other names').hasValue(details.aliases),
            details.phone !== undefined && CheckElement.of(F.phone(place), 'Phone number').hasValue(details.phone),
            details.address !== undefined && CheckElement.of(F.address(place), 'Address').hasValue(details.address),
          ].filter((check) => check !== false),
        ),
      ),

    /** The form shows this refusal and stays open. */
    refuses: (sentence: string) =>
      Observation.that('the form refuses with its sentence and stays open', (actor) =>
        actor.checks(CheckElement.of(F.problem(place), 'the refusal').hasText(exactly(sentence)), CheckElement.of(F.form(place), 'the form').isShown()),
      ),
  };
};
