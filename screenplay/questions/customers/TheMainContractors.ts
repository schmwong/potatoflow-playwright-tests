/**
 * @fileoverview TheMainContractors: Questions about the Customers filter (All, Main contractors), the Masthead tag on a row and
 * in the Billed To type-ahead, and the Action Centre entry (contract 5.2i, 2026-12-13 (b)).
 * @module questions/customers/TheMainContractors
 * @category Questions
 */
import { CheckElement } from '../../checks/CheckElement';
import { exactly } from '../../support/words';
import { CustomersLocators, customerItemNamed } from '../../ui/locators/customers';
import { centreMainContractors, CustomersFilterLocators as Filter, DeliveryToPickerLocators, mastheadTagInBilledToOf, mastheadTagOnTheRowOf } from '../../ui/locators/masthead';
import { Observation } from '../common/Observation';

/** The sentence under the pills while Main contractors is on, word for word. */
export const MAIN_CONTRACTORS_HINT =
  'A main contractor is a customer with a masthead. To make one, open a customer and press Attach a masthead, or add a new customer first.';

export const TheMainContractors = {
  /** The pills are there with their words, and All is chosen at first. */
  filterOffersAllAndMainContractors: () =>
    Observation.that('the Customers screen offers All and Main contractors, with All chosen', (actor) =>
      actor.checks(
        CheckElement.of(Filter.group, 'the pills').hasText('Show'),
        CheckElement.of(Filter.all, 'All').hasText(exactly('All')),
        CheckElement.of(Filter.mainContractors, 'Main contractors').hasText(exactly('Main contractors')),
        CheckElement.of(Filter.all, 'All').hasAttribute('aria-pressed', 'true'),
        CheckElement.of(Filter.mainContractors, 'Main contractors').hasAttribute('aria-pressed', 'false'),
        CheckElement.of(Filter.hint, 'the sentence about main contractors').isAbsent(),
      ),
    ),

  /** The screen is on Main contractors: that pill is pressed, All is not, and the sentence explains what a main contractor is. */
  isOnMainContractors: () =>
    Observation.that('the screen is on the Main contractors filter and says what a main contractor is', (actor) =>
      actor.checks(
        CheckElement.of(Filter.mainContractors, 'Main contractors').hasAttribute('aria-pressed', 'true'),
        CheckElement.of(Filter.all, 'All').hasAttribute('aria-pressed', 'false'),
        CheckElement.of(Filter.hint, 'the sentence about main contractors').hasText(exactly(MAIN_CONTRACTORS_HINT)),
      ),
    ),

  /** The screen is back on All: that pill is pressed and the sentence is gone. */
  isBackOnAll: () =>
    Observation.that('the screen is back on All', (actor) =>
      actor.checks(
        CheckElement.of(Filter.all, 'All').hasAttribute('aria-pressed', 'true'),
        CheckElement.of(Filter.mainContractors, 'Main contractors').hasAttribute('aria-pressed', 'false'),
        CheckElement.of(Filter.hint, 'the sentence about main contractors').isAbsent(),
      ),
    ),

  /** Nothing has a masthead yet: the sentence says so, and no customer is listed. */
  saysNoCustomerHasAMasthead: () =>
    Observation.that('the screen says no customer has a masthead yet and lists none', (actor) =>
      actor.checks(
        CheckElement.of(CustomersLocators.none, 'the sentence that no customer has a masthead').hasText(exactly('No customer has a masthead yet.')),
        CheckElement.of(CustomersLocators.items, 'the customers in the list').hasCount(0),
      ),
    ),

  /** The seed customers are listed again (the filter is off). */
  listsTheSeedCustomersAgain: () =>
    Observation.that('the list shows the seed customers again', (actor) =>
      actor.checks(
        CheckElement.of(customerItemNamed('Acme Trading'), 'the row of Acme Trading').hasCount(1),
        CheckElement.of(customerItemNamed('Beta Foods'), 'the row of Beta Foods').hasCount(1),
      ),
    ),

  /** The list has the customer, with the Masthead tag on its row. */
  listsWithTheTag: (name: string) =>
    Observation.that('the list has the customer, with the Masthead tag on its row', (actor) =>
      actor.checks(
        CheckElement.of(customerItemNamed(name), `the row of ${name}`).hasCount(1),
        CheckElement.of(mastheadTagOnTheRowOf(name), `the Masthead tag on the row of ${name}`).hasText(exactly('Masthead')),
      ),
    ),

  /** The list has the customer and its row has no Masthead tag. */
  listsWithNoTag: (name: string) =>
    Observation.that('the list has the customer, with no Masthead tag on its row', (actor) =>
      actor.checks(
        CheckElement.of(customerItemNamed(name), `the row of ${name}`).hasCount(1),
        CheckElement.of(mastheadTagOnTheRowOf(name), `a Masthead tag on the row of ${name}`).isAbsent(),
      ),
    ),

  /** The list does not have the customer at all. */
  doesNotList: (name: string) =>
    Observation.that('the list does not have the customer', (actor) => actor.checks(CheckElement.of(customerItemNamed(name), `the row of ${name}`).hasCount(0))),

  /** The Billed To type-ahead marks this customer with Masthead. */
  billedToMarks: (name: string) =>
    Observation.that('the Billed To type-ahead marks the customer with Masthead', (actor) =>
      actor.checks(CheckElement.of(mastheadTagInBilledToOf(name), `the Masthead tag of ${name} in Billed To`).hasText(exactly('Masthead'))),
    ),

  /** The Delivery To type-ahead is open and marks no one. */
  deliveryToMarksNoOne: () =>
    Observation.that('the Delivery To type-ahead is open and marks no customer with Masthead', (actor) =>
      actor.checks(
        CheckElement.of(DeliveryToPickerLocators.option, 'a customer in the Delivery To type-ahead').isShown(),
        CheckElement.of(DeliveryToPickerLocators.anyMastheadTag, 'a Masthead tag in the Delivery To type-ahead').isAbsent(),
      ),
    ),

  /** The first screen has the entry "Main contractor profiles". */
  firstScreenOffersMainContractors: () =>
    Observation.that('the first screen offers Main contractor profiles', (actor) =>
      actor.checks(CheckElement.of(centreMainContractors, 'Main contractor profiles').hasText(exactly('Main contractor profiles'))),
    ),

  /** The first screen has no such entry. */
  firstScreenOffersNoMainContractors: () =>
    Observation.that('the first screen has no Main contractor profiles entry', (actor) =>
      actor.checks(CheckElement.of(centreMainContractors, 'Main contractor profiles').isAbsent()),
    ),
};
