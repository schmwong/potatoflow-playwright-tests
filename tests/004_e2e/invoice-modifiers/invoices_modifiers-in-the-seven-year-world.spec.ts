/**
 * @fileoverview End to end: the seven-year UAT world holds three invoices that carry discounts and surcharges (contract 5.2l,
 * 2026-12-25 (a)): the newest draft with at least three orders (lines typed, not issued), the newest issued invoice that is unpaid, and
 * the newest paid invoice with at least two orders (one of its lines is $0.00, which the paper leaves out). Their papers draw the lines
 * and a total that is the one on the screen. The seven-year world has its own letterhead, so no paper needs one saved first.
 * @category E2E Tests
 *
 * Paired with the application change on the branch `feat/do-discounts-and-surcharges-paper-history-seed`.
 *
 * These tests run only on the seven-year world (`npm run e2e:serve:uat`, which seeds it freshly: a world made before this change has no
 * such invoices) and are skipped on the small fixed world, which has none. The invoices are found in the list by their state, the
 * number of orders on the card, the seeded customer they are billed to and the lines on their paper, never by an id ("the newest" of the
 * contract is not always the first card, which is ordered by the dates of the orders). The names and the fixed amounts are the contract's; an amount that is a percentage of
 * what the seed made is checked by its shape, not by its figure. The draft's four rows are compared in any order across its orders: the
 * contract names the lines "in turn" and the paper lists the orders by their dates. Nothing in the seeded world is changed.
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { then, when } from '../../../screenplay/bdd/BddHelpers';
import { ThePaperModifiers } from '../../../screenplay/questions/invoice-modifiers/ThePaperModifiers';
import { ANY_DISCOUNT_AMOUNT, ANY_SURCHARGE_AMOUNT, type PaperLine } from '../../../screenplay/support/paper-words';
import { OpenTheSeededInvoice } from '../../../screenplay/tasks/invoices/OpenTheSeededInvoice';
import { seedWorld } from '../../support/env';
import { seededCustomerNames } from '../../support/seed';

const discount = (label: string, amount: PaperLine['amount']): PaperLine => ({ kind: 'discount', label, amount });
const surcharge = (label: string, amount: PaperLine['amount']): PaperLine => ({ kind: 'surcharge', label, amount });

test.describe('Discounts and surcharges on the invoices of the seven-year world', { tag: ['@e2e', '@needs-identity', '@invoices'] }, () => {
  // The seven-year world is busy (about 1,400 orders on the computer), and its invoice list takes a while to fill.
  test.slow();

  test.beforeEach(() => {
    test.skip(seedWorld() !== 'uat', 'Only the seven-year world seeds invoices with discounts and surcharges; the small fixed world has none.');
  });

  test('the newest draft with three orders has its typed lines on the paper, and a $0.00 line is left off', async ({ manager }) => {
    await when(manager).performs(OpenTheSeededInvoice.carryingLines({ state: 'DRAFT', orders: 3, billedTo: seededCustomerNames() }));
    await then(manager)
      .shouldSee(
        ThePaperModifiers.drawsTheRowsInAnyOrder([
          discount('Early payment (5%)', ANY_DISCOUNT_AMOUNT),
          discount('Regular customer', '-$5.00'),
          surcharge('After-hours delivery', '$12.00'),
          surcharge('Rush order (7.5%)', ANY_SURCHARGE_AMOUNT),
        ]),
      )
      .and(ThePaperModifiers.totalAgreesWithTheScreen());
  });

  test('the newest issued invoice that is unpaid has its two lines on the paper', async ({ manager }) => {
    await when(manager).performs(OpenTheSeededInvoice.carryingLines({ state: 'ISSUED', orders: 1, billedTo: seededCustomerNames() }));
    await then(manager)
      .shouldSee(ThePaperModifiers.drawsTheRows([discount('Anniversary (10%)', ANY_DISCOUNT_AMOUNT), surcharge('Weekend delivery (5%)', ANY_SURCHARGE_AMOUNT)]))
      .and(ThePaperModifiers.totalAgreesWithTheScreen());
  });

  test('the newest paid invoice with two orders has its lines on the paper, and the $0.00 discount is left off', async ({ manager }) => {
    await when(manager).performs(OpenTheSeededInvoice.carryingLines({ state: 'PAID', orders: 2, billedTo: seededCustomerNames() }));
    await then(manager)
      .shouldSee(ThePaperModifiers.drawsTheRows([discount('Volume (2.5%)', ANY_DISCOUNT_AMOUNT), surcharge('Special packaging', '$8.50')]))
      .and(ThePaperModifiers.totalAgreesWithTheScreen());
  });
});
