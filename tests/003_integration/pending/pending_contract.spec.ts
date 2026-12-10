/**
 * @fileoverview Integration scenarios not written yet. Both waited for the contract; since 2026-12-10 (e) neither does.
 * @category Integration Tests
 *
 * Each is written in business words so it can be turned into a real test. They are
 * `test.fixme`, so they are counted as skipped, never as passed, and carry the reason as an annotation. Nothing here
 * runs; no task or question exists for them yet.
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';

const LINE_IDS_NOW_EXIST =
  'Unblocked by contract 2026-12-10 (e): the draft invoice editor now has invoice-editor-quantity-<i> and its siblings (seen on the live ' +
  'screen on 2026-12-10). Not written yet: it needs tasks for the editor and a question on the order sheet.';
const SEVEN_YEARS_NOW_EXIST =
  'Unblocked by contract 2026-12-10 (e): a run can start on the seven-year world (npm run e2e:serve:uat) and orders-back-to-latest is listed. ' +
  'Not written yet: it needs a run on that world and a question on the oldest group shown.';

test.describe('Not written yet', { tag: ['@integration', '@needs-identity', '@pending'] }, () => {
  test.fixme(
    'an inline invoice edit shows on the linked delivery order at once',
    { annotation: { type: 'not written', description: LINE_IDS_NOW_EXIST } },
    async () => {
      // Given a manager has submitted 1 order for a customer
      // When the manager changes the quantity of the first line in the Edit mode of that customer's draft invoice
      // Then the delivery order shows the new quantity and no unsaved change
    },
  );

  test.fixme(
    'the scrubber jumps across seven years of unloaded orders',
    { annotation: { type: 'not written', description: SEVEN_YEARS_NOW_EXIST } },
    async () => {
      // Given the world holds orders in each of the last seven years
      // When the manager drags the order timeline to its oldest year and lets go
      // Then the list is read from that year and Back to latest is shown
    },
  );
});
