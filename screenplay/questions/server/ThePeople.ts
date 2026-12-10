/**
 * @fileoverview ThePeople: self-validating Questions about the list of people, and about the one person an answer
 * carries, as the people routes return them (contract section 4). The id field is `userId`, never `id`.
 * @module questions/server/ThePeople
 * @category Questions
 */
import { expect } from '@playwright/test';
import type { ServerAnswer } from '../../abilities/CallAPI';
import { CheckThePerson } from '../../checks/server/CheckThePerson';
import type { Actor } from '../../core/Actor';
import type { Question } from '../../core/Question';
import { MEMORY } from '../../support/memory';
import type { SeedSummary } from '../../../tests/support/seed';

type Json = Record<string, any>;

function question(name: string, verify: (actor: Actor) => Promise<void>): Question<void> {
  return { getStepName: () => name, answeredBy: verify };
}

const latest = (actor: Actor): ServerAnswer => actor.mustRecall<ServerAnswer>(MEMORY.theAnswer);
const rowsOf = (actor: Actor): Json[] => latest(actor).body.people as Json[];

/** The list of people in the latest answer. */
export class ThePeople {
  /** Every seeded person is listed with display name, role and an active flag; no row has an `id`; nothing looks secret. */
  static listedAreTheSeededOnes(): Question<void> {
    return question('The list holds the seeded people, without secrets', async (actor) => {
      const answer = latest(actor);
      expect(Array.isArray(answer.body.people), 'people is a list').toBe(true);
      const rows = rowsOf(actor);
      for (const p of actor.mustRecall<SeedSummary>(MEMORY.theSeedSummary).people) {
        const row = rows.find((r) => r.userId === p.userId);
        expect(row, `${p.userId} is listed`).toBeDefined();
        expect(row?.displayName, `${p.userId} displayName`).toBe(p.displayName);
        expect(row?.role, `${p.userId} role`).toBe(p.role);
        expect(typeof row?.active, `${p.userId} active is a flag`).toBe('boolean');
      }
      for (const row of rows) expect('id' in row, 'a row has no id field (it is userId)').toBe(false);
      await actor.checks(CheckThePerson.leaksNoSecretFieldNames(answer.body));
    });
  }

  /** The person added earlier in the test is listed, by `userId`. */
  static includeTheOneWhoWasAdded(): Question<void> {
    return question('The list includes the person who was added', async (actor) => {
      const userId = actor.mustRecall<string>(MEMORY.thePersonId);
      expect(rowsOf(actor).some((r) => r.userId === userId)).toBe(true);
    });
  }

  /** This display name is listed exactly once. */
  static listTheNameOnce(displayName: string): Question<void> {
    return question('The name is listed once', async (actor) => {
      expect(rowsOf(actor).filter((r) => r.displayName === displayName).length, 'times the name is listed').toBe(1);
    });
  }
}

/** The one `person` an answer carries (the latest, or one remembered under a key). */
export class ThePerson {
  private constructor(private readonly key: string) {}

  static inTheAnswer(key: string = MEMORY.theAnswer): ThePerson {
    return new ThePerson(key);
  }

  /** The person has a text `userId`, and no `id` field. */
  hasTheUsualShape(): Question<void> {
    return question('The person has the usual shape', (actor) =>
      actor.checks(CheckThePerson.hasTheUsualShape(actor.mustRecall<ServerAnswer>(this.key).body.person)),
    );
  }

  /** The person is the one who was added earlier in the test. */
  isTheOneWhoWasAdded(): Question<void> {
    return question('The person is the one who was added', async (actor) => {
      expect(actor.mustRecall<ServerAnswer>(this.key).body.person?.userId).toBe(actor.mustRecall<string>(MEMORY.thePersonId));
    });
  }
}
