/**
 * @fileoverview TheCustomerDetails: Questions about a customer's page, which a press on a row of the Customers list opens: it is
 * read only, and Edit is on it for a manager only (contract 5.2h, 2026-12-12 (b)).
 * @module questions/customers/TheCustomerDetails
 * @category Questions
 */
import { CheckElement } from '../../checks/CheckElement';
import { Observation } from '../common/Observation';
import { exactly } from '../../support/words';
import { CustomerDetailsLocators as D, CustomersLocators } from '../../ui/locators/customers';

export const TheCustomerDetails = {
  /** The page is open for this customer, with its short code, and no form has replaced it. */
  isOpenFor: (name: string, code: string) =>
    Observation.that("the customer's page is open, read only, with the name and the short code", (actor) =>
      actor.checks(
        CheckElement.of(D.page, "the customer's page").isShown(),
        CheckElement.of(D.name, 'the heading of the page').hasText(exactly(name)),
        CheckElement.of(D.code, 'the short code on the page').hasText(code),
        CheckElement.of(CustomersLocators.editor, 'the customer form').isAbsent(),
      ),
    ),

  /** A manager has Edit on the page. */
  offersEdit: () =>
    Observation.that("the customer's page has an Edit button", (actor) =>
      actor.checks(CheckElement.of(CustomersLocators.edit, 'the Edit button').isShown()),
    ),

  /** A viewer sees the page and no Edit. */
  offersNoEdit: () =>
    Observation.that("the customer's page has no Edit button", (actor) =>
      actor.checks(CheckElement.of(D.page, "the customer's page").isShown(), CheckElement.of(CustomersLocators.edit, 'the Edit button').isAbsent()),
    ),

  /** The form was closed and nothing was saved: the page is back, the form and the message about saving are not. */
  isBackWithNothingSaved: () =>
    Observation.that("the customer's page is back and nothing was saved", (actor) =>
      actor.checks(
        CheckElement.of(D.page, "the customer's page").isShown(),
        CheckElement.of(CustomersLocators.editor, 'the customer form').isAbsent(),
        CheckElement.of(CustomersLocators.flash, 'a message about saving').isAbsent(),
      ),
    ),

  /** The page shows who to ask for, and the other names the customer is found by. */
  showsThePersonAndTheOtherNames: (person: string, aliases: string) =>
    Observation.that('the page shows the person to ask for and the other names', (actor) =>
      actor.checks(
        CheckElement.of(D.person, 'the person on the page').hasText(person),
        CheckElement.of(D.aliases, 'the other names on the page').hasText(aliases),
      ),
    ),
};
