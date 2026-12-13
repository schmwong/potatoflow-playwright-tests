/**
 * @fileoverview Questions about the masthead on a delivery order: the choice under Billed To, the head of the paper, the notes,
 * the Ordered By rule, the paper view and the phone's one line (contract 5.2j, 2026-12-13 (c)).
 * @module questions/order-masthead/TheOrderMasthead
 */
import { CheckElement } from '../../checks/CheckElement';
import { anywhere, exactly, looselySpaced } from '../../support/words';
import { OrderMastheadLocators as O, mastheadOptionOf } from '../../ui/locators/order-masthead';
import { OrderSheetLocators } from '../../ui/locators/order-sheet';
import { Observation } from '../common/Observation';

/** The exact words of the order's Masthead parts. */
export const ORDER_MASTHEAD_WORDS = {
  ours: 'Our letterhead',
  printed: 'This masthead is printed at the top of the order. Nothing of your own name is printed.',
  noMasthead: 'This customer has no masthead, so the order uses your own letterhead.',
  pickedOurs: 'The order uses your own letterhead.',
  orderedByNote: 'Not printed while it is the same as Billed To, because the masthead already names them. Type different names to print them.',
  follow: "Use this customer's masthead",
  phoneOurs: 'Uses our letterhead',
  waiting: "This customer's masthead has not reached this computer yet. Please try again the next time this computer connects.",
  sheetMissing: 'The masthead for this order has not reached this computer yet. It cannot be printed until it does.',
  printMissing: 'The masthead for this order has not reached this computer yet. Connect to the internet for a moment, then come back here.',
  saveRefused: "This customer's masthead has not reached this computer yet. Please try again after the next sync.",
  nameWhileMissing: '—',
  notGivenYet: 'Given when you submit',
  phoneMasthead: (label: string): string => `Masthead: ${label}`,
} as const;

