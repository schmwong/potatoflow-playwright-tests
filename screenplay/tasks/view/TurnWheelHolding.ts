/**
 * @fileoverview TurnWheelHolding: task, turn the wheel over a target while a key is held.
 * @module tasks/view/TurnWheelHolding
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Target } from '../../core/Target';
import type { Task } from '../../core/Task';
import { Hover } from '../../interactions/Hover';
import { Press } from '../../interactions/Press';
import { TurnWheel } from '../../interactions/TurnWheel';

export class TurnWheelHolding implements Task {
  private constructor(
    private readonly key: string,
    private readonly target: Target,
    private readonly what: string,
    private readonly deltaY: number,
  ) {}

  static key(key: string) {
    return { over: (target: Target, what: string, deltaY = -240): TurnWheelHolding => new TurnWheelHolding(key, target, what, deltaY) };
  }

  getStepName(): string {
    return `Turn the wheel over ${this.what} holding ${this.key}`;
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(Hover.over(this.target, this.what), Press.holdingDown(this.key), TurnWheel.by(this.deltaY), Press.lettingGo(this.key));
  }
}
