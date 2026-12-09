/**
 * @fileoverview AskTheBrowserForMotion: set the browser's motion preference (normal or reduced) before the lists open.
 * @module tasks/view/AskTheBrowserForMotion
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Interaction } from '../../core/Interaction';
import type { Task } from '../../core/Task';
import { EmulateMotion } from '../../interactions/EmulateMotion';

export class AskTheBrowserForMotion implements Task {
  private constructor(
    private readonly emulation: Interaction,
    private readonly name: string,
  ) {}

  static normal(): AskTheBrowserForMotion {
    return new AskTheBrowserForMotion(EmulateMotion.normal(), 'normal');
  }
  static reduced(): AskTheBrowserForMotion {
    return new AskTheBrowserForMotion(EmulateMotion.reduced(), 'reduced');
  }

  getStepName(): string {
    return `Ask the browser for ${this.name} motion`;
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(this.emulation);
  }
}
