/**
 * @fileoverview TextOf: data question, the words of a target as a person reads them.
 * @module questions/common/TextOf
 * @category Questions
 *
 * Returns the value; never prints it. Words read here must not be put in a report title.
 */
import type { Actor } from '../../core/Actor';
import type { Question } from '../../core/Question';
import type { Target } from '../../core/Target';
import { BrowseTheWeb } from '../../abilities/BrowseTheWeb';

export class TextOf {
  static first(target: Target): Question<string> {
    return {
      getStepName: () => 'Read the words of an element',
      answeredBy: (actor: Actor) => target(actor.abilityTo(BrowseTheWeb).getPage()).first().innerText(),
    };
  }

  static every(target: Target): Question<string[]> {
    return {
      getStepName: () => 'Read the words of every match',
      answeredBy: (actor: Actor) => target(actor.abilityTo(BrowseTheWeb).getPage()).allInnerTexts(),
    };
  }
}
