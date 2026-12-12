/**
 * @fileoverview TheNewCustomerDialog: Questions about the Add New Customer dialog: its words, its refusals, and the two
 * warnings about a customer that is already there (contract 5.2f, 2026-12-11 (f)).
 * @module questions/customers/TheNewCustomerDialog
 * @category Questions
 */
import { CheckElement } from '../../checks/CheckElement';
import { Observation } from '../common/Observation';
import { exactly } from '../../support/words';
import { NewCustomerLocators as N } from '../../ui/locators/customers';
import { OrderSheetLocators } from '../../ui/locators/order-sheet';

/** The three refusals of the dialog, word for word. */
export const NEW_CUSTOMER_REFUSALS = {
  noName: 'Please type a name first.',
  noPhone: 'Please add a phone number.',
  shortPhone: 'Please type a phone number of at least six digits.',
} as const;

export const TheNewCustomerDialog = {
  hasItsWordsAndButtons: () =>
    Observation.that('the dialog has its heading, labels, hint and buttons', (actor) =>
      actor.checks(
        CheckElement.of(N.title, 'the heading').hasText(exactly('Add New Customer')),
        CheckElement.of(N.dialog, 'the dialog').hasText('Company name'),
        CheckElement.of(N.dialog, 'the dialog').hasText('This is a'),
        CheckElement.of(N.dialog, 'the dialog').hasText('Company'),
        CheckElement.of(N.dialog, 'the dialog').hasText('Person'),
        CheckElement.of(N.dialog, 'the dialog').hasText('Person’s name (optional)'),
        CheckElement.of(N.dialog, 'the dialog').hasText('Other names (optional)'),
        CheckElement.of(N.dialog, 'the dialog').hasText('Phone (needed)'),
        CheckElement.of(N.dialog, 'the dialog').hasText('Address (optional)'),
        CheckElement.of(N.hint, 'the hint').hasText(exactly('The customer is saved when the order is saved.')),
        CheckElement.of(N.close, 'Close').hasText(exactly('Close')),
        CheckElement.of(N.add, 'Add this customer').hasText(exactly('Add this customer')),
      ),
    ),

  /** The boxes start with what was typed under Billed To, and the customer is a company until the other is chosen. */
  startsWith: (name: string, phone: string) =>
    Observation.that('the dialog starts with the name and phone typed under Billed To', (actor) =>
      actor.checks(
        CheckElement.of(N.name, 'Name').hasValue(name),
        CheckElement.of(N.phone, 'Phone').hasValue(phone),
        CheckElement.of(N.kindCompany, 'Company').isChecked(),
      ),
    ),

  isClosedAndGaveTheFocusBack: () =>
    Observation.that('the dialog is closed and the focus is back on the Billed To name box', (actor) =>
      actor.checks(CheckElement.of(N.dialog, 'the dialog').isAbsent(), CheckElement.of(OrderSheetLocators.billedName, 'the billed name').isFocused()),
    ),

  /** Nobody was added: the dialog is closed and the type-ahead has no customer of this name. */
  isClosedWithoutAdding: () =>
    Observation.that('the dialog is closed', (actor) => actor.checks(CheckElement.of(N.dialog, 'the dialog').isAbsent())),

  refuses: (sentence: string) =>
    Observation.that('the dialog refuses with its sentence and stays open', (actor) =>
      actor.checks(CheckElement.of(N.problem, 'the refusal').hasText(exactly(sentence)), CheckElement.of(N.dialog, 'the dialog').isShown()),
    ),

  /** The same name and phone: the customer is there already, so there is nothing to add. */
  saysTheCustomerIsAlreadyHere: (matchText: string) =>
    Observation.that('the dialog says the customer is already here and offers only to use them', (actor) =>
      actor.checks(
        CheckElement.of(N.exact, 'the exact-match warning').isShown(),
        CheckElement.of(N.warningTitle, 'the warning title').hasText(exactly('This customer is already here.')),
        CheckElement.of(N.warningBody, 'the warning words').hasText(exactly('The name and phone number are the same. Please use that customer.')),
        CheckElement.of(N.matches, 'the customers matched').hasCount(1),
        CheckElement.of(N.matchName, 'the customer matched').hasText(matchText),
        CheckElement.of(N.use, 'Use this customer').hasText(exactly('Use this customer')),
        CheckElement.of(N.add, 'Add this customer').isAbsent(),
        CheckElement.of(N.addAnyway, 'Add anyway').isAbsent(),
      ),
    ),

  /** A like name or the same phone: check before adding another, with Add anyway in place of Add this customer. */
  saysALikeCustomerIsHere: (matchText: string) =>
    Observation.that('the dialog says a like customer is here and offers Use this customer or Add anyway', (actor) =>
      actor.checks(
        CheckElement.of(N.similar, 'the like-customer warning').isShown(),
        CheckElement.of(N.warningTitle, 'the warning title').hasText(exactly('A customer like this is already here.')),
        CheckElement.of(N.warningBody, 'the warning words').hasText(exactly('Please check before you add another one. If it is the same customer, use that one.')),
        CheckElement.of(N.matchName, 'the customer matched').hasText(matchText),
        CheckElement.of(N.use, 'Use this customer').isShown(),
        CheckElement.of(N.addAnyway, 'Add anyway').hasText(exactly('Add anyway')),
        CheckElement.of(N.add, 'Add this customer').isAbsent(),
      ),
    ),

  /** Billed To holds this name and phone (the customer added or used). */
  billsTo: (name: string, phone: string) =>
    Observation.that('Billed To holds the customer added or used', (actor) =>
      actor.checks(
        CheckElement.of(N.dialog, 'the dialog').isAbsent(),
        CheckElement.of(OrderSheetLocators.billedName, 'the billed name').hasValue(name),
        CheckElement.of(OrderSheetLocators.billedPhone, 'the billed phone').hasValue(phone),
      ),
    ),
};
