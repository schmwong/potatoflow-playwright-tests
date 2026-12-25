/**
 * @fileoverview ThePaperModifiers: Questions about the discounts and surcharges drawn on the invoice paper (`invoice-paper`) and
 * about the total under them (contract 5.2l, 2026-12-25 (a)).
 * @module questions/invoice-modifiers/ThePaperModifiers
 * @category Questions
 *
 * The rows are read in page order: for each order, under its items, the discounts first and then the surcharges, each in the order
 * they were added. A line that comes to $0.00 has no row.
 */
import { expect } from '@playwright/test';
import { CheckElement } from '../../checks/CheckElement';
import { CheckText } from '../../checks/CheckText';
import { BrowseTheWeb } from '../../abilities/BrowseTheWeb';
import { looselySpaced } from '../../support/words';
import { paperTotalWords, type PaperLine } from '../../support/paper-words';
import { IssuedInvoiceLocators } from '../../ui/locators/invoices';
import { PaperModifierLocators as P } from '../../ui/locators/invoice-paper-modifiers';
import { Observation } from '../common/Observation';

export const ThePaperModifiers = {
  /** The paper draws exactly these rows: their kinds, their names with the percent in brackets, and their amounts. */
  drawsTheRows: (lines: PaperLine[]) =>
    Observation.that(`the paper draws ${lines.length} row(s) of discounts and surcharges: ${lines.map((line) => line.label).join('; ')}`, (actor) =>
      actor.checks(
        CheckElement.of(P.row, 'the rows of discounts and surcharges').hasCount(lines.length),
        CheckElement.of(P.row, 'the rows of discounts and surcharges').haveAttributes(
          'data-kind',
          lines.map((line) => line.kind),
        ),
        CheckText.of(P.label, 'the names of the rows').areExactly(lines.map((line) => line.label)),
        CheckText.of(P.amount, 'the amounts of the rows').areExactly(lines.map((line) => line.amount)),
      ),
    ),

  /**
   * The paper draws exactly these rows, in any order across the orders (a row under its own order is still after the items of that
   * order, discounts first; which order comes first is not what is being looked at): each wanted line is matched by its kind, its name
   * and its amount to a different row, and no other row is drawn.
   */
  drawsTheRowsInAnyOrder: (lines: PaperLine[]) =>
    Observation.that(`the paper draws ${lines.length} row(s) of discounts and surcharges, in any order: ${lines.map((line) => line.label).join('; ')}`, async (actor) => {
      const rows = P.row(actor.abilityTo(BrowseTheWeb).getPage());
      await expect
        .poll(
          async () => {
            const found = await rows.evaluateAll((nodes) =>
              nodes.map((node) => [
                node.getAttribute('data-kind') ?? '',
                (node.querySelector('[data-testid="invoice-paper-modifier-label"]') as HTMLElement | null)?.innerText.trim() ?? '',
                (node.querySelector('[data-testid="invoice-paper-modifier-amount"]') as HTMLElement | null)?.innerText.trim() ?? '',
              ]),
            );
            const unused = [...found];
            const matched = lines.every((line) => {
              const at = unused.findIndex(([kind, label, amount]) => kind === line.kind && label === line.label && (line.amount instanceof RegExp ? line.amount.test(amount ?? '') : amount === line.amount));
              if (at < 0) return false;
              unused.splice(at, 1);
              return true;
            });
            return matched && unused.length === 0;
          },
          { message: 'Expected the paper to draw the rows of discounts and surcharges wanted, and no other' },
        )
        .toBe(true);
    }),

  /** The total on the paper reads this figure. */
  totalReads: (dollars: string) =>
    Observation.that(`the total on the paper reads ${dollars}`, (actor) =>
      actor.checks(CheckElement.of(P.total, 'the total on the paper').hasText(looselySpaced(paperTotalWords(dollars)))),
    ),

  /** The total on the paper is the figure the invoice screen shows under it (draft, issued or paid). */
  totalAgreesWithTheScreen: () =>
    Observation.that('the total on the paper is the total on the invoice screen', async (actor) => {
      const screen = (await IssuedInvoiceLocators.total(actor.abilityTo(BrowseTheWeb).getPage()).first().innerText()).trim();
      await actor.checks(CheckElement.of(P.total, 'the total on the paper').hasText(looselySpaced(screen)));
    }),
};
