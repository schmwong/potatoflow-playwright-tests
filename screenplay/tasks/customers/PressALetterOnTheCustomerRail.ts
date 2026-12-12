/**
 * @fileoverview PressALetterOnTheCustomerRail: jump to a letter of the A to Z rail of the Customers list: the stops are the rail's keyboard buttons, so the stop gets the focus and Enter is pressed (contract 5.2h).
 * @module tasks/customers/PressALetterOnTheCustomerRail
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Focus } from '../../interactions/Focus';
import { Press } from '../../interactions/Press';
import { railStopFor } from '../../ui/locators/customers';

export class PressALetterOnTheCustomerRail implements Task {
  private constructor(private readonly letter: string) {}

  /** `letter` is `A` to `Z`, or `#`. */
  static for(letter: string): PressALetterOnTheCustomerRail {
    return new PressALetterOnTheCustomerRail(letter);
  }

  getStepName(): string {
    return 'Jump to a letter on the Customers rail';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(Focus.on(railStopFor(this.letter), `the ${this.letter} stop of the rail`), Press.key('Enter'));
  }
}
