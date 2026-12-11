/**
 * @fileoverview TheMoveDialog: Questions about "Move this DO?" and what the order sheet shows after the answer (contract
 * 5.2f, 2026-12-11 (f)).
 * @module questions/customers/TheMoveDialog
 * @category Questions
 */
import { CheckElement } from '../../checks/CheckElement';
import { Observation } from '../common/Observation';
import { exactly } from '../../support/words';
import { MoveDoLocators } from '../../ui/locators/customers';
import { OrderSheetLocators } from '../../ui/locators/order-sheet';

export const TheMoveDialog = {
  asksToMoveTheDoTo: (customerName: string) =>
    Observation.that('the sheet asks Move this DO? with the new customer and the two answers', (actor) =>
      actor.checks(
        CheckElement.of(MoveDoLocators.dialog, 'the move dialog').isShown(),
        CheckElement.of(MoveDoLocators.dialog, 'the move dialog').hasText('Move this DO?'),
        CheckElement.of(MoveDoLocators.dialog, 'the move dialog').hasText(`This DO will move to a new draft for ${customerName}.`),
        CheckElement.of(MoveDoLocators.confirm, 'Move it').hasText(exactly('Move it')),
        CheckElement.of(MoveDoLocators.keep, 'Cancel').hasText(exactly('Cancel')),
      ),
    ),

  doesNotAsk: () => Observation.that('the sheet does not ask to move the DO', (actor) => actor.checks(CheckElement.of(MoveDoLocators.dialog, 'the move dialog').isAbsent())),

  /** Cancel: the dialog is closed and the sheet is still being edited, with the new customer under Billed To. */
  leftTheSheetBeingEditedFor: (customerName: string) =>
    Observation.that('the dialog is closed and the order is still being edited for the new customer', (actor) =>
      actor.checks(
        CheckElement.of(MoveDoLocators.dialog, 'the move dialog').isAbsent(),
        CheckElement.of(OrderSheetLocators.done, 'Done').isShown(),
        CheckElement.of(OrderSheetLocators.billedName, 'the billed name').hasValue(customerName),
      ),
    ),

  /** Move it: the dialog is closed, the order is saved and shows the new customer. */
  movedTheOrderTo: (customerName: string) =>
    Observation.that('the order is saved for the new customer', (actor) =>
      actor.checks(
        CheckElement.of(MoveDoLocators.dialog, 'the move dialog').isAbsent(),
        CheckElement.of(OrderSheetLocators.edit, 'Edit').isShown(),
        CheckElement.of(OrderSheetLocators.sheetBilled, 'the billed customer on the sheet').hasText(customerName),
      ),
    ),
};
