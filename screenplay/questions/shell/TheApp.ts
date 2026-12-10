/**
 * @fileoverview TheApp: Questions about the app as a whole: the set-up screen, the first screens, errors logged,
 * what must no longer be on the screen. Contract section 5 (the app is one page at "/").
 * @module questions/shell/TheApp
 * @category Questions
 */
import { CheckBrowser } from '../../checks/CheckBrowser';
import { CheckElement } from '../../checks/CheckElement';
import { CheckLayout } from '../../checks/CheckLayout';
import { Observation } from '../common/Observation';
import { SetupLocators } from '../../ui/locators/enrolment';
import { HomeLocators, ScreenLocators, StackLocators, removedTarget, wholePage } from '../../ui/locators/shell';
import { OrdersLocators } from '../../ui/locators/orders';
import { TimelineLocators } from '../../ui/locators/timeline';
import { REMOVED_IN_2026_12_10 } from '../../ui/removed-ids';

export const TheApp = {
  /** The set-up screen, which a browser with nothing stored opens at "/". */
  showsTheSetUpScreen: () =>
    Observation.that('the set-up screen is shown', (actor) => actor.checks(CheckElement.of(ScreenLocators.setup, 'the set-up screen').isShown())),

  /** The set-up words the contract fixes. */
  invitesToSetUpHere: () =>
    Observation.that('the set-up screen invites the person to set up here', (actor) =>
      actor.checks(CheckElement.of(ScreenLocators.setup, 'the set-up screen').hasText('Set up PotatoFlow here')),
    ),

  /** A problem sentence with some words in it (the words themselves are not the contract) and an enabled Try again. */
  givesAProblemAndATryAgain: () =>
    Observation.that('the set-up screen gives a problem sentence and a Try again that can be pressed', (actor) =>
      actor.checks(
        CheckElement.of(SetupLocators.problem, 'the problem sentence').isShown(),
        CheckElement.of(SetupLocators.problem, 'the problem sentence').hasText(/\S/),
        CheckElement.of(SetupLocators.tryAgain, 'Try again').hasText('Try again'),
        CheckElement.of(SetupLocators.tryAgain, 'Try again').isEnabled(),
      ),
    ),

  /** The browser's address path is "/": moving between screens keeps it. */
  staysAtTheRoot: () => Observation.that('the address is still "/"', (actor) => actor.checks(CheckBrowser.isAtPath('/'))),

  /** No error code, table name or stack trace in the words on the screen. */
  speaksPlainly: () =>
    Observation.that('the screen speaks plainly, with no error code, table name or stack trace', (actor) =>
      actor.checks(
        CheckElement.of(wholePage, 'the screen').doesNotShow(/\b(stack|SQLITE|SQL|Traceback|TypeError|ReferenceError)\b|\bat \S+ \(.*:\d+:\d+\)/i),
        CheckElement.of(wholePage, 'the screen').doesNotShow(/\b[A-Z]{3,}(_[A-Z]+)+\b/),
      ),
    ),

  /** Nothing was logged as a console error and no page error was thrown (counts only). */
  loggedNoErrors: () => Observation.that('nothing was logged as an error', (actor) => actor.checks(CheckBrowser.loggedNoErrors())),

  showsTheFirstScreen: () =>
    Observation.that('the first screen is shown', (actor) => actor.checks(CheckElement.of(ScreenLocators.home, 'the first screen').isShown())),

  offersTheDeliveryOrders: () =>
    Observation.that('the first screen offers the delivery orders', (actor) => actor.checks(CheckElement.of(HomeLocators.orders, 'Delivery orders').isShown())),

  /** The order list screen and its list are shown. */
  showsTheOrderList: () =>
    Observation.that('the delivery order list is shown', (actor) =>
      actor.checks(
        CheckElement.of(ScreenLocators.orders, 'the delivery order screen').isShown(),
        CheckElement.of(OrdersLocators.list, 'the order list').isShown(),
      ),
    ),

  /** The list is on the Classic timeline and its scrubber is drawn. */
  opensOnTheClassicTimeline: () =>
    Observation.that('the delivery order list is on the Classic timeline', (actor) =>
      actor.checks(
        CheckElement.of(OrdersLocators.list, 'the order list').hasAttribute('data-timeline', 'classic'),
        CheckElement.of(TimelineLocators.ordersTrack, 'the Classic scrubber').isShown(),
      ),
    ),

  doesNotDrawTheRuler: () =>
    Observation.that('the Ruler is not drawn', (actor) => actor.checks(CheckElement.of(TimelineLocators.rulerRail, 'the Ruler rail').isAbsent())),

  /** None of the ids removed on 2026-12-10 is on the screen. */
  hasNoneOfTheRemovedIds: () =>
    Observation.that('none of the ids removed on 2026-12-10 is on the screen', (actor) =>
      actor.checks(...REMOVED_IN_2026_12_10.map((id) => CheckElement.of(removedTarget(id), `the removed id ${id}`).isAbsent())),
    ),

  /** The pinned stack holds no hidden line that still takes room. */
  keepsNoRoomForAHiddenLine: () =>
    Observation.that('the pinned stack keeps no room for a hidden line', (actor) =>
      actor.checks(
        CheckElement.of(StackLocators.top, 'the pinned stack').isShown(),
        CheckLayout.of(StackLocators.children, 'the lines of the pinned stack').hasNoHiddenMatchThatKeepsRoom(),
      ),
    ),
};
