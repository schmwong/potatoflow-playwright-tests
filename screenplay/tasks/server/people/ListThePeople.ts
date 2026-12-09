/**
 * @fileoverview ListThePeople: read the list of people (account admin only).
 * @module tasks/server/people/ListThePeople
 * @category Tasks
 */
import type { Actor } from '../../../core/Actor';
import type { Task } from '../../../core/Task';
import { CallTheServer } from '../CallTheServer';
import { USERS } from './PersonRef';

export class ListThePeople implements Task {
  static now(): ListThePeople {
    return new ListThePeople();
  }

  getStepName(): string {
    return 'List the people';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(CallTheServer.get(USERS));
  }
}
