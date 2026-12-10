/**
 * @fileoverview Pairing interactions: one call each to the enrolment helper (`POST /enrol`, `/approve`, `/abandon`).
 * @module interactions/Pairing
 * @category Interactions
 *
 * The open window is kept in the actor's memory (`MEMORY.pairing`) between the calls. Nothing about it is printed.
 *
 * @example
 * await actor.attemptsTo(OpenAPairingWindow.for('MANAGER_ANNA'));
 * await actor.attemptsTo(ApproveThePairing.withCode(code));
 */
import type { Actor } from '../core/Actor';
import type { Interaction } from '../core/Interaction';
import { UseControlApi, type Pairing } from '../abilities/UseControlApi';
import { MEMORY } from '../support/memory';

/** `POST /enrol`: open a pairing window for a seeded person, before the page loads. */
export class OpenAPairingWindow implements Interaction {
  private constructor(private readonly person: string) {}

  static for(person: string): OpenAPairingWindow {
    return new OpenAPairingWindow(person);
  }

  getStepName(): string {
    return `Open a pairing window for ${this.person}`;
  }

  async performAs(actor: Actor): Promise<void> {
    actor.remember(MEMORY.pairing, await actor.abilityTo(UseControlApi).enrol(this.person));
  }
}

/** `POST /approve`: approve the window with the number the set-up screen shows. */
export class ApproveThePairing implements Interaction {
  private constructor(private readonly code: string) {}

  static withCode(code: string): ApproveThePairing {
    return new ApproveThePairing(code);
  }

  getStepName(): string {
    return 'Approve the pairing with the number shown';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.abilityTo(UseControlApi).approve(actor.mustRecall<Pairing>(MEMORY.pairing), this.code);
  }
}

/** `POST /abandon`: give the turn back without approving, so the next enrolment is not kept waiting. */
export class AbandonThePairing implements Interaction {
  static now(): AbandonThePairing {
    return new AbandonThePairing();
  }

  getStepName(): string {
    return 'Give the pairing turn back';
  }

  async performAs(actor: Actor): Promise<void> {
    const pairing = actor.recalls<Pairing>(MEMORY.pairing);
    if (pairing) await actor.abilityTo(UseControlApi).abandon(pairing);
  }
}
