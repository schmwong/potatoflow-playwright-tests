/**
 * @fileoverview TheCustomers: Questions about the Customers screen: the list, the search, what a save says, and what a
 * viewer or an account admin sees (contract 5.2e, 2026-12-11 (e)).
 * @module questions/customers/TheCustomers
 * @category Questions
 */
import { CheckElement } from '../../checks/CheckElement';
import { Observation } from '../common/Observation';
import { exactly } from '../../support/words';
import { LandingLocators } from '../../ui/locators/enrolment';
import { CustomersLocators, customerItemNamed, customersButton, inCustomerItem } from '../../ui/locators/customers';

/** The seed customers by name and code (contract section 3). None has a phone number or an address at first. */
export const SEED_CUSTOMERS = [
  { name: 'Acme Trading', code: 'ACME' },
  { name: 'Beta Foods', code: 'BETA' },
  { name: 'Chen Hawker Stall', code: 'STALL' },
  { name: 'Lian Shan Temple', code: 'TEMPLE' },
] as const;

export const TheCustomers = {
  /** Each seed customer is a row with its code, and shows neither a phone number nor an address. */
  listsTheSeedCustomers: () =>
    Observation.that('the list has the four seed customers with their codes and no phone number or address', (actor) =>
      actor.checks(
        ...SEED_CUSTOMERS.flatMap(({ name, code }) => [
          CheckElement.of(customerItemNamed(name), `the row of ${name}`).hasCount(1),
          CheckElement.of(inCustomerItem(name, 'customers-item-code'), `the code of ${name}`).hasText(exactly(code)),
          CheckElement.of(inCustomerItem(name, 'customers-item-phone'), `a phone number on ${name}`).isAbsent(),
          CheckElement.of(inCustomerItem(name, 'customers-item-address'), `an address on ${name}`).isAbsent(),
        ]),
      ),
    ),

  /** The list has a row of the customer with this name (others may be there too). */
  listsTheCustomer: (name: string) =>
    Observation.that('the list has the customer searched for', (actor) =>
      actor.checks(CheckElement.of(customerItemNamed(name), `the row of ${name}`).hasCount(1)),
    ),

  /** The row of this customer shows this short code. */
  showsTheCodeOf: (name: string, code: string) =>
    Observation.that('the row of the customer shows the short code made for it', (actor) =>
      actor.checks(CheckElement.of(inCustomerItem(name, 'customers-item-code'), `the code of ${name}`).hasText(exactly(code))),
    ),

  /** Only the customer with this name is left in the list. */
  listsOnly: (name: string) =>
    Observation.that('the list is narrowed to the one customer searched for', (actor) =>
      actor.checks(
        CheckElement.of(CustomersLocators.items, 'the customers in the list').hasCount(1),
        CheckElement.of(customerItemNamed(name), `the row of ${name}`).hasCount(1),
      ),
    ),

  saysNoCustomerMatches: () =>
    Observation.that('the screen says no customer matches', (actor) =>
      actor.checks(
        CheckElement.of(CustomersLocators.none, 'the sentence that nothing matches').hasText(exactly('No customer matches. Try fewer words.')),
        CheckElement.of(CustomersLocators.items, 'the customers in the list').hasCount(0),
      ),
    ),

  saidItSaved: (name: string) =>
    Observation.that('the screen says the details were saved', (actor) =>
      actor.checks(CheckElement.of(CustomersLocators.flash, 'the message after saving').hasText(exactly(`Saved the details of ${name}.`))),
    ),

  saidNothingChanged: () =>
    Observation.that('the screen says nothing was changed', (actor) =>
      actor.checks(CheckElement.of(CustomersLocators.flash, 'the message after saving').hasText(exactly('Nothing was changed.'))),
    ),

  /** The row of this customer shows this address. */
  showsTheAddressOf: (name: string, address: string) =>
    Observation.that('the row of the customer shows the address saved', (actor) =>
      actor.checks(CheckElement.of(inCustomerItem(name, 'customers-item-address'), `the address of ${name}`).hasText(exactly(address))),
    ),

  /** The row of this customer shows this phone number. */
  showsThePhoneOf: (name: string, phone: string) =>
    Observation.that('the row of the customer shows the phone number saved', (actor) =>
      actor.checks(CheckElement.of(inCustomerItem(name, 'customers-item-phone'), `the phone of ${name}`).hasText(exactly(phone))),
    ),

  /** The form is closed and nothing was saved: no editor, no message. */
  leftTheFormWithoutSaving: () =>
    Observation.that('the form is closed and nothing was saved', (actor) =>
      actor.checks(
        CheckElement.of(CustomersLocators.editor, 'the customer editor').isAbsent(),
        CheckElement.of(CustomersLocators.flash, 'a message about saving').isAbsent(),
      ),
    ),

  /** A viewer: the list is there to look at, with the sentence that it cannot be changed and no Edit. */
  canOnlyBeLookedAt: () =>
    Observation.that('the customers can be looked at but not changed', (actor) =>
      actor.checks(
        CheckElement.of(CustomersLocators.items, 'the customers in the list').isShown(),
        CheckElement.of(CustomersLocators.viewOnly, 'the view-only sentence').hasText(exactly('You can look at customers, but not change them.')),
        CheckElement.of(CustomersLocators.edit, 'an Edit button').hasCount(0),
      ),
    ),

  /** A manager: the list has Edit on every row and no view-only sentence. */
  canBeEdited: () =>
    Observation.that('the customers can be edited', (actor) =>
      actor.checks(
        CheckElement.of(CustomersLocators.edit, 'an Edit button').isShown(),
        CheckElement.of(CustomersLocators.viewOnly, 'the view-only sentence').isAbsent(),
      ),
    ),

  /** An account admin lands on People, which has no Customers button. */
  isNotOfferedOnThePeopleScreen: () =>
    Observation.that('People is shown and has no Customers button', (actor) =>
      actor.checks(CheckElement.of(LandingLocators.people, 'the People screen').isShown(), CheckElement.of(customersButton, 'the Customers button').isAbsent()),
    ),
};
