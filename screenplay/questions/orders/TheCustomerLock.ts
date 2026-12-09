/**
 * @fileoverview TheCustomerLock: Questions about the customer lock on ticks, the gathered group and the move bar
 * (contract 5.2b, 2026-12-10 (d)).
 * @module questions/orders/TheCustomerLock
 * @category Questions
 */
import { CheckBrowser } from '../../checks/CheckBrowser';
import { CheckElement } from '../../checks/CheckElement';
import { CheckLayout } from '../../checks/CheckLayout';
import { Observation } from '../common/Observation';
import type { Customer } from '../../support/data/customers';
import { differentCustomerNoteOf, gatheredCardsBilledTo, OrdersLocators, orderCardsBilledTo } from '../../ui/locators/orders';
import { theWords } from '../../ui/locators/shell';

export const TheCustomerLock = {
  /** Every card of the other customer is greyed, cannot be pressed, and says "Different customer". */
  greysOutTheOrdersOf: (customer: Customer) => {
    const cards = orderCardsBilledTo(customer.name);
    return Observation.that('every card of the other customer is greyed, cannot be pressed and says Different customer', (actor) =>
      actor.checks(
        CheckElement.of(cards, 'the cards of the other customer').everyHasAttribute('data-muted', 'true'),
        CheckElement.of(cards, 'the cards of the other customer').everyCarries('inert'),
        CheckElement.of(differentCustomerNoteOf(cards), 'the note on a greyed card').hasText('Different customer'),
      ),
    );
  },

  /** The ticked customer's own cards are not greyed. */
  leavesTheOrdersOfAlone: (customer: Customer) =>
    Observation.that('the cards of the ticked customer are not greyed', (actor) =>
      actor.checks(CheckElement.of(orderCardsBilledTo(customer.name), 'the cards of the ticked customer').noneHasAttribute('data-muted', 'true')),
    ),

  /** No group is gathered, no card is greyed and the move bar is gone: the lock has let go. */
  hasLetGo: () =>
    Observation.that('no group is gathered, no card is greyed and the move bar is gone', (actor) =>
      actor.checks(
        CheckElement.of(OrdersLocators.gathered, 'the gathered group').isAbsent(),
        CheckElement.of(OrdersLocators.moveBar, 'the move bar').isAbsent(),
        CheckElement.of(OrdersLocators.cards, 'the order cards').noMatchHasAttribute('data-muted', 'true'),
      ),
    ),
};

export const TheGatheredGroup = {
  isAtTheTopOfTheList: () =>
    Observation.that('the gathered group is at the top of the list', (actor) =>
      actor.checks(
        CheckElement.of(OrdersLocators.gathered, 'the gathered group').isShown(),
        CheckLayout.of(OrdersLocators.gathered, 'the gathered group').isAboveEveryMatchOf(OrdersLocators.cardsOutsideGathered, 'the other cards'),
      ),
    ),

  /** Its header says "Choosing orders for <name · phone>". */
  saysItIsChoosingOrdersFor: (customer: Customer) =>
    Observation.that('the header of the gathered group says it is choosing orders for the customer', (actor) =>
      actor.checks(CheckElement.of(OrdersLocators.gatheredHead, 'the gathered header').hasText(`Choosing orders for ${customer.name} · ${customer.phone}`)),
    ),

  holds: (count: number) => ({
    ordersOf: (customer: Customer) =>
      Observation.that(`the gathered group holds ${count} order(s) of the customer`, (actor) =>
        actor.checks(CheckElement.of(gatheredCardsBilledTo(customer.name), 'the gathered cards of the customer').hasCount(count)),
      ),
  }),
};

export const TheMoveBar = {
  counts: (count: number) =>
    Observation.that(`the move bar counts ${count} order(s)`, (actor) =>
      actor.checks(CheckElement.of(OrdersLocators.moveCount, 'the move bar count').hasText(String(count))),
    ),

  offersMoveToExistingDraft: () =>
    Observation.that('the move bar offers Move to Existing Draft… as enabled', (actor) =>
      actor.checks(CheckElement.of(OrdersLocators.moveExisting, 'Move to Existing Draft…').isEnabled()),
    ),

  offersNewSoloDrafts: () =>
    Observation.that('the move bar offers New Solo Draft(s)', (actor) =>
      actor.checks(CheckElement.of(OrdersLocators.moveSolo, 'New Solo Draft(s)').isShown()),
    ),

  /** The old hint "Select orders from one customer to group" is not on the screen. */
  hasNoOldHint: () =>
    Observation.that('the old hint "Select orders from one customer to group" is not on the screen', (actor) =>
      actor.checks(CheckElement.of(theWords('Select orders from one customer to group'), 'the old hint').isAbsent()),
    ),

  disablesMoveToExistingDraft: () =>
    Observation.that('Move to Existing Draft… is disabled', (actor) =>
      actor.checks(CheckElement.of(OrdersLocators.moveExisting, 'Move to Existing Draft…').isDisabled()),
    ),

  saysTheCustomerHasNoOtherOpenDraft: () =>
    Observation.that('the move bar says this customer has no other open draft invoice', (actor) =>
      actor.checks(
        CheckElement.of(OrdersLocators.moveHint, 'the move hint').isShown(),
        CheckElement.of(OrdersLocators.moveHint, 'the move hint').hasText('This customer has no other open draft invoice.'),
      ),
    ),

  hasEveryButtonAtLeast48High: () =>
    Observation.that('every button in the move bar is at least 48 px high', (actor) =>
      actor.checks(CheckLayout.of(OrdersLocators.moveBarButtons, 'a move bar button').everyIsAtLeastHigh(48)),
    ),
};

export const TheCards = {
  /** At least one card has glided since the actor noted the count. */
  hadCardsGlideSinceNoted: () =>
    Observation.that('at least one card has glided since', (actor) => actor.checks(CheckBrowser.glidedSinceNoted())),

  hadNoCardGlideSinceNoted: () => Observation.that('no card has glided since', (actor) => actor.checks(CheckBrowser.notGlidedSinceNoted())),
};

