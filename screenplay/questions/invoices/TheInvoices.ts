/**
 * @fileoverview TheInvoices: Questions about the invoice list and an open invoice: where each invoice sits, that
 * a number never changes, and that a note does not repeat its badge (contract 2026-12-09 (a), 2026-12-10 (d)).
 * @module questions/invoices/TheInvoices
 * @category Questions
 */
import { CheckElement } from '../../checks/CheckElement';
import { CheckText } from '../../checks/CheckText';
import { Observation } from '../common/Observation';
import type { Customer } from '../../support/data/customers';
import { MEMORY } from '../../support/memory';
import { InvoiceLocators, InvoicesLocators, invoiceCardsBilledTo, invoiceTitleOf } from '../../ui/locators/invoices';

export type Bucket = 'Unpaid' | 'Voided' | 'Paid' | 'Not Issued';

const SLUG: Record<Bucket, string> = { Unpaid: 'unpaid', Voided: 'voided', Paid: 'paid', 'Not Issued': 'not-issued' };

export const TheInvoices = {
  /** The customer has this many draft invoices, none with a number yet. */
  ofTheCustomer: (customer: Customer) => ({
    hasDrafts: (count: number) =>
      Observation.that(`the customer has ${count} draft invoice(s) with no number yet`, (actor) => {
        const drafts = invoiceCardsBilledTo(customer.name, 'DRAFT');
        return actor.checks(
          CheckElement.of(drafts, 'the draft invoices of the customer').hasCount(count),
          CheckText.of(invoiceTitleOf(drafts), 'the title of a draft invoice').everyIs('Draft invoice'),
        );
      }),

    /** The customer has no draft invoice on the list at all. */
    hasNoDraft: () =>
      Observation.that('the customer has no draft invoice on the list', (actor) =>
        actor.checks(CheckElement.of(invoiceCardsBilledTo(customer.name, 'DRAFT'), 'the draft invoices of the customer').hasCount(0)),
      ),

    hasAnIssuedInvoiceWithANumber: () =>
      Observation.that('the customer has an issued invoice with a number', (actor) => {
        const issued = invoiceCardsBilledTo(customer.name, 'ISSUED');
        return actor.checks(
          CheckElement.of(issued, 'the issued invoices of the customer').hasCount(1),
          CheckText.of(invoiceTitleOf(issued), 'the title of the issued invoice').matches(/^INV-\d{6}$/),
        );
      }),

    /** The issued invoice has the number the actor noted: a number never changes. */
    hasAnIssuedInvoiceWithTheNotedNumber: () =>
      Observation.that('the customer has an issued invoice with the number noted', (actor) => {
        const issued = invoiceCardsBilledTo(customer.name, 'ISSUED');
        return actor.checks(
          CheckElement.of(issued, 'the issued invoices of the customer').hasCount(1),
          CheckText.of(invoiceTitleOf(issued), 'the title of the issued invoice').isTheNoted(MEMORY.invoiceNumber),
        );
      }),
  }),

  /** The invoice list is on the screen (Back from an invoice landed here). */
  isBackOnTheList: () =>
    Observation.that('the invoice list is on the screen', (actor) =>
      actor.checks(CheckElement.of(InvoicesLocators.list, 'the invoice list').isShown()),
    ),

  /** The list has an invoice card billed to this customer (others may be there too). */
  listsAnInvoiceOf: (customer: Customer) =>
    Observation.that('the list has an invoice of the customer searched for', (actor) =>
      actor.checks(CheckElement.of(invoiceCardsBilledTo(customer.name), `an invoice card of ${customer.name}`).isShown()),
    ),

  /** The open invoice is in this bucket. */
  isInTheBucket: (bucket: Bucket) =>
    Observation.that(`the invoice is in the ${bucket} bucket`, (actor) =>
      actor.checks(CheckElement.of(InvoiceLocators.bucket, 'the invoice bucket').hasAttribute('data-bucket', SLUG[bucket])),
    ),

  /** The voided invoice says it was restored: Undo voided makes a new draft and leaves the voided one as it was. */
  saysItWasRestoredAsANewDraft: () =>
    Observation.that('the voided invoice says it was restored as a new draft', (actor) =>
      actor.checks(
        CheckElement.of(InvoiceLocators.restoredTo, 'the restored note').isShown(),
        CheckElement.of(InvoiceLocators.bucket, 'the invoice bucket').hasAttribute('data-bucket', SLUG.Voided),
      ),
    ),

  /** No invoice card carries a note that repeats its badge (`Edit in progress`, `Changes to INV-…` are fine). */
  carryNoNoteThatRepeatsTheirBadge: () =>
    Observation.that('no invoice card carries a note that repeats its badge', (actor) =>
      actor.checks(
        CheckElement.of(InvoicesLocators.cards, 'an invoice card').isShown(),
        CheckText.of(InvoicesLocators.note, 'the notes on the invoice cards').noMatchFits(/^(Draft|Issued|Unpaid|Paid|Voided|Not Issued)(\s·\s.+)?$/),
      ),
    ),
};
