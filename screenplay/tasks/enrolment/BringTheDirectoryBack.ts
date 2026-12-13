/**
 * @fileoverview Let the directory pull through again on a browser that was made to fail it, then open the app again and wait for the
 * sync line to read "Up to date" (contract, seed section: "A browser that has not received a masthead", "Getting out of the state").
 * @module tasks/enrolment/BringTheDirectoryBack
 */
import type { BrowserContext } from '@playwright/test';
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { DIRECTORY_PULL } from '../../fixtures/enrolment.fixture';
import { OpenTheApp } from '../navigation/OpenTheApp';

export class BringTheDirectoryBack implements Task {
  private constructor(private readonly context: BrowserContext) {}

  /** `context` is the browser context the failing route was put on. */
  static on(context: BrowserContext): BringTheDirectoryBack {
    return new BringTheDirectoryBack(context);
  }

  getStepName(): string {
    return 'Let the directory through again and open the app until it is up to date';
  }

  async performAs(actor: Actor): Promise<void> {
    await this.context.unroute(DIRECTORY_PULL);
    await actor.attemptsTo(OpenTheApp.now());
  }
}
