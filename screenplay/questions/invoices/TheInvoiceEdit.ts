/**
 * @fileoverview TheInvoiceEdit: what changing an issued invoice on a desktop shows (`screen-invoice-edit`), and the
 * invoice it leaves behind (contract 5.5.1, 5.5.7 and changelog 2026-12-11 (d)).
 * @module questions/invoices/TheInvoiceEdit
 * @category Questions
 *
 * Since 2026-12-11 (d) the items are edited on the paper: each order is an `invoice-edit-order` (inside `invoice-paper`
 * when there is a letterhead), the orders that can be put on are in `invoice-edit-others` under it, and
 * `invoice-edit-panel` keeps the buttons, a short list of the orders and the total, with no text boxes. A contract run
 * has no letterhead, so there is no `invoice-paper` and no `invoice-paper-total` to read (see the locators). Amounts are
 * matched as whole sums, so `$25.00` never passes for `$125.00`.
 */
import { CheckElement } from '../../checks/CheckElement';
import { Observation } from '../common/Observation';
import { MEMORY } from '../../support/memory';
import { InvoiceEditLocators, IssuedInvoiceLocators } from '../../ui/locators/invoices';
import { InvoiceLocators } from '../../ui/locators/invoices';

/** A sum of money as shown, with nothing but a non-digit (or the start) before it and a non-digit (or the end) after it. */
const theSum = (money: string): RegExp => new RegExp(`(^|[^\\d.,])${money.replace(/[$.]/g, '\\$&')}(?![\\d])`);

/** The whole text of an element, ignoring the spaces around it. */
const exactly = (words: string): RegExp => new RegExp(`^\\s*${words.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`);

const E = InvoiceEditLocators;

export const TheInvoiceEdit = {
  /** The first order's item is boxes in its order block, with its amount, remove, add, order total and Take this order off. */
  editsTheLinesOnThePaper: () =>
    Observation.that('the items are edited in the order block, with its boxes and buttons', (actor) =>
      actor.checks(
        CheckElement.of(E.order(0), 'the first order block on the paper').isShown(),
        CheckElement.of(E.line(0, 0), 'its first item row').isShown(),
        CheckElement.of(E.description(0, 0), 'the description box').isEnabled(),
        CheckElement.of(E.quantity(0, 0), 'the quantity box').isEnabled(),
        CheckElement.of(E.price(0, 0), 'the unit price box').isEnabled(),
        CheckElement.of(E.amount(0, 0), "the item's amount").isShown(),
        CheckElement.of(E.removeLine(0, 0), 'Remove this item').isShown(),
        CheckElement.of(E.addLine(0), 'Add another item').hasText('Add another item'),
        CheckElement.of(E.orderTotal(0), "the order's total").isShown(),
        CheckElement.of(E.untick(0), 'Take this order off').hasText('Take this order off'),
      ),
    ),

  /** The panel keeps Issue invoice, Cancel Edit, the summary of one order and the total, and no box to type in. */
  keepsOnlyTheButtonsAndTotalsInThePanel: () =>
    Observation.that('the panel has the buttons, one order in its summary and the total, and no text boxes', (actor) =>
      actor.checks(
        CheckElement.of(E.issue, 'Issue invoice in the panel').hasText('Issue invoice'),
        CheckElement.of(E.cancel, 'Cancel Edit in the panel').hasText('Cancel Edit'),
        CheckElement.of(E.summary, 'the summary of the orders').isShown(),
        CheckElement.of(E.summaryOrders, 'the orders in the summary').hasCount(1),
        CheckElement.of(E.total, 'the total in the panel').isShown(),
        CheckElement.of(E.panelTextBoxes, 'a box to type in, in the panel').hasCount(0),
        CheckElement.of(E.panelLineControls, 'an item or order control in the panel').hasCount(0),
      ),
    ),

  /** Under the paper: the orders that can be put on, or the sentence that there are none. */
  listsTheOrdersThatCanBePutOnUnderThePaper: () =>
    Observation.that('the orders that can be put on are listed under the paper', (actor) =>
      actor.checks(
        CheckElement.of(E.others, 'the orders that can be put on').isShown(),
        CheckElement.of(E.otherOrNone, 'an order to put on, or the sentence that there is none').isShown(),
      ),
    ),

  /** The item's amount, the order total, the summary and the panel total all read `money`. */
  showsTheSumEverywhere: (money: string) =>
    Observation.that(`the item, the order, the summary and the total read ${money}`, (actor) =>
      actor.checks(
        CheckElement.of(E.amount(0, 0), "the item's amount").hasText(theSum(money)),
        CheckElement.of(E.orderTotal(0), "the order's total").hasText(theSum(money)),
        CheckElement.of(E.summaryOrders, 'the order in the summary').hasText(theSum(money)),
        CheckElement.of(E.total, 'the total in the panel').hasText(theSum(money)),
      ),
    ),

  /** Back on the invoice in view mode: the same number, the same total as noted, still issued and unpaid. */
  leftTheInvoiceAsItWas: () =>
    Observation.that('the invoice keeps its number and its total, and is still unpaid', (actor) => {
      const number = actor.mustRecall<string>(MEMORY.invoiceNumber);
      const total = actor.mustRecall<string>(MEMORY.invoiceTotal);
      return actor.checks(
        CheckElement.of(IssuedInvoiceLocators.number, 'the invoice number').hasText(exactly(number)),
        CheckElement.of(IssuedInvoiceLocators.total, 'the invoice total').hasText(theSum(total)),
        CheckElement.of(InvoiceLocators.bucket, 'the invoice bucket').hasAttribute('data-bucket', 'unpaid'),
        CheckElement.of(IssuedInvoiceLocators.edit, 'Edit invoice').isShown(),
      );
    }),
};
