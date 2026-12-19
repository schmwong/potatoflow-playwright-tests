/**
 * @fileoverview LetTheDraftKeepWhatWasTyped: wait out the short pause after which a draft invoice keeps what was typed in the boxes.
 * @module tasks/invoice-modifiers/LetTheDraftKeepWhatWasTyped
 * @category Tasks
 *
 * The draft keeps the lines about 800 ms after the last key (contract 5.2k). Pressing Issue writes them first, so a test that
 * issues needs no wait; one that leaves the draft and comes back does.
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Pause } from '../../interactions/Pause';

export class LetTheDraftKeepWhatWasTyped implements Task {
  static now(): LetTheDraftKeepWhatWasTyped {
    return new LetTheDraftKeepWhatWasTyped();
  }

  getStepName(): string {
    return 'Let the draft keep what was typed';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(Pause.for(2_000, 'the draft to keep what was typed (about 800 ms)'));
  }
}
