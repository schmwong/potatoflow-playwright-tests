/**
 * @fileoverview IsShown: is a target on the screen right now? A data question for a task that must choose its next step.
 * @module questions/common/IsShown
 * @category Questions
 *
 * It does not wait and does not assert. To assert, use `CheckElement.of(target).isShown()` in a question; to wait, use
 * the `WaitFor` interaction.
 *
 * @example if (await actor.asks(IsShown.of(SetupLocators.problem))) { ... }
 */
import type { Actor } from '../../core/Actor';
import type { Question } from '../../core/Question';
import type { Target } from '../../core/Target';
import { BrowseTheWeb } from '../../abilities/BrowseTheWeb';

export class IsShown {
  static of(target: Target): Question<boolean> {
    return {
      getStepName: () => 'See whether an element is on the screen',
      answeredBy: (actor: Actor) => target(actor.abilityTo(BrowseTheWeb).getPage()).first().isVisible(),
    };
  }
}
