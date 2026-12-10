/**
 * @fileoverview ChooseTheInvoiceComputer: the account admin chooses which computer issues invoices.
 * @module tasks/server/issuer/ChooseTheInvoiceComputer
 * @category Tasks
 */
import type { Actor } from '../../../core/Actor';
import type { Task } from '../../../core/Task';
import { ROUTES } from '../../../../tests/support/routes';
import type { Person } from '../../../../tests/support/people';
import { CallTheServer } from '../CallTheServer';

export class ChooseTheInvoiceComputer implements Task {
  private constructor(
    private readonly userId: string,
    private readonly deviceId: string,
  ) {}

  /** This person's own computer. */
  static of(person: Person): ChooseTheInvoiceComputer {
    return new ChooseTheInvoiceComputer(person.personId, person.deviceId);
  }

  /** This person with a computer that is not theirs (or does not exist). */
  static ofPersonWithDevice(person: Person, deviceId: string): ChooseTheInvoiceComputer {
    return new ChooseTheInvoiceComputer(person.personId, deviceId);
  }

  getStepName(): string {
    return 'Choose the invoice computer';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(CallTheServer.post(ROUTES.assign, { targetUserId: this.userId, targetDeviceId: this.deviceId }));
  }
}
