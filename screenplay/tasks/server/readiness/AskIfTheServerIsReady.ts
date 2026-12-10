/**
 * @fileoverview AskIfTheServerIsReady: ask the readiness route, without signing in.
 * @module tasks/server/readiness/AskIfTheServerIsReady
 * @category Tasks
 */
import type { Actor } from '../../../core/Actor';
import type { Task } from '../../../core/Task';
import { CallTheServer } from '../CallTheServer';

export class AskIfTheServerIsReady implements Task {
  static now(): AskIfTheServerIsReady {
    return new AskIfTheServerIsReady();
  }

  getStepName(): string {
    return 'Ask if the server is ready';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(CallTheServer.getPlain('/healthz'));
  }
}
