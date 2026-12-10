/**
 * @fileoverview SetupCode: the two-digit number the set-up screen shows while a pairing window is open.
 * @module questions/enrolment/SetupCode
 * @category Questions
 *
 * A data question: it waits until `setup-code` holds two digits and nothing else, then answers them. The number is
 * handed straight to `POST /approve` and is not printed.
 *
 * @example const code = await actor.asks(SetupCode.shown());
 */
import type { Actor } from '../../core/Actor';
import type { Question } from '../../core/Question';
import { BrowseTheWeb } from '../../abilities/BrowseTheWeb';
import { SetupLocators } from '../../ui/locators/enrolment';

const ARRIVES_WITHIN_MS = 15_000;

export class SetupCode {
  static shown(): Question<string> {
    return {
      getStepName: () => 'Read the number on the set-up screen',
      answeredBy: async (actor: Actor) => {
        const code = SetupLocators.twoDigitCode(actor.abilityTo(BrowseTheWeb).getPage());
        await code.waitFor({ state: 'visible', timeout: ARRIVES_WITHIN_MS });
        return (await code.innerText()).trim();
      },
    };
  }
}
