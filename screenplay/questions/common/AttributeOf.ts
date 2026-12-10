/**
 * @fileoverview AttributeOf: data question, an attribute of one target, or of every match in page order.
 * @module questions/common/AttributeOf
 * @category Questions
 */
import type { Actor } from '../../core/Actor';
import type { Question } from '../../core/Question';
import type { Target } from '../../core/Target';
import { BrowseTheWeb } from '../../abilities/BrowseTheWeb';

export class AttributeOf {
  static first(target: Target, name: string): Question<string | null> {
    return {
      getStepName: () => `Read ${name} of an element`,
      answeredBy: (actor: Actor) => target(actor.abilityTo(BrowseTheWeb).getPage()).first().getAttribute(name),
    };
  }

  /** The attribute of every match (null where a match has none). */
  static every(target: Target, name: string): Question<(string | null)[]> {
    return {
      getStepName: () => `Read ${name} of every match`,
      answeredBy: (actor: Actor) =>
        target(actor.abilityTo(BrowseTheWeb).getPage()).evaluateAll((nodes, attribute) => nodes.map((node) => node.getAttribute(attribute)), name),
    };
  }
}
