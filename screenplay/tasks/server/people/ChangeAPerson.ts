/**
 * @fileoverview ChangeAPerson: rename a person, change their role, or switch them off and on. The person is the
 * one added earlier in the same test, one by id, or the seeded admin.
 * @module tasks/server/people/ChangeAPerson
 * @category Tasks
 */
import type { Actor } from '../../../core/Actor';
import type { Task } from '../../../core/Task';
import { CallTheServer } from '../CallTheServer';
import { personIdOf, USERS, type PersonRef } from './PersonRef';

type Change = { path: 'rename' | 'role' | 'deactivate' | 'reactivate'; fields: Record<string, unknown>; what: string };

export class ChangeAPerson implements Task {
  private constructor(
    private readonly who: PersonRef,
    private readonly change: Change,
  ) {}

  /** The person added earlier in this test. */
  static whoWasAdded(): PeopleChanges {
    return new PeopleChanges('added');
  }

  /** A person by `userId`, which may be one nobody has. */
  static withId(id: string): PeopleChanges {
    return new PeopleChanges({ id });
  }

  /** The seeded account admin. */
  static theSeededAdmin(): PeopleChanges {
    return new PeopleChanges('seeded-admin');
  }

  /** @internal Use the factories on `ChangeAPerson`. */
  static of(who: PersonRef, change: Change): ChangeAPerson {
    return new ChangeAPerson(who, change);
  }

  getStepName(): string {
    return this.change.what;
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(CallTheServer.post(`${USERS}/${this.change.path}`, { userId: personIdOf(actor, this.who), ...this.change.fields }));
  }
}

/** The changes one can make to a chosen person. */
class PeopleChanges {
  constructor(private readonly who: PersonRef) {}

  renamedTo(displayName: string): ChangeAPerson {
    return ChangeAPerson.of(this.who, { path: 'rename', fields: { displayName }, what: 'Rename the person' });
  }

  givenTheRole(role: string): ChangeAPerson {
    return ChangeAPerson.of(this.who, { path: 'role', fields: { role }, what: `Make the person a ${role}` });
  }

  switchedOff(): ChangeAPerson {
    return ChangeAPerson.of(this.who, { path: 'deactivate', fields: {}, what: 'Switch the person off' });
  }

  switchedOn(): ChangeAPerson {
    return ChangeAPerson.of(this.who, { path: 'reactivate', fields: {}, what: 'Switch the person on again' });
  }
}
