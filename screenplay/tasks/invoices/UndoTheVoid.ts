/**
 * @fileoverview UndoTheVoid: undo a voided invoice and confirm; it goes back to a draft that can be issued again.
 * @module tasks/invoices/UndoTheVoid
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { InvoiceLocators } from '../../ui/locators/invoices';
import { PressThenConfirm } from './PressThenConfirm';

export class UndoTheVoid implements Task {
  static now(): UndoTheVoid {
    return new UndoTheVoid();
  }

  getStepName(): string {
    return 'Undo the void';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(PressThenConfirm.for('Undo voided', InvoiceLocators.undoVoided, InvoiceLocators.undoConfirm));
  }
}
