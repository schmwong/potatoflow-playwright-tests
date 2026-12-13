/**
 * @fileoverview OpenTheLetterheadEditor: the account admin opens the app and the Letterhead editor, and waits for its boxes.
 * @module tasks/letterhead/OpenTheLetterheadEditor
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { WaitFor } from '../../interactions/WaitFor';
import { LetterheadLocators } from '../../ui/locators/papers';
import { OpenTheApp } from '../navigation/OpenTheApp';

export class OpenTheLetterheadEditor implements Task {
  static now(): OpenTheLetterheadEditor {
    return new OpenTheLetterheadEditor();
  }

  getStepName(): string {
    return 'Open the Letterhead editor';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(
      OpenTheApp.now(),
      Click.on(LetterheadLocators.open, 'Letterhead'),
      WaitFor.shown(LetterheadLocators.businessName, 'the business name box'),
    );
  }
}
