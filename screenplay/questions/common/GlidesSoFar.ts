/**
 * @fileoverview GlidesSoFar: data question, how many animations the page has started since it loaded (counted by
 * the page instrument in BrowseTheWeb). A card gliding to the gathered group is one.
 * @module questions/common/GlidesSoFar
 * @category Questions
 */
import type { Actor } from '../../core/Actor';
import type { Question } from '../../core/Question';
import { BrowseTheWeb } from '../../abilities/BrowseTheWeb';

export class GlidesSoFar {
  static count(): Question<number> {
    return {
      getStepName: () => 'Count the animations started so far',
      answeredBy: async (actor: Actor) => (await actor.abilityTo(BrowseTheWeb).readInstrument()).glides,
    };
  }
}
