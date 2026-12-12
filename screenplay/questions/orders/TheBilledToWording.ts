/**
 * @fileoverview TheBilledToWording: Questions about the three words that stand for three different people: Billed To (who pays),
 * Delivery To (who gets the goods) and Ordered By (what prints on the DO), on the order sheet, the order form of a phone and the
 * order card of a phone (contract 2026-12-13 (a)).
 * @module questions/orders/TheBilledToWording
 * @category Questions
 */
import { CheckElement } from '../../checks/CheckElement';
import { Observation } from '../common/Observation';
import { exactly } from '../../support/words';
import { OrderSheetLocators as Sheet } from '../../ui/locators/order-sheet';
import { phoneOrderCardOf } from '../../ui/locators/papers';

export const THE_BILLED_HINT = 'Who pays. The invoice is for this customer. Not printed on the DO.';
export const THE_DELIVERY_TO_HINT = 'Who gets the goods. Printed on the DO.';

export const TheBilledToWording = {
  /** A new order explains, under each heading, who pays and who gets the goods. */
  theNewOrderExplainsWhoPaysAndWhoGetsTheGoods: () =>
    Observation.that('the new order says who pays under Billed To and who gets the goods under Delivery To', (actor) =>
      actor.checks(
        CheckElement.of(Sheet.billedHint, 'the line under Billed To').hasText(exactly(THE_BILLED_HINT)),
        CheckElement.of(Sheet.deliveryToHint, 'the line under Delivery To').hasText(exactly(THE_DELIVERY_TO_HINT)),
      ),
    ),

  /** A phone's order card puts Delivery To and Billed To on their own lines, each with the customer, and never says "Ordered by". */
  thePhoneCardOfTheCustomerSaysBilledToAndDeliveryTo: (customerName: string) =>
    Observation.that('the card on a phone says Delivery To and Billed To for the customer, and never Ordered by', (actor) => {
      const card = phoneOrderCardOf(customerName);
      return actor.checks(
        CheckElement.of(card, 'the order card on a phone').hasText(new RegExp(`Delivery To ${escape(customerName)}`)),
        CheckElement.of(card, 'the order card on a phone').hasText(new RegExp(`Billed To ${escape(customerName)}`)),
        CheckElement.of(card, 'the order card on a phone').doesNotShow(/Ordered by/i),
      );
    }),
};

const escape = (words: string): string => words.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