export const TheOrderMasthead = {
  /** The paper's head is this masthead, live and read only: its heading and address, with Billed To marked and the note shown. */
  isOnThePaper: (heading: string, address: string) =>
    Observation.that("the masthead's heading and address are at the top of the paper and Billed To is marked", (actor) =>
      actor.checks(
        CheckElement.of(O.letterhead, 'the head of the paper').hasAttribute('data-source', 'contractor'),
        CheckElement.of(O.letterheadName, 'the printed heading').hasText(exactly(heading)),
        CheckElement.of(O.letterhead, 'the head of the paper').hasText(address),
        CheckElement.of(O.billedTo, 'the Billed To group').hasAttribute('data-accent', 'masthead'),
        CheckElement.of(O.choice, 'the Masthead choice').hasAttribute('data-masthead', 'contractor'),
        CheckElement.of(O.note, 'the note that the masthead is printed').hasText(exactly(ORDER_MASTHEAD_WORDS.printed)),
        CheckElement.of(O.fallbackNote, 'the note about our own letterhead').isAbsent(),
      ),
    ),

  /** The head of the paper is this masthead's heading (on the sheet, a locked sheet or the paper view). */
  headIs: (heading: string) =>
    Observation.that(`the head of the paper is ${heading}`, (actor) =>
      actor.checks(
        CheckElement.of(O.letterhead, 'the head of the paper').hasAttribute('data-source', 'contractor'),
        CheckElement.of(O.letterheadName, 'the printed heading').hasText(looselySpaced(heading)),
      ),
    ),

  /** The sentence under the choice says why the order uses our own letterhead. */
  saysWhyItIsOurLetterhead: (note: string) =>
    Observation.that('the choice says the order uses our own letterhead', (actor) =>
      actor.checks(
        CheckElement.of(O.fallbackNote, 'the note about our own letterhead').hasText(exactly(note)),
        CheckElement.of(O.billedTo, 'the Billed To group').noMatchHasAttribute('data-accent', 'masthead'),
      ),
    ),

  /** The choice shows this masthead (a name, or "Our letterhead"). */
  choiceShows: (words: string) =>
    Observation.that(`the Masthead choice shows ${words}`, (actor) =>
      actor.checks(CheckElement.of(O.selectedOption, 'the chosen option of the Masthead choice').hasText(exactly(words))),
    ),

  /** The choice lists "Our letterhead" first and these mastheads, among others. */
  choiceOffers: (...labels: string[]) =>
    Observation.that(`the Masthead choice offers Our letterhead and ${labels.join(', ')}`, (actor) =>
      actor.checks(
        CheckElement.of(O.select, 'the Masthead choice').isShown(),
        ...labels.map((label) => CheckElement.of(mastheadOptionOf(label), `the option ${label}`).hasCount(1)),
        CheckElement.of(O.firstOption, 'the first option').hasText(exactly(ORDER_MASTHEAD_WORDS.ours)),
      ),
    ),

  /** The order is written on our own letterhead: the paper carries ours (a letterhead has been saved), Billed To is not marked. */
  isOurLetterhead: (ourName: string, note: string) =>
    Observation.that('the paper carries our own letterhead and Billed To is not marked', (actor) =>
      actor.checks(
        CheckElement.of(O.letterhead, 'the head of the paper').hasAttribute('data-source', 'ours'),
        CheckElement.of(O.letterhead, 'the head of the paper').hasText(ourName),
        CheckElement.of(O.choice, 'the Masthead choice').hasAttribute('data-masthead', 'ours'),
        CheckElement.of(O.billedTo, 'the Billed To group').noMatchHasAttribute('data-accent', 'masthead'),
        CheckElement.of(O.fallbackNote, 'the note about our own letterhead').hasText(exactly(note)),
        CheckElement.of(O.note, 'the note that the masthead is printed').isAbsent(),
      ),
    ),

  /** Nothing of our own business name is anywhere on the sheet. */
  hasNothingOfOurNameOnTheSheet: (ourName: string) =>
    Observation.that(`nothing of ${ourName} is on the sheet while a main contractor's masthead is on the paper`, (actor) =>
      actor.checks(
        CheckElement.of(O.letterhead, 'the head of the paper').hasAttribute('data-source', 'contractor'),
        CheckElement.of(O.sheet, 'the sheet').doesNotShow(anywhere(ourName)),
      ),
    ),

  /** The masthead's UEN line and its logo are on the paper. */
  showsTheUenAndTheLogo: (uen: string) =>
    Observation.that("the masthead's UEN line and logo are on the paper", (actor) =>
      actor.checks(
        CheckElement.of(O.letterhead, 'the head of the paper').hasText(`UEN ${uen}`),
        CheckElement.of(O.letterheadLogo, "the masthead's logo").isShown(),
      ),
    ),

  /** The follow link is there (a masthead was picked by hand). */
  offersToFollowTheCustomer: () =>
    Observation.that("the link Use this customer's masthead is offered", (actor) =>
      actor.checks(CheckElement.of(O.follow, "Use this customer's masthead").hasText(exactly(ORDER_MASTHEAD_WORDS.follow))),
    ),

  /** The choice follows Billed To: there is no follow link. */
  followsTheCustomer: () =>
    Observation.that('the choice follows Billed To, so there is no link back', (actor) => actor.checks(CheckElement.of(O.follow, "Use this customer's masthead").isAbsent())),

  /** The sentence under Ordered By says it is not printed while it is the same as Billed To. */
  saysOrderedByIsNotPrinted: () =>
    Observation.that('the sheet says Ordered By is not printed while it is the same as Billed To', (actor) =>
      actor.checks(CheckElement.of(O.orderedByNote, 'the note under Ordered By').hasText(exactly(ORDER_MASTHEAD_WORDS.orderedByNote))),
    ),

  /** There is no such note: names that differ will print. */
  hasNoOrderedByNote: () =>
    Observation.that('there is no note under Ordered By', (actor) => actor.checks(CheckElement.of(O.orderedByNote, 'the note under Ordered By').isAbsent())),

  /** A saved order's sheet names its masthead as plain words, and has no choice to change. */
  namesTheMasthead: (words: string) =>
    Observation.that(`the saved order names its masthead ${words} as words, with no choice`, (actor) =>
      actor.checks(
        CheckElement.of(O.name, 'the name of the masthead').hasText(exactly(words)),
        CheckElement.of(O.select, 'the Masthead choice').isAbsent(),
      ),
    ),

  /** Print is available. */
  canBePrinted: () =>
    Observation.that('Print is enabled', (actor) => actor.checks(CheckElement.of(O.print, 'Print').isEnabled())),

  /** The paper view of an order: its head is this masthead, with no choice and no Ordered By box. */
  paperViewIsOfTheMasthead: (heading: string) =>
    Observation.that('the paper view carries the masthead, with no choice to change it', (actor) =>
      actor.checks(
        CheckElement.of(O.paperPage, 'the paper view').isShown(),
        CheckElement.of(O.letterhead, 'the head of the paper').hasAttribute('data-source', 'contractor'),
        CheckElement.of(O.letterheadName, 'the printed heading').hasText(exactly(heading)),
        CheckElement.of(O.select, 'the Masthead choice').isAbsent(),
        CheckElement.of(O.paperPrint, 'Print').isEnabled(),
      ),
    ),

  /** The paper view has no Ordered By box. */
  paperViewHasNoOrderedBy: () =>
    Observation.that('the paper has no Ordered By box', (actor) => actor.checks(CheckElement.of(O.paperOrderedBy, 'the Ordered By box of the paper').isAbsent())),

  /** The paper view prints these names under Ordered By. */
  paperViewPrintsOrderedBy: (names: string) =>
    Observation.that(`the paper prints ${names} under Ordered By`, (actor) =>
      actor.checks(CheckElement.of(O.paperOrderedBy, 'the Ordered By box of the paper').hasText(names)),
    ),

  /** The paper view is on our own letterhead. */
  paperViewIsOurLetterhead: (ourName: string) =>
    Observation.that('the paper view carries our own letterhead', (actor) =>
      actor.checks(
        CheckElement.of(O.letterhead, 'the head of the paper').hasAttribute('data-source', 'ours'),
        CheckElement.of(O.letterhead, 'the head of the paper').hasText(ourName),
      ),
    ),

  /** The phone form's one line reads this, and there is no selector. */
  phoneLineSays: (words: string, source: 'contractor' | 'ours') =>
    Observation.that(`the phone form says "${words}" under Billed To, with no selector`, (actor) =>
      actor.checks(
        CheckElement.of(O.phoneLine, 'the Masthead line').hasText(exactly(words)),
        CheckElement.of(O.phoneLine, 'the Masthead line').hasAttribute('data-masthead', source),
        CheckElement.of(O.select, 'the Masthead choice').isAbsent(),
      ),
    ),

  /** While this computer holds no masthead, none of the parts is drawn (sheet and phone). */
  isNotDrawn: () =>
    Observation.that('no part of the Masthead is drawn', (actor) =>
      actor.checks(
        CheckElement.of(O.choice, 'the Masthead choice').isAbsent(),
        CheckElement.of(O.select, 'the Masthead selector').isAbsent(),
        CheckElement.of(O.note, 'the note that the masthead is printed').isAbsent(),
        CheckElement.of(O.fallbackNote, 'the note about our own letterhead').isAbsent(),
        CheckElement.of(O.phoneLine, 'the Masthead line of the phone').isAbsent(),
      ),
    ),

  /** The choice is drawn. */
  isDrawn: () =>
    Observation.that('the Masthead choice is drawn under Billed To', (actor) =>
      actor.checks(CheckElement.of(O.choice, 'the Masthead choice').isShown(), CheckElement.of(O.select, 'the Masthead selector').isShown()),
    ),

  /** A saved order on a computer that does not hold its masthead: the waiting state, no head on the paper, Print disabled. */
  isWaitingForTheMasthead: () =>
    Observation.that('the saved order is waiting for a masthead: notices shown, no head on the paper, Print disabled', (actor) =>
      actor.checks(
        CheckElement.of(O.choice, 'the Masthead choice').hasAttribute('data-masthead', 'waiting'),
        CheckElement.of(O.waiting, 'the sentence under the choice').hasText(exactly(ORDER_MASTHEAD_WORDS.waiting)),
        CheckElement.of(O.sheetMissing, 'the notice at the head of the paper').hasText(exactly(ORDER_MASTHEAD_WORDS.sheetMissing)),
        CheckElement.of(O.name, 'the name of the masthead').hasText(exactly(ORDER_MASTHEAD_WORDS.nameWhileMissing)),
        CheckElement.of(O.letterhead, 'the head of the paper').isAbsent(),
        CheckElement.of(O.print, 'Print').isDisabled(),
      ),
    ),

  /** A new order for that customer shows the same notices, and Print is not drawn for an order that is not saved. */
  newOrderIsWaitingForTheMasthead: () =>
    Observation.that('the new order shows the waiting notices and no Print', (actor) =>
      actor.checks(
        CheckElement.of(O.choice, 'the Masthead choice').hasAttribute('data-masthead', 'waiting'),
        CheckElement.of(O.waiting, 'the sentence under the choice').hasText(exactly(ORDER_MASTHEAD_WORDS.waiting)),
        CheckElement.of(O.sheetMissing, 'the notice at the head of the paper').hasText(exactly(ORDER_MASTHEAD_WORDS.sheetMissing)),
        CheckElement.of(O.print, 'Print').isAbsent(),
      ),
    ),

  /** Submit was refused for want of the masthead and nothing was saved. */
  refusedTheSaveForWantOfTheMasthead: () =>
    Observation.that('Submit was refused because the masthead is not on this computer, and no number was given', (actor) =>
      actor.checks(
        CheckElement.of(O.orderProblem, 'the sentence under Submit').hasText(exactly(ORDER_MASTHEAD_WORDS.saveRefused)),
        CheckElement.of(OrderSheetLocators.doNumber, 'the order number').hasText(exactly(ORDER_MASTHEAD_WORDS.notGivenYet)),
      ),
    ),

  /** The order was saved and has its number. */
  wasSaved: () =>
    Observation.that('the order was saved and has its number', (actor) =>
      actor.checks(CheckElement.of(OrderSheetLocators.savedDoNumber, 'the number of the saved order').isShown(), CheckElement.of(O.orderProblem, 'the sentence under Submit').isAbsent()),
    ),

  /** A viewer's paper view of an order whose masthead is not on this computer. */
  paperViewIsWaitingForTheMasthead: () =>
    Observation.that('the paper view says the masthead has not arrived and Print is disabled', (actor) =>
      actor.checks(
        CheckElement.of(O.printMissing, 'the notice on the paper view').hasText(exactly(ORDER_MASTHEAD_WORDS.printMissing)),
        CheckElement.of(O.paperPrint, 'Print').isDisabled(),
        CheckElement.of(O.choice, 'the Masthead choice').isAbsent(),
      ),
    ),

  /** The masthead is on this computer again: the contractor's head on the paper, its name in words, Print enabled. */
  isBackWithTheMasthead: (label: string, heading: string) =>
    Observation.that('the masthead is on this computer: its head on the paper, its name in words, Print enabled', (actor) =>
      actor.checks(
        CheckElement.of(O.choice, 'the Masthead choice').hasAttribute('data-masthead', 'contractor'),
        CheckElement.of(O.name, 'the name of the masthead').hasText(exactly(label)),
        CheckElement.of(O.letterhead, 'the head of the paper').hasAttribute('data-source', 'contractor'),
        CheckElement.of(O.letterheadName, 'the printed heading').hasText(looselySpaced(heading)),
        CheckElement.of(O.sheetMissing, 'the notice at the head of the paper').isAbsent(),
        CheckElement.of(O.print, 'Print').isEnabled(),
      ),
    ),

  /** A viewer's paper view once the masthead is back. */
  paperViewIsBackWithTheMasthead: (heading: string) =>
    Observation.that('the paper view carries the masthead and Print is enabled', (actor) =>
      actor.checks(
        CheckElement.of(O.letterhead, 'the head of the paper').hasAttribute('data-source', 'contractor'),
        CheckElement.of(O.letterheadName, 'the printed heading').hasText(looselySpaced(heading)),
        CheckElement.of(O.printMissing, 'the notice on the paper view').isAbsent(),
        CheckElement.of(O.paperPrint, 'Print').isEnabled(),
      ),
    ),
};
