/**
 * @fileoverview SetTheNumberBlock: the account admin sets the block size of one computer's invoice numbers.
 * @module tasks/server/issuer/SetTheNumberBlock
 * @category Tasks
 */
import type { Actor } from '../../../core/Actor';
import type { Task } from '../../../core/Task';
import { ROUTES } from '../../../../tests/support/routes';
import { CallTheServer } from '../CallTheServer';

export class SetTheNumberBlock implements Task {
  private constructor(
    private readonly deviceId: string,
    private readonly blockSize: unknown,
  ) {}

  /** The computer with this device id, which may be one that is not paired. */
  static ofComputer(deviceId: string) {
    return {
      /** A size, which may be one the server does not allow. */
      to: (blockSize: unknown): SetTheNumberBlock => new SetTheNumberBlock(deviceId, blockSize),
    };
  }

  getStepName(): string {
    return 'Set the number block of a computer';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(CallTheServer.post(ROUTES.tiersSet, { targetDeviceId: this.deviceId, blockSize: this.blockSize }));
  }
}
