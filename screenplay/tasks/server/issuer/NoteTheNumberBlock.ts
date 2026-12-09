/**
 * @fileoverview NoteTheNumberBlock: remember the block size of one computer as it is now, so a test can put it
 * back (PutTheNumberBlockBack) and compare against it.
 * @module tasks/server/issuer/NoteTheNumberBlock
 * @category Tasks
 */
import type { ServerAnswer } from '../../../abilities/CallAPI';
import type { Actor } from '../../../core/Actor';
import type { Task } from '../../../core/Task';
import { MEMORY } from '../../../support/memory';
import { ReadTheNumberBlocks } from './ReadTheNumberBlocks';

/** The block size of each computer noted so far, by device id. */
export type NotedBlocks = Record<string, unknown>;

export class NoteTheNumberBlock implements Task {
  private constructor(private readonly deviceId: string) {}

  /** The block size of the computer with this device id. */
  static ofComputer(deviceId: string): NoteTheNumberBlock {
    return new NoteTheNumberBlock(deviceId);
  }

  getStepName(): string {
    return 'Note the number block of the computer';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(ReadTheNumberBlocks.now());
    const { body } = actor.mustRecall<ServerAnswer>(MEMORY.theAnswer);
    const row = (body.devices as Record<string, any>[] | undefined)?.find((r) => r.deviceId === this.deviceId);
    const noted: NotedBlocks = { ...actor.recalls<NotedBlocks>(MEMORY.blockSizeAtTheStart), [this.deviceId]: row?.blockSize };
    actor.remember(MEMORY.blockSizeAtTheStart, noted);
  }
}
