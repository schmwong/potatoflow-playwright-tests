/**
 * @fileoverview TheInvoiceModifiers: Questions about what an invoice screen does with the discounts and surcharges: the totals that
 * include them, the Issue button that waits for a problem, the lines read-only, and who gets no box (contract 5.2k, 2026-12-14 (a)).
 * @module questions/invoice-modifiers/TheInvoiceModifiers
 * @category Questions
 */
import { CheckElement } from '../../checks/CheckElement';
import { CheckText } from '../../checks/CheckText';
import { MEMORY } from '../../support/memory';
import { MODIFIER_WORDS } from '../../support/modifier-words';
import { exactly } from '../../support/words';
import { DraftInvoiceLocators, IssuedInvoiceLocators, InvoiceEditLocators, InvoiceLocators } from '../../ui/locators/invoices';
import { InvoiceModifierLocators as M } from '../../ui/locators/invoice-modifiers';
import { HomeLocators } from '../../ui/locators/shell';
import { Observation } from '../common/Observation';

export const TheInvoiceModifiers = {
  /** The draft's total, which includes the lines. */
  draftTotalIs: (total: string) =>
    Observation.that(`the total of the draft reads ${total}`, (actor) => actor.checks(CheckElement.of(DraftInvoiceLocators.total, 'the total of the draft').hasText(total))),

  /** The status line under the boxes says that what was typed is kept. */
  saysWhatWasTypedIsKept: () =>
    Observation.that('the draft says that everything typed is kept', (actor) => actor.checks(CheckElement.of(M.saved, 'the kept line').hasText(exactly(MODIFIER_WORDS.kept)))),

  /** Issue is disabled and the line beside it names the order and says what is wrong. */
  issueWaitsFor: (sentence: string) =>
    Observation.that('Issue invoice is disabled and the sentence beside it names the order and the problem', (actor) =>
      actor.checks(
        CheckElement.of(InvoiceLocators.issue, 'Issue invoice').isDisabled(),
        CheckText.of(M.issueBlocked, 'the sentence beside Issue').containsTheNoted(MEMORY.lastOrderNumber),
        CheckElement.of(M.issueBlocked, 'the sentence beside Issue').hasText(sentence),
      ),
    ),

  /** Issue is enabled and no sentence stands beside it. */
  issueIsFree: () =>
    Observation.that('Issue invoice is enabled and nothing stands beside it', (actor) =>
      actor.checks(CheckElement.of(InvoiceLocators.issue, 'Issue invoice').isEnabled(), CheckElement.of(M.issueBlocked, 'the sentence beside Issue').isAbsent()),
    ),

  /** The inspector (a desktop) or the card lists these lines read-only, in this order, and nothing else. */
  listsTheLines: (lines: string[]) =>
    Observation.that(`the screen lists ${lines.length} line(s) read-only: ${lines.join('; ')}`, (actor) =>
      actor.checks(CheckElement.of(M.readOnlyLines, 'the read-only lines').hasCount(lines.length), CheckText.of(M.readOnlyLines, 'the read-only lines').inThisOrder(lines)),
    ),

  /** No read-only line is listed. */
  listsNoLines: () => Observation.that('no read-only line is listed', (actor) => actor.checks(CheckElement.of(M.readOnlyLines, 'the read-only lines').isAbsent())),

  /** No box, no Add button and no box to type in: what a viewer and an invoice that is not a draft show. */
  hasNoBoxToType: () =>
    Observation.that('there is no box of discounts and surcharges, no Add button and nothing to type in', (actor) =>
      actor.checks(
        CheckElement.of(M.block, 'the block under the paper').isAbsent(),
        CheckElement.of(M.anyAddButton, 'an Add button').isAbsent(),
        CheckElement.of(M.anyEditControl, 'a box or button that changes a line').isAbsent(),
      ),
    ),

  /** A phone: the box is in the order card, and no one block stands under a paper. */
  boxIsInTheOrderCard: () =>
    Observation.that('each order card holds its own box and there is no single block under a paper', (actor) =>
      actor.checks(CheckElement.of(M.sectionInOrderCard, 'the box inside the order card').isShown(), CheckElement.of(M.block, 'the block under the paper').isAbsent()),
    ),

  /** A desktop draft: one block under the paper, with a heading for the order. */
  boxIsInOneBlockUnderThePaper: (orderHeading: RegExp) =>
    Observation.that('one block under the paper holds the order box, headed with its number and date', (actor) =>
      actor.checks(CheckElement.of(M.block, 'the block under the paper').isShown(), CheckElement.of(M.orderHeading, 'the order heading').hasText(orderHeading)),
    ),

  /** Edit invoice: Issue was refused, the sentence names the order, and the screen is still the edit. */
  editWasRefused: (sentence: string) =>
    Observation.that('Issue was refused: the sentence names the order and the problem, and the edit stays open', (actor) =>
      actor.checks(
        CheckText.of(M.editProblem, 'the refusal').containsTheNoted(MEMORY.lastOrderNumber),
        CheckElement.of(M.editProblem, 'the refusal').hasText(sentence),
        CheckElement.of(InvoiceEditLocators.screen, 'the edit screen').isShown(),
      ),
    ),

  /** Edit invoice: the order total of the order and the total in the panel read this. */
  editTotalsRead: (total: string) =>
    Observation.that(`the order total and the total of the edit read ${total}`, (actor) =>
      actor.checks(
        CheckElement.of(InvoiceEditLocators.orderTotal(0), "the order's total").hasText(total),
        CheckElement.of(InvoiceEditLocators.total, 'the total in the panel').hasText(total),
      ),
    ),

  /** The issued invoice is on the screen, and its total reads this (it includes the lines). */
  issuedTotalIs: (total: string) =>
    Observation.that(`the invoice total reads ${total}`, (actor) => actor.checks(CheckElement.of(IssuedInvoiceLocators.total, 'the total of the invoice').hasText(total))),

  /** A viewer's invoice: the sentence that it can be looked at but not changed. */
  isForLookingAtOnly: () =>
    Observation.that('the invoice says it can be looked at but not changed', (actor) => actor.checks(CheckElement.of(M.viewOnly, 'the view-only sentence').isShown())),

  /** The first screen offers no Invoices (an account admin has no invoices). */
  homeOffersNoInvoices: () =>
    Observation.that('the first screen has no Invoices button', (actor) => actor.checks(CheckElement.of(HomeLocators.invoices, 'Invoices').isAbsent())),
};
