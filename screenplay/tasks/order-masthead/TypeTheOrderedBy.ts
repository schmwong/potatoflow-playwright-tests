/**
 * @fileoverview Turn "Same as Billed To" off and type who is to print under Ordered By.
 * @module tasks/order-masthead/TypeTheOrderedBy
 *
 * For a new order, where "Same as Billed To" starts on.
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { Fill } from '../../interactions/Fill';
import { OrderMastheadLocators as O } from '../../ui/locators/order-masthead';

export class TypeTheOrderedBy implements Task {
  private constructor(private readonly words: string) {}

  static words(words: string): TypeTheOrderedBy {
    return new TypeTheOrderedBy(words);
  }

  getStepName(): string {
    return 'Turn off Same as Billed To and type the names under Ordered By';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(Click.on(O.orderedBySame, 'Same as Billed To'), Fill.field(O.orderedByText, 'the Ordered By names').with(this.words));
  }
}
