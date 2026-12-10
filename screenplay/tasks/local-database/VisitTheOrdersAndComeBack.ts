/**
 * @fileoverview VisitTheOrdersAndComeBack: from the first screen, open Delivery orders, go Back to the first screen,
 * and stay there until the sync line reads "Up to date".
 * @module tasks/local-database/VisitTheOrdersAndComeBack
 * @category Tasks
 *
 * Meant for the first catch-up: the actor remembers whether the sync line still read "Syncing…" when it left the first
 * screen (`MEMORY.leftDuringTheCatchUp`), so a test can say whether the walk really happened during the catch-up.
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { WaitFor } from '../../interactions/WaitFor';
import { IsShown } from '../../questions/common/IsShown';
import { MEMORY } from '../../support/memory';
import { LandingLocators } from '../../ui/locators/enrolment';
import { ScreenLocators } from '../../ui/locators/shell';
import { GoBackToTheFirstScreen } from '../navigation/GoBackToTheFirstScreen';
import { OpenTheOrdersList } from '../navigation/OpenTheOrdersList';

/** The seven-year world's first catch-up may take a few minutes on a slow machine (contract section 3). */
const CATCH_UP_MS = 180_000;

export class VisitTheOrdersAndComeBack implements Task {
  static thenWaitForTheCatchUp(): VisitTheOrdersAndComeBack {
    return new VisitTheOrdersAndComeBack();
  }

  getStepName(): string {
    return 'Open Delivery orders, go Back to the first screen, and wait there for the sync to catch up';
  }

  async performAs(actor: Actor): Promise<void> {
    actor.remember(MEMORY.leftDuringTheCatchUp, await actor.asks(IsShown.of(LandingLocators.syncing)));
    await actor.attemptsTo(
      OpenTheOrdersList.now(),
      WaitFor.shown(ScreenLocators.orders, 'the delivery order screen'),
      GoBackToTheFirstScreen.now(),
      WaitFor.shown(LandingLocators.any, 'the first screen'),
      WaitFor.shown(LandingLocators.syncCaughtUp, 'the sync to catch up', CATCH_UP_MS),
    );
  }
}
