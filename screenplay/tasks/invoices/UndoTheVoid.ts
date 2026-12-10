/**
 * @fileoverview UndoTheVoid: undo a voided invoice and confirm. The voided invoice stays voided; a new draft with its orders
 * is made, which is issued under the same number (contract 2026-12-06 (c), 2026-12-07 (a)).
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
