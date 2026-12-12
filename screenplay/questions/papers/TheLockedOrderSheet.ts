/**
 * @fileoverview TheLockedOrderSheet: Questions about the order sheet of a locked order on a wide window: the names on it, as
 * they were when that version of the order was saved (contract 5.2e, 2026-12-11 (j)).
 * @module questions/papers/TheLockedOrderSheet
 * @category Questions
 */
import { CheckElement } from '../../checks/CheckElement';
import { Observation } from '../common/Observation';
import { anywhere } from '../../support/words';
import { LockedOrderSheetLocators as S } from '../../ui/locators/papers';

export const TheLockedOrderSheet = {
  /** Delivery To, Ordered By and Billed To all read this name. */
  namesTheCustomer: (name: string) =>
    Observation.that(`the locked order sheet names the customer ${name}`, (actor) =>
      actor.checks(
        CheckElement.of(S.deliveryTo, 'Delivery To').hasText(name),
        CheckElement.of(S.orderedByName, 'Ordered By').hasText(name),
        CheckElement.of(S.billed, 'Billed To').hasText(name),
      ),
    ),

  /** None of Delivery To, Ordered By and Billed To reads this name. */
  doesNotNameTheCustomer: (name: string) =>
    Observation.that(`the locked order sheet does not name the customer ${name}`, (actor) =>
      actor.checks(
        CheckElement.of(S.deliveryTo, 'Delivery To').doesNotShow(anywhere(name)),
        CheckElement.of(S.orderedByName, 'Ordered By').doesNotShow(anywhere(name)),
        CheckElement.of(S.billed, 'Billed To').doesNotShow(anywhere(name)),
      ),
    ),

  /** The Billed To phone is the phone as it is now (the paper never prints it). */
  billedPhoneIs: (phone: string) =>
    Observation.that(`the locked order sheet shows the phone ${phone} under Billed To`, (actor) =>
      actor.checks(CheckElement.of(S.billedPhone, 'Billed To phone').hasText(phone)),
    ),
};
