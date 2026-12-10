/**
 * @fileoverview DecideOnTheClaim: the account admin approves or turns down the waiting claim. A decision with no
 * answer in it is unreadable.
 * @module tasks/server/issuer/DecideOnTheClaim
 * @category Tasks
 */
import type { Actor } from '../../../core/Actor';
import type { Task } from '../../../core/Task';
import { ROUTES } from '../../../../tests/support/routes';
import { CallTheServer } from '../CallTheServer';

export class DecideOnTheClaim implements Task {
  private constructor(
    private readonly body: Record<string, unknown>,
    private readonly what: string,
  ) {}

  static approve(): DecideOnTheClaim {
    return new DecideOnTheClaim({ approve: true }, 'Approve the claim');
  }

  static turnDown(): DecideOnTheClaim {
    return new DecideOnTheClaim({ approve: false }, 'Turn the claim down');
  }

  /** A decision that says neither yes nor no. */
  static withoutAnAnswer(): DecideOnTheClaim {
    return new DecideOnTheClaim({}, 'Decide without an answer');
  }

  getStepName(): string {
    return this.what;
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(CallTheServer.post(ROUTES.decide, this.body));
  }
}
