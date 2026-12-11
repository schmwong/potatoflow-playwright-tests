/**
 * @fileoverview ThePrintedInvoice: Questions about the printed invoice (`print-invoice`): the Bill To block, the customer's
 * name, address and phone as they were when the invoice was issued (contract 5.2e, 2026-12-11 (h)).
 * @module questions/papers/ThePrintedInvoice
 * @category Questions
 */
import { CheckElement } from '../../checks/CheckElement';
import { Observation } from '../common/Observation';
import { anywhere } from '../../support/words';
import { InvoiceScreenLocators, PrintedInvoiceLocators as P } from '../../ui/locators/papers';

export interface BillToDetails {
  name: string;
  phone: string;
  address: string;
}

export const ThePrintedInvoice = {
  /** Bill To reads this name, phone and address. */
  billsTo: (customer: BillToDetails) =>
    Observation.that(`the printed invoice bills ${customer.name}`, (actor) =>
      actor.checks(
        CheckElement.of(P.billTo, 'Bill To').hasText(customer.name),
        CheckElement.of(P.billTo, 'Bill To').hasText(customer.phone),
        CheckElement.of(P.billTo, 'Bill To').hasText(customer.address),
      ),
    ),

  /** Bill To reads none of this name, phone and address. */
  doesNotBill: (customer: BillToDetails) =>
    Observation.that(`the printed invoice does not bill ${customer.name}`, (actor) =>
      actor.checks(
        CheckElement.of(P.billTo, 'Bill To').doesNotShow(anywhere(customer.name)),
        CheckElement.of(P.billTo, 'Bill To').doesNotShow(anywhere(customer.phone)),
        CheckElement.of(P.billTo, 'Bill To').doesNotShow(anywhere(customer.address)),
      ),
    ),

  /** The invoice screen (not the paper) is billed to this name. */
  screenIsBilledTo: (name: string) =>
    Observation.that(`the invoice screen is billed to ${name}`, (actor) => actor.checks(CheckElement.of(InvoiceScreenLocators.billedTo, 'the invoice screen Billed To').hasText(name))),
};
