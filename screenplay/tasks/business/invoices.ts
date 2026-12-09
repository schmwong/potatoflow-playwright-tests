/**
 * @fileoverview Business tasks on one invoice: issue it, void it, undo the void, mark it paid.
 * @module tasks/business/invoices
 *
 * Issue needs a connection and a letterhead is not required to issue. Void, Mark paid and Undo each ask
 * first in a dialog (contract 5.5.6); these tasks press the confirming button.
 */
import { MemoryKey } from '../../core/Actor';
import type { Task } from '../../core/types';
import { Click } from '../../interactions/Click';
import { TheText } from '../../questions/page';
import { InvoiceScreen } from '../../ui/targets';
import { doing, doingWith } from '../compose';

/** The invoice number as the screen showed it when it was last read (`INV-…`, or null for a draft). */
export const LAST_INVOICE_STATUS_TEXT = MemoryKey.of<string>('the status line of the last invoice read');

export const IssueTheInvoice = { now: (): Task => doing('issues the invoice', Click.on(InvoiceScreen.issue, 'Issue invoice')) };

export const VoidTheInvoice = {
  now: (): Task => doing('voids the invoice', Click.on(InvoiceScreen.void, 'Void invoice'), Click.on(InvoiceScreen.voidConfirm, 'Void invoice (confirm)')),
};

export const UndoTheVoid = {
  now: (): Task => doing('undoes the void', Click.on(InvoiceScreen.undoVoided, 'Undo voided'), Click.on(InvoiceScreen.undoConfirm, 'Undo voided (confirm)')),
};

export const MarkTheInvoicePaid = {
  now: (): Task => doing('marks the invoice paid', Click.on(InvoiceScreen.markPaid, 'Mark paid'), Click.on(InvoiceScreen.paidConfirm, 'Mark paid (confirm)')),
};

/** Read the invoice's status line and keep it, to compare after a later step. */
export const NoteTheInvoiceStatus = {
  now: (): Task =>
    doingWith('notes the status of the invoice', async (actor) => {
      actor.remember(LAST_INVOICE_STATUS_TEXT, (await actor.asks(TheText.of(InvoiceScreen.status))).trim());
    }),
};
