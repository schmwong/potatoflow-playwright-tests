/**
 * @fileoverview TheDraftInvoice: Questions about an open plain draft invoice and its Change customer dialog: who it is billed to,
 * the orders and total on it, and what the dialog says before and after (contract 5.5.5, 2026-12-13 (a)).
 * @module questions/invoices/TheDraftInvoice
 * @category Questions
 */
import { CheckElement } from '../../checks/CheckElement';
import { CheckText } from '../../checks/CheckText';
import { Observation } from '../common/Observation';
import { MEMORY } from '../../support/memory';
import { exactly } from '../../support/words';
import { DraftInvoiceLocators as Draft, InvoiceRebillLocators as R } from '../../ui/locators/invoices';

export const TheDraftInvoice = {
  /** The screen offers Change customer. */
  offersChangeCustomer: () =>
    Observation.that('the draft invoice offers Change customer', (actor) =>
      actor.checks(CheckElement.of(R.open, 'Change customer').isShown(), CheckElement.of(R.open, 'Change customer').isEnabled()),
    ),

  /** The screen has no Change customer (a viewer; an issued invoice). */
  offersNoChangeCustomer: () =>
    Observation.that('the invoice offers no Change customer', (actor) => actor.checks(CheckElement.of(R.open, 'Change customer').isAbsent())),

  /** The dialog is open and says whom the draft is billed to now, with the picker and no confirm yet. */
  dialogAsksWhoToBill: (name: string) =>
    Observation.that('the dialog says who the draft is billed to now and asks to pick a customer', (actor) =>
      actor.checks(
        CheckElement.of(R.title, 'the dialog heading').hasText(exactly('Change customer')),
        CheckElement.of(R.lead, 'the first sentence of the dialog').hasText(`This draft is billed to ${name}.`),
        CheckElement.of(R.name, 'the picker').isShown(),
        CheckElement.of(R.pick, 'the sentence that asks for a customer').isShown(),
        CheckElement.of(R.ask, 'the sentence about what will happen').isAbsent(),
        CheckElement.of(R.confirm, 'the Change customer button').isDisabled(),
      ),
    ),

  /** A customer is chosen: the dialog says the order will be billed to them too, and that numbers stay the same. */
  dialogSaysTheOrderWillBeBilledTo: (name: string) =>
    Observation.that('the dialog says the order will be billed to the chosen customer and the numbers stay', (actor) =>
      actor.checks(
        CheckElement.of(R.ask, 'the sentence about what will happen').hasText(exactly(`The order on this draft will be billed to ${name} too.`)),
        CheckElement.of(R.numbers, 'the sentence about the numbers').hasText(exactly('Order and invoice numbers stay the same. Who gets the goods does not change.')),
        CheckElement.of(R.confirm, 'the Change customer button').isEnabled(),
      ),
    ),

  /** The screen shows the draft for this customer, and says so once. */
  isNowBilledTo: (name: string) =>
    Observation.that('the screen shows the draft for the chosen customer, and says so', (actor) =>
      actor.checks(
        CheckElement.of(Draft.billedTo, 'who the invoice is billed to').hasText(name),
        CheckElement.of(Draft.flash, 'the sentence that the draft was changed').hasText(`This draft is now billed to ${name}.`),
        CheckElement.of(R.dialog, 'the Change customer dialog').isAbsent(),
      ),
    ),

  /** Nothing was changed: still this customer, no sentence of a change, no dialog. */
  isStillBilledTo: (name: string) =>
    Observation.that('the draft is still billed to the customer it was, with no dialog and no change said', (actor) =>
      actor.checks(
        CheckElement.of(Draft.billedTo, 'who the invoice is billed to').hasText(name),
        CheckElement.of(Draft.flash, 'the sentence that the draft was changed').isAbsent(),
        CheckElement.of(R.dialog, 'the Change customer dialog').isAbsent(),
      ),
    ),

  /** The one order on the draft is the one just made (its DO number kept), and the total is this sum. */
  holdsTheOrderJustMadeFor: (total: string) =>
    Observation.that('the draft holds the order just made, with its number kept, and this total', (actor) =>
      actor.checks(
        CheckElement.of(Draft.orderLinks, 'the orders on the draft').hasCount(1),
        CheckText.of(Draft.orderLinks, 'the number of the order').containsTheNoted(MEMORY.lastOrderNumber),
        CheckElement.of(Draft.total, 'the total of the draft').hasText(total),
      ),
    ),
};
