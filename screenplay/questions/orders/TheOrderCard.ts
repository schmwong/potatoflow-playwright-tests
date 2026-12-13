/**
 * @fileoverview TheOrderCard: Questions about one delivery order card of a customer: its hierarchy, its
 * 48 px touch targets, and where its order sits (contract 5.2b, 2026-12-10 (d)).
 * @module questions/orders/TheOrderCard
 * @category Questions
 */
import { CheckElement } from '../../checks/CheckElement';
import { CheckLayout } from '../../checks/CheckLayout';
import { CheckText } from '../../checks/CheckText';
import { Observation } from '../common/Observation';
import type { Customer } from '../../support/data/customers';
import { MEMORY } from '../../support/memory';
import { billedHeadlineOf, cardButtonsOf, deliveryLineOf, invoiceLinkOf, nthOf, orderCardsBilledTo, statusOf, tickLabelOf } from '../../ui/locators/orders';

const firstCardOf = (customer: Customer) => nthOf(orderCardsBilledTo(customer.name), 0);

export const TheOrderCard = {
  /** The first order card of the customer. */
  of: (customer: Customer) => {
    const card = firstCardOf(customer);
    return {
      hasAHeadlineAtLeast18PxAndBold: () =>
        Observation.that('the headline of the card is at least 18 px and bold', (actor) =>
          actor.checks(
            CheckElement.of(billedHeadlineOf(card), 'the headline of the card').isShown(),
            CheckLayout.of(billedHeadlineOf(card), 'the headline of the card').hasStyleOfAtLeast('font-size', 18),
            CheckLayout.of(billedHeadlineOf(card), 'the headline of the card').hasStyleOfAtLeast('font-weight', 600),
          ),
        ),

      showsItsStatusOnce: () =>
        Observation.that('the card shows its status once', (actor) =>
          actor.checks(CheckText.of(card, 'the card').showsOnce(statusOf(card))),
        ),

      /** `DO-000123 · Dec 13, 2026 · 2 items`: one line of figures, the date written out. */
      hasALineWithItsNumberDateAndItemCount: () =>
        Observation.that('the card has a line with its DO number, a date and its item count', (actor) =>
          actor.checks(CheckText.of(card, 'the card').matches(/DO-\d{6} · [A-Z][a-z]{2} \d{1,2}, \d{4} · \d+ items?/)),
        ),

      hasATickBoxAtLeast48By48: () =>
        Observation.that('the tick box of the card is at least 48 px by 48 px', (actor) =>
          actor.checks(CheckLayout.of(tickLabelOf(card), 'the tick box square').isAtLeast({ width: 48, height: 48 })),
        ),

      hasButtonsAtLeast48High: () =>
        Observation.that('every button on the card is at least 48 px high', (actor) =>
          actor.checks(CheckLayout.of(cardButtonsOf(card), 'a button on the card').everyIsAtLeastHigh(48)),
        ),

      hasButtonsAtLeast8PxApart: () =>
        Observation.that('the buttons on the card are at least 8 px apart', (actor) =>
          actor.checks(CheckLayout.of(cardButtonsOf(card), 'the buttons on the card').areApartBy(8)),
        ),

      /** A wide card says who is billed (under "Billed To") and who gets the goods ("Delivery To ..."), and never "Ordered by" (2026-12-13 (a)). */
      namesWhoIsBilledAndWhoGetsTheGoods: (customerName: string) =>
        Observation.that('the card says Billed To for the customer and Delivery To for who gets the goods', (actor) =>
          actor.checks(
            CheckText.of(card, 'the card').matches(/Billed To/),
            CheckElement.of(billedHeadlineOf(card), 'the billed customer').hasText(customerName),
            CheckElement.of(deliveryLineOf(card), 'the delivery line').hasText(/^\s*Delivery To /),
            CheckElement.of(card, 'the card').doesNotShow(/Ordered by/i),
          ),
        ),

      /** The order is on a draft invoice, and its invoice link says so. */
      isOnADraftInvoice: () =>
        Observation.that('the order is on a draft invoice', (actor) =>
          actor.checks(
            CheckElement.of(card, 'the order card').hasAttribute('data-stage', 'draft-invoice'),
            CheckElement.of(invoiceLinkOf(card), 'the link to its invoice').hasText(/draft invoice/i),
          ),
        ),

      /** The card carries the number the order was made with, and one status badge. */
      stillHasTheNumberItWasMadeWith: () =>
        Observation.that('the order still has the number it was made with', (actor) =>
          actor.checks(
            CheckElement.of(card, 'the order card').isShown(),
            CheckText.of(card, 'the order card').containsTheNoted(MEMORY.lastOrderNumber),
            CheckElement.of(statusOf(card), 'the status badge').hasCount(1),
          ),
        ),
    };
  },

  /** The customer has no order card at all. */
  noneOf: (customer: Customer) =>
    Observation.that('the customer has no order card', (actor) =>
      actor.checks(CheckElement.of(orderCardsBilledTo(customer.name), 'the order cards of the customer').hasCount(0)),
    ),

  /** The cards of every customer have buttons that big (every card on the list). */
  everyCardOf: (customer: Customer) => ({
    hasButtonsAtLeast48High: () =>
      Observation.that('every button on the cards of the customer is at least 48 px high', (actor) =>
        actor.checks(CheckLayout.of(cardButtonsOf(orderCardsBilledTo(customer.name)), 'a button on a card').everyIsAtLeastHigh(48)),
      ),
  }),
};
