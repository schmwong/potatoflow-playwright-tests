/**
 * @fileoverview TheOrderSheetCustomer: Questions about Billed To on an order sheet and Edit Customer Details under it
 * (contract 5.2e, 2026-12-11 (e)).
 * @module questions/customers/TheOrderSheetCustomer
 * @category Questions
 */
import { CheckElement } from '../../checks/CheckElement';
import { Observation } from '../common/Observation';
import { exactly } from '../../support/words';
import { CustomerDialogLocators } from '../../ui/locators/customers';
import { OrderSheetLocators } from '../../ui/locators/order-sheet';

export const TheOrderSheetCustomer = {
  offersEditCustomerDetails: () =>
    Observation.that('Edit Customer Details is offered under Billed To', (actor) =>
      actor.checks(CheckElement.of(CustomerDialogLocators.open, 'Edit Customer Details').hasText(exactly('Edit Customer Details'))),
    ),

  doesNotOfferEditCustomerDetails: () =>
    Observation.that('Edit Customer Details is not offered', (actor) => actor.checks(CheckElement.of(CustomerDialogLocators.open, 'Edit Customer Details').isAbsent())),

  /** The dialog is open and headed "Edit <name>". */
  isOpenFor: (name: string) =>
    Observation.that('the customer dialog is open and headed with the name of the customer', (actor) =>
      actor.checks(
        CheckElement.of(CustomerDialogLocators.dialog, 'the customer dialog').isShown(),
        CheckElement.of(CustomerDialogLocators.title, 'the dialog heading').hasText(exactly(`Edit ${name}`)),
      ),
    ),

  /** The dialog is closed and the focus is back on Edit Customer Details. */
  closedAndGaveTheFocusBack: () =>
    Observation.that('the dialog is closed and the focus is back on Edit Customer Details', (actor) =>
      actor.checks(
        CheckElement.of(CustomerDialogLocators.dialog, 'the customer dialog').isAbsent(),
        CheckElement.of(CustomerDialogLocators.open, 'Edit Customer Details').isFocused(),
      ),
    ),

  /** Billed To holds this name and phone. */
  billsTo: (name: string, phone: string) =>
    Observation.that('Billed To holds the name and phone expected', (actor) =>
      actor.checks(
        CheckElement.of(OrderSheetLocators.billedName, 'the billed name').hasValue(name),
        CheckElement.of(OrderSheetLocators.billedPhone, 'the billed phone').hasValue(phone),
      ),
    ),

  /** The delivery address and the first item are as they were typed. */
  keepsWhatWasTyped: (address: string, item: string) =>
    Observation.that('the delivery address and the first item are as they were typed', (actor) =>
      actor.checks(
        CheckElement.of(OrderSheetLocators.deliveryAddress, 'the delivery address').hasValue(address),
        CheckElement.of(OrderSheetLocators.lineDescription(0), 'the first item').hasValue(item),
      ),
    ),
};
