/**
 * @fileoverview SaveTheLetterhead: the account admin saves the business letterhead. Without one no paper shows (only the
 * notice that it is not set up), so a test that reads a printed paper has this done first. Saving the same words again
 * changes nothing, so every such test can start with it.
 * @module tasks/letterhead/SaveTheLetterhead
 * @category Tasks
 *
 * The letterhead stays for the rest of the run (there is no reset). Tests that need none run in an earlier project.
 *
 * @example await actor.attemptsTo(SaveTheLetterhead.named('E2E Letterhead Co'));
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { Fill } from '../../interactions/Fill';
import { WaitFor } from '../../interactions/WaitFor';
import { LetterheadLocators } from '../../ui/locators/papers';
import { OpenTheApp } from '../navigation/OpenTheApp';

export class SaveTheLetterhead implements Task {
  private constructor(private readonly businessName: string) {}

  static named(businessName: string): SaveTheLetterhead {
    return new SaveTheLetterhead(businessName);
  }

  getStepName(): string {
    return 'Save the letterhead';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(
      OpenTheApp.now(),
      Click.on(LetterheadLocators.open, 'Letterhead'),
      Fill.field(LetterheadLocators.businessName, 'the business name').with(this.businessName),
      Fill.field(LetterheadLocators.address, 'the address').with('1 Letterhead Road'),
      Click.on(LetterheadLocators.save, 'Save'),
      WaitFor.shown(LetterheadLocators.saved, 'the letterhead to be saved'),
    );
  }
}
