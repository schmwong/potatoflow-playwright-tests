/**
 * @fileoverview EnrolDevice: sign a fresh browser context in as a seeded person, the real way, with the run's enrolment
 * helper playing the person who approves (contract section 3, "Signing a browser in").
 * @module tasks/enrolment/EnrolDevice
 * @category Tasks
 *
 * The handshake:
 *  1. `POST /enrol` for the person, before the page loads.
 *  2. Open the app. The set-up screen shows the number (`setup-code`), or `setup-problem` if it loaded too early or after
 *     too many tries: press `setup-try-again`, backing off between tries (about six enrolments a minute are allowed).
 *  3. `POST /approve` with the number. If anything before the approval fails, `POST /abandon` gives the turn back so the
 *     next enrolment (another worker's, or the next try) is not kept waiting.
 *  4. Pick the person's tile, `profile-<userId>`, and wait for the screen they land on.
 *  5. In the seven-year world, wait for the first sync: the orders total on the first screen reaches the seeded count.
 *     `leavingTheFirstCatchUpRunning()` skips that wait and the wait for "Up to date": the person is on the first screen
 *     and the first catch-up may still be running, for a test of what a person sees during it.
 *
 * Run it once per browser context and person (a worker-scoped fixture), never once per test: a browser keeps its
 * sign-in for the life of its context, and the admin can be set up once per run only.
 *
 * @example await enroller.attemptsTo(EnrolDevice.as('MANAGER_ANNA'));
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import type { Pairing } from '../../abilities/UseControlApi';
import { Click } from '../../interactions/Click';
import { OpenApp } from '../../interactions/OpenApp';
import { AbandonThePairing, ApproveThePairing, OpenAPairingWindow } from '../../interactions/Pairing';
import { Pause } from '../../interactions/Pause';
import { WaitFor } from '../../interactions/WaitFor';
import { IsShown } from '../../questions/common/IsShown';
import { SetupCode } from '../../questions/enrolment/SetupCode';
import { MEMORY } from '../../support/memory';
import { LandingLocators, SetupLocators } from '../../ui/locators/enrolment';
import { PickTheProfile } from '../navigation/PickTheProfile';

/** Tries of `setup-try-again` before giving up, and the pause between them (the pairing limit eases within a minute). */
const TRIES = 7;
const BACK_OFF_MS = 15_000;
/** The seven-year world's first sync may take a while on a slow machine (the contract allows about 3 minutes). */
const FIRST_SYNC_MS = 180_000;

export class EnrolDevice implements Task {
  private constructor(
    private readonly person: string,
    private readonly ordersAfterFirstSync: number | undefined,
    private readonly waitForTheCatchUp = true,
  ) {}

  /** Enrol this browser as `person`, a name from the seed summary (`MANAGER_ANNA`, `VIEWER_VIC`, `ADMIN`, `MANAGER_MEI`). */
  static as(person: string): EnrolDevice {
    return new EnrolDevice(person, undefined);
  }

  /** Then wait until the orders total on the first screen reaches `orders` (the seven-year world's first sync). */
  thenWaitForTheFirstSyncOf(orders: number): EnrolDevice {
    return new EnrolDevice(this.person, orders, this.waitForTheCatchUp);
  }

  /** Stop on the first screen as soon as it shows, with the first catch-up possibly still running. */
  leavingTheFirstCatchUpRunning(): EnrolDevice {
    return new EnrolDevice(this.person, undefined, false);
  }

  getStepName(): string {
    return `Enrol this browser as ${this.person}`;
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(OpenAPairingWindow.for(this.person));
    let approved = false;
    try {
      await actor.attemptsTo(OpenApp.atTheRoot(), WaitFor.shown(SetupLocators.codeOrProblem, 'the number or the problem on the set-up screen'));
      await this.tryAgainWhileTheSetUpScreenHasAProblem(actor);
      const code = await actor.asks(SetupCode.shown());
      await actor.attemptsTo(ApproveThePairing.withCode(code));
      approved = true;
    } finally {
      if (!approved) await actor.attemptsTo(AbandonThePairing.now());
    }

    const { userId } = actor.mustRecall<Pairing>(MEMORY.pairing);
    const pick = PickTheProfile.of(userId);
    await actor.attemptsTo(this.waitForTheCatchUp ? pick : pick.withoutWaitingForTheCatchUp());
    actor.remember(MEMORY.signedInAs, userId);

    if (this.ordersAfterFirstSync !== undefined) {
      await actor.attemptsTo(WaitFor.aNumberOfAtLeast(this.ordersAfterFirstSync, LandingLocators.totalOrders, 'the orders total after the first sync', FIRST_SYNC_MS));
    }
  }

  private async tryAgainWhileTheSetUpScreenHasAProblem(actor: Actor): Promise<void> {
    for (let attempt = 0; await actor.asks(IsShown.of(SetupLocators.problem)); attempt += 1) {
      if (attempt >= TRIES) throw new Error(`The set-up screen still showed a problem after ${TRIES} tries of Try again.`);
      if (attempt > 0) await actor.attemptsTo(Pause.for(BACK_OFF_MS, 'the pairing limit to ease'));
      await actor.attemptsTo(Click.on(SetupLocators.tryAgain, 'Try again'), WaitFor.shown(SetupLocators.codeOrProblem, 'the number or the problem on the set-up screen'));
    }
  }
}
