/**
 * @fileoverview AddAPerson: add a manager or viewer. When the server accepts, the `userId` it made is remembered
 * for the tasks that follow (rename, change role, switch off).
 * @module tasks/server/people/AddAPerson
 * @category Tasks
 */
import type { ServerAnswer } from '../../../abilities/CallAPI';
import type { Actor } from '../../../core/Actor';
import type { Task } from '../../../core/Task';
import { MEMORY } from '../../../support/memory';
import { CallTheServer } from '../CallTheServer';
import { USERS } from './PersonRef';

export class AddAPerson implements Task {
  private constructor(
    private readonly displayName: string,
    private readonly role: string,
    private readonly requestNumber?: string,
    private readonly key: string = MEMORY.theAnswer,
  ) {}

  /** Someone with this display name, as a viewer until `.withRole()` says otherwise. */
  static named(displayName: string): AddAPerson {
    return new AddAPerson(displayName, 'viewer');
  }

  /** A role, which may be one the server does not know. */
  withRole(role: string): AddAPerson {
    return new AddAPerson(this.displayName, role, this.requestNumber, this.key);
  }

  /** Use this request number, to repeat a request. */
  withRequestNumber(requestNumber: string): AddAPerson {
    return new AddAPerson(this.displayName, this.role, requestNumber, this.key);
  }

  rememberingTheAnswerAs(key: string): AddAPerson {
    return new AddAPerson(this.displayName, this.role, this.requestNumber, key);
  }

  getStepName(): string {
    return `Add a ${this.role}`;
  }

  async performAs(actor: Actor): Promise<void> {
    const call = CallTheServer.post(`${USERS}/add`, { displayName: this.displayName, role: this.role }).rememberingTheAnswerAs(this.key);
    await actor.attemptsTo(this.requestNumber ? call.withRequestNumber(this.requestNumber) : call);
    const answer = actor.recalls<ServerAnswer>(this.key);
    const userId = answer?.body.person?.userId;
    if (answer?.body.ok === true && typeof userId === 'string') actor.remember(MEMORY.thePersonId, userId);
  }
}
