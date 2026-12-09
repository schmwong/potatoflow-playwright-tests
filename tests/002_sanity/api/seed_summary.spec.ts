/**
 * @fileoverview Sanity: the seeded world is what the contract says (contract section 3, the seed summary file).
 * The ids and numbers are read from the summary, never written in a test.
 * @category Sanity Tests
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { then, when } from '../../../screenplay/bdd/BddHelpers';
import { TheSeed } from '../../../screenplay/questions/server/TheSeed';
import { ReadTheSeedSummary } from '../../../screenplay/tasks/server/seed/ReadTheSeedSummary';

test.describe('Seeded world (summary file)', { tag: ['@sanity', '@api', '@seed'] }, () => {
  test('the four documented people, with their roles and devices', async ({ apiActor }) => {
    const reader = apiActor(null);

    await when(reader).performs(ReadTheSeedSummary.now());

    await then(reader).shouldSee(TheSeed.holdsTheDocumentedPeople());
  });

  test('parties: two billed, two receivers, and a temple is never billed', async ({ apiActor }) => {
    const reader = apiActor(null);

    await when(reader).performs(ReadTheSeedSummary.now());

    await then(reader).shouldSee(TheSeed.holdsTheDocumentedParties());
  });

  test('delivery orders: who receives, who pays and which invoice holds each', async ({ apiActor }) => {
    const reader = apiActor(null);

    await when(reader).performs(ReadTheSeedSummary.now());

    await then(reader).shouldSee(TheSeed.holdsTheDocumentedOrders());
  });

  test('invoices: one ISSUED (billed to ACME) and one DRAFT (billed to BETA)', async ({ apiActor }) => {
    const reader = apiActor(null);

    await when(reader).performs(ReadTheSeedSummary.now());

    await then(reader).shouldSee(TheSeed.holdsTheDocumentedInvoices());
  });
});
