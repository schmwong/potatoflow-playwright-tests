/**
 * @fileoverview TheBilledTo: Questions about pick-first Billed To on an order sheet: the type-ahead and its Add New Customer
 * row, and what Submit says about a customer nobody picked (contract 5.2f, 2026-12-11 (f)).
 * @module questions/customers/TheBilledTo
 * @category Questions
 */
import { CheckElement } from '../../checks/CheckElement';
import { Observation } from '../common/Observation';
import { exactly } from '../../support/words';
import { BilledToLocators, billedOptionNamed } from '../../ui/locators/customers';
import { OrderSheetLocators } from '../../ui/locators/order-sheet';

export const PICK_FIRST_REFUSAL = 'Please pick a customer from the list, or choose Add New Customer.';

export const TheBilledTo = {
  /** Submit refused the customer typed and the order was not saved. */
  refusedAnUnknownCustomer: () =>
    Observation.that('Billed To asks for a customer to be picked and the order is not saved', (actor) =>
      actor.checks(
        CheckElement.of(BilledToLocators.error, 'the refusal under Billed To').hasText(exactly(PICK_FIRST_REFUSAL)),
        CheckElement.of(OrderSheetLocators.savedDoNumber, 'a DO number').isAbsent(),
      ),
    ),

  /** The order was saved: it has a DO number. */
  orderWasSaved: () =>
    Observation.that('the order is saved and has a DO number', (actor) =>
      actor.checks(CheckElement.of(OrderSheetLocators.savedDoNumber, 'the DO number').isShown(), CheckElement.of(BilledToLocators.error, 'a refusal under Billed To').isAbsent()),
    ),

  /** The type-ahead lists the customer with this name (found by its Pinyin, contract 5.2g). */
  listsTheCustomer: (name: string) =>
    Observation.that('the type-ahead lists the customer', (actor) =>
      actor.checks(CheckElement.of(billedOptionNamed(name), `the row of ${name} in the type-ahead`).hasCount(1)),
    ),

  /** The type-ahead lists the customers that match, and Add New Customer as its last row, which is not a customer row. */
  offersAddNewCustomerLast: (matches: number) =>
    Observation.that('the type-ahead lists the matching customers and ends with Add New Customer', (actor) =>
      actor.checks(
        CheckElement.of(BilledToLocators.option, 'the customer rows').hasCount(matches),
        CheckElement.of(BilledToLocators.addNew, 'Add New Customer').hasText(exactly('Add New Customer')),
        CheckElement.of(BilledToLocators.addNew, 'Add New Customer').hasAttribute('role', 'option'),
        CheckElement.of(BilledToLocators.lastRow, 'the last row of the type-ahead').hasAttribute('data-testid', 'billed-add-new'),
      ),
    ),
};
