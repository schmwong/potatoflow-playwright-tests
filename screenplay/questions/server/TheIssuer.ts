/**
 * @fileoverview TheIssuer: self-validating Questions about the computer that issues invoices, either as the latest
 * answer carried it (`inTheAnswer`) or as the server says now (`onTheServer`, read as the account admin, who alone
 * may read it).
 * @module questions/server/TheIssuer
 * @category Questions
 */
import { expect } from '@playwright/test';
import { CallAPI, type ServerAnswer } from '../../abilities/CallAPI';
import { CheckTheIssuer } from '../../checks/server/CheckTheIssuer';
import type { Actor } from '../../core/Actor';
import type { Question } from '../../core/Question';
import { MEMORY } from '../../support/memory';
import { PEOPLE, type Person } from '../../../tests/support/people';
import { ROUTES } from '../../../tests/support/routes';

type Json = Record<string, any>;

export class TheIssuer {
  private constructor(private readonly source: 'answer' | 'server') {}

  /** The `issuer` in the answer the actor got last. */
  static inTheAnswer(): TheIssuer {
    return new TheIssuer('answer');
  }

  /** The `issuer` the server reports now. */
  static onTheServer(): TheIssuer {
    return new TheIssuer('server');
  }

  private async body(actor: Actor): Promise<Json> {
    if (this.source === 'answer') return actor.mustRecall<ServerAnswer>(MEMORY.theAnswer).body;
    const answer = await actor.abilityTo(CallAPI).send({ method: 'GET', route: ROUTES.issuer, as: PEOPLE.admin });
    expect(answer.status, 'issuer read status').toBe(200);
    return answer.body;
  }

  private ask(name: string, check: (body: Json) => CheckTheIssuer): Question<void> {
    return {
      getStepName: () => `${name} (${this.source === 'answer' ? 'in the answer' : 'on the server'})`,
      answeredBy: async (actor: Actor) => actor.checks(check(await this.body(actor))),
    };
  }

  hasTheUsualShape(): Question<void> {
    return this.ask('The issuer has the usual shape', (body) => CheckTheIssuer.hasTheUsualShape(body.issuer));
  }

  /** Held by this person's computer, or by nobody (`null`). */
  isHeldBy(who: Person | null): Question<void> {
    return this.ask(who ? `${who.personId} holds the invoice computer` : 'Nobody holds the invoice computer', (body) => CheckTheIssuer.isHeldBy(body.issuer, who));
  }

  /** Waiting for by this person's computer, or by nobody (`null`). */
  isWaitingFor(who: Person | null): Question<void> {
    return this.ask(who ? `${who.personId} waits for the invoice computer` : 'Nobody waits for the invoice computer', (body) => CheckTheIssuer.isWaitingFor(body.issuer, who));
  }

  /** The holder last synced at or after this time (milliseconds), minus a little clock slack. */
  holderSyncedNotBefore(since: number): Question<void> {
    return this.ask('The holder synced after the pull', (body) => CheckTheIssuer.holderSyncedNotBefore(body.issuer, since));
  }

  hasASensibleClaimWindow(): Question<void> {
    return this.ask('The claim window is 1 to 1440 minutes', (body) => CheckTheIssuer.hasASensibleClaimWindow(body));
  }

  offersTheManagersComputers(): Question<void> {
    return this.ask('Only the managers computers can be chosen', (body) =>
      CheckTheIssuer.offersTheManagersComputers(body, [PEOPLE.anna, PEOPLE.ben], [PEOPLE.vic, PEOPLE.admin]),
    );
  }
}
