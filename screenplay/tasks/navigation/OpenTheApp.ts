/**
 * @fileoverview OpenTheApp: load the app. A signed-in person lands on the first screen.
 * @module tasks/navigation/OpenTheApp
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { OpenApp } from '../../interactions/OpenApp';

export class OpenTheApp implements Task {
  static now(): OpenTheApp {
    return new OpenTheApp();
  }

  getStepName(): string {
    return 'Open the app';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(OpenApp.atTheRoot());
  }
}
