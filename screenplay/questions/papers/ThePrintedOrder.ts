/**
 * @fileoverview ThePrintedOrder: Questions about the printed delivery order (`print-do`): the customer's name on it, as it
 * was when that version of the order was saved (contract 5.2e, 2026-12-11 (h)).
 * @module questions/papers/ThePrintedOrder
 * @category Questions
 */
import { CheckElement } from '../../checks/CheckElement';
import { Observation } from '../common/Observation';
import { TRACE_WORDS } from '../../support/paper-words';
import { anywhere } from '../../support/words';
import { PaperModifierLocators } from '../../ui/locators/invoice-paper-modifiers';
import { PrintedOrderLocators as P } from '../../ui/locators/papers';

export const ThePrintedOrder = {
  /** Delivery To and Ordered By both read this name. */
  namesTheCustomer: (name: string) =>
    Observation.that(`the printed order names the customer ${name}`, (actor) =>
      actor.checks(CheckElement.of(P.deliveryTo, 'Delivery To').hasText(name), CheckElement.of(P.orderedBy, 'Ordered By').hasText(name)),
    ),

  /** Neither Delivery To nor Ordered By reads this name. */
  doesNotNameTheCustomer: (name: string) =>
    Observation.that(`the printed order does not name the customer ${name}`, (actor) =>
      actor.checks(
        CheckElement.of(P.deliveryTo, 'Delivery To').doesNotShow(anywhere(name)),
        CheckElement.of(P.orderedBy, 'Ordered By').doesNotShow(anywhere(name)),
      ),
    ),

  /** Ordered By reads this name (it is the billed customer). */
  isOrderedBy: (name: string) =>
    Observation.that(`the printed order is ordered by ${name}`, (actor) => actor.checks(CheckElement.of(P.orderedBy, 'Ordered By').hasText(name))),

  /**
   * The printed order shows no trace of the discounts and surcharges of its invoice: no row, no word "discount" or "surcharge", and
   * none of the names given (contract 5.2l, 2026-12-25 (a)).
   */
  showsNoTraceOfTheLines: (names: string[]) =>
    Observation.that('the printed order shows no trace of discounts or surcharges', (actor) =>
      actor.checks(
        CheckElement.of(PaperModifierLocators.row, 'a row of a discount or surcharge').isAbsent(),
        CheckElement.of(P.paper, 'the printed order').doesNotShow(TRACE_WORDS),
        ...names.map((name) => CheckElement.of(P.paper, 'the printed order').doesNotShow(anywhere(name))),
      ),
    ),
};
