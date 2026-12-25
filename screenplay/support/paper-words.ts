/**
 * @fileoverview The words of the discounts and surcharges on the invoice paper and in an order's History (contract 5.2l,
 * 2026-12-25 (a)), written once.
 * @module support/paper-words
 *
 * The paper writes a discount with a plain hyphen ("-$1.80"); the screen writes the real minus U+2212 (see `modifier-words`). A test
 * matches each by its own character.
 */

/** One row of the paper: `kind` is the row's `data-kind`. */
export interface PaperLine {
  kind: 'discount' | 'surcharge';
  /** The name as typed, and "(5%)" after it for a percentage. */
  label: string;
  /** "-$1.80" for a discount, "$2.50" for a surcharge; a pattern where the amount depends on what the seed holds. */
  amount: string | RegExp;
}

/** A discount as the paper writes it: `paperDiscount('Early payment (5%)', '1.20')` is a row reading "-$1.20". */
export const paperDiscount = (label: string, dollars: string): PaperLine => ({ kind: 'discount', label, amount: `-$${dollars}` });

/** A surcharge as the paper writes it. */
export const paperSurcharge = (label: string, dollars: string): PaperLine => ({ kind: 'surcharge', label, amount: `$${dollars}` });

/** The amount of a discount row, whatever the figure (for a seeded line whose figure depends on the seed): "-$1,234.56". */
export const ANY_DISCOUNT_AMOUNT = /^-\$[\d,]+\.\d{2}$/;

/** The amount of a surcharge row, whatever the figure: "$1,234.56". */
export const ANY_SURCHARGE_AMOUNT = /^\$[\d,]+\.\d{2}$/;

/** A figure of the paper's total: "Total" and the figure, with any space or line break between them. */
export const paperTotalWords = (dollars: string): string => `Total ${dollars}`;

/** The sentences of an order's History for a line (contract 5.2l). `<name>` is the line's name. */
export const HISTORY_WORDS = {
  discountAdded: (name: string, figure: string): string => `Discount added: ${name}, ${figure}`,
  surchargeAdded: (name: string, figure: string): string => `Surcharge added: ${name}, ${figure}`,
  discountChanged: (name: string, from: string, to: string): string => `Discount changed: ${name}, ${from} to ${to}`,
  surchargeChanged: (name: string, from: string, to: string): string => `Surcharge changed: ${name}, ${from} to ${to}`,
  discountRemoved: (name: string): string => `Discount removed: ${name}`,
  surchargeRemoved: (name: string): string => `Surcharge removed: ${name}`,
} as const;

/** What the printed delivery order must show no trace of. */
export const TRACE_WORDS = /discount|surcharge/i;
