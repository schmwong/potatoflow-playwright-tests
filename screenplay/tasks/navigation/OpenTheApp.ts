/**
 * @fileoverview OpenTheApp: load the app. A signed-in person picks their tile and lands on the first screen; a visitor
 * stays on whatever a fresh browser shows (the set-up screen).
 * @module tasks/navigation/OpenTheApp
 * @category Tasks
 *
 * A browser that is set up opens on the picker after every load (contract 5.1). Which tile to pick comes from the
 * actor's memory (`MEMORY.signedInAs`), which the fixture fills for an enrolled person.
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { OpenApp } from '../../interactions/OpenApp';
import { MEMORY } from '../../support/memory';
import { PickTheProfile } from './PickTheProfile';
import { WaitForTheAppToOpen } from './WaitForTheAppToOpen';

export class OpenTheApp implements Task {
  static now(): OpenTheApp {
    return new OpenTheApp();
  }

  getStepName(): string {
    return 'Open the app';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(OpenApp.atTheRoot(), WaitForTheAppToOpen.now());
    const signedInAs = actor.recalls<string>(MEMORY.signedInAs);
    if (signedInAs) await actor.attemptsTo(PickTheProfile.of(signedInAs));
  }
}
