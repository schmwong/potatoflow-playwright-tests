/**
 * @fileoverview TheOrderList: Questions about the delivery order list as a whole: its order, its timeline style,
 * what a viewer and a manager are offered.
 * @module questions/orders/TheOrderList
 * @category Questions
 */
import { CheckAgainstNote } from '../../checks/CheckAgainstNote';
import { CheckElement } from '../../checks/CheckElement';
import { AttributeOf } from '../common/AttributeOf';
import { Observation } from '../common/Observation';
import { MEMORY } from '../../support/memory';
import { OrdersLocators } from '../../ui/locators/orders';

export const TheOrderList = {
  isOnTheRulerTimeline: () =>
    Observation.that('the delivery order list is on the Ruler timeline', (actor) =>
      actor.checks(CheckElement.of(OrdersLocators.list, 'the order list').hasAttribute('data-timeline', 'ruler')),
    ),

  isOldestFirst: () =>
    Observation.that('the delivery orders are oldest first', (actor) =>
      actor.checks(CheckElement.of(OrdersLocators.sort, 'the order control').hasAttribute('data-sort', 'oldest')),
    ),

  /** The cards are in the order the actor noted (no card moved). */
  hasTheCardsInTheNotedOrder: () =>
    Observation.that('the cards are in the order noted', (actor) =>
      actor.checks(CheckAgainstNote.isUnchanged('the order of the cards', MEMORY.cardOrder, AttributeOf.every(OrdersLocators.cards, 'data-card-key'))),
    ),

  /** A viewer is told they can only look. */
  tellsThePersonTheyCanOnlyLook: () =>
    Observation.that('the person is told they can only look at orders', (actor) =>
      actor.checks(CheckElement.of(OrdersLocators.viewOnly, 'the view-only note').isShown()),
    ),

  offersNoWayToMakeAnOrder: () =>
    Observation.that('there is no way to make a new order on the screen', (actor) =>
      actor.checks(CheckElement.of(OrdersLocators.newOrder, 'the New order button').isAbsent()),
    ),

  offersAWayToMakeAnOrder: () =>
    Observation.that('there is a way to make a new order on the screen', (actor) =>
      actor.checks(CheckElement.of(OrdersLocators.newOrder, 'the New order button').isShown()),
    ),
};
