/**
 * @fileoverview Integration scenarios that wait for something the contract does not give yet.
 * @category Integration Tests
 *
 * Each is written in business words so it can be turned into a real test the day the missing piece exists. They are
 * `test.fixme`, so they are counted as skipped, never as passed, and carry the reason as an annotation. Nothing here
 * runs; no task or question exists for them yet.
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';

const NO_LINE_IDS =
  'The contract does not name the boxes of a draft invoice\'s lines in Edit mode (it lists only "+ Add an item" and Save), so a test cannot find them. ' +
  'Ask for the ids to be added to docs/contract/e2e-contract.md.';
const NO_SEVEN_YEARS =
  "A contract run seeds four orders in one period. The seven-year world is the app's local UAT world, which is not available to a run (contract 5.5.10). " +
  'Ask for a seed that spans years.';

test.describe('Waiting for the contract', { tag: ['@integration', '@needs-identity', '@pending'] }, () => {
  test.fixme(
    'an inline invoice edit shows on the linked delivery order at once',
    { annotation: { type: 'blocked', description: NO_LINE_IDS } },
    async () => {
      // Given a manager has submitted 1 order for a customer
      // When the manager changes the quantity of the first line in the Edit mode of that customer's draft invoice
      // Then the delivery order shows the new quantity and no unsaved change
    },
  );

  test.fixme(
    'the scrubber jumps across seven years of unloaded orders',
    { annotation: { type: 'blocked', description: NO_SEVEN_YEARS } },
    async () => {
      // Given the world holds orders in each of the last seven years
      // When the manager drags the order timeline to its oldest year and lets go
      // Then the list is read from that year and Back to latest is shown
    },
  );
});
