/**
 * @fileoverview PutTheNumberBlockBack: set each block size back to what NoteTheNumberBlock remembered, if it
 * remembered anything. Used in `test.afterEach`.
 * @module tasks/server/issuer/PutTheNumberBlockBack
 * @category Tasks
 */
import type { Actor } from '../../../core/Actor';
import type { Task } from '../../../core/Task';
import { MEMORY } from '../../../support/memory';
import type { NotedBlocks } from './NoteTheNumberBlock';
import { SetTheNumberBlock } from './SetTheNumberBlock';

export class PutTheNumberBlockBack implements Task {
  static now(): PutTheNumberBlockBack {
    return new PutTheNumberBlockBack();
  }

  getStepName(): string {
    return 'Put the number blocks back';
  }

  async performAs(actor: Actor): Promise<void> {
    const noted = actor.recalls<NotedBlocks>(MEMORY.blockSizeAtTheStart) ?? {};
    for (const [deviceId, blockSize] of Object.entries(noted)) {
      if (blockSize !== undefined) await actor.attemptsTo(SetTheNumberBlock.ofComputer(deviceId).to(blockSize));
    }
  }
}
