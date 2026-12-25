/**
 * @fileoverview TheOrderHistory: Questions about what an order's History says of a change to its discounts and surcharges
 * (contract 5.2l, 2026-12-25 (a)).
 * @module questions/orders/TheOrderHistory
 * @category Questions
 *
 * A version that added, changed or took off lines is the ordinary event "Changed (version n)" with one detail for each line, after
 * the details of any changed item lines. A line whose name changed is a removal and an addition.
 */
import { CheckElement } from '../../checks/CheckElement';
import { CheckText } from '../../checks/CheckText';
import { changeEventOf, detailsOfTheChange } from '../../ui/locators/invoice-paper-modifiers';
import { LockedOrderSheetLocators } from '../../ui/locators/papers';
import { Observation } from '../common/Observation';

export const TheOrderHistory = {
  /** The History has the event "Changed (version n)", and its details are exactly these sentences (the contract does not fix their order). */
  saysOfVersion: (version: number, sentences: string[]) =>
    Observation.that(`the History of the order says, of version ${version}: ${sentences.join('; ')}`, (actor) =>
      actor.checks(CheckElement.of(changeEventOf(version), `the event Changed (version ${version})`).hasCount(1), CheckText.of(detailsOfTheChange(version), 'the details of the change').areTheseInAnyOrder(sentences)),
    ),

  /** Nothing on the locked sheet, History included, says the order was edited after printing. */
  doesNotSayEditedAfterPrinting: () =>
    Observation.that('the order sheet does not say the order was edited after printing', (actor) =>
      actor.checks(CheckElement.of(LockedOrderSheetLocators.screen, 'the locked order sheet').doesNotShow(/edited after printing/i)),
    ),
};
