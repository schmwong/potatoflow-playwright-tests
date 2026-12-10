/**
 * @fileoverview Integration: the browser's local database across tabs and through the first catch-up.
 * @category Integration Tests
 *
 * Paired with the application change on the branch `fix/db-worker-opfs-lock-and-zero-state`.
 *
 * - A second tab of a browser cannot open the local database while the first tab has it (contract section 3, "OPFS
 *   lock"); it shows `startup-failed` with the product's Retry (contract 5.5, "Opening the app"). Once the first tab
 *   is closed, Retry opens the app.
 * - Through the first catch-up the first screen's totals grow (contract changelog 2026-11-28). Leaving the first screen
 *   for Delivery orders and coming Back mid-way never shows them smaller, or 0.
 * - Why the second tab was refused (`data-reason="in-use"` and its words) is not in the contract yet: that test is
 *   `test.fixme` until the contract has it.
 *
 * Each test signs in a browser of its own (`freshBrowser`), so the worker's shared pages never get a second tab or
 * leave the first screen mid-sync. Enrolment and, in the seven-year world, the first catch-up take time.
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { given, then, when } from '../../../screenplay/bdd/BddHelpers';
import { CloseTheTab } from '../../../screenplay/interactions/CloseTheTab';
import { RecordTheNumbers } from '../../../screenplay/interactions/RecordTheNumbers';
import { TheFirstScreenTotals } from '../../../screenplay/questions/local-database/TheFirstScreenTotals';
import { TheLoadingScreen } from '../../../screenplay/questions/local-database/TheLoadingScreen';
import { MEMORY } from '../../../screenplay/support/memory';
import { OpenTheAppWhileAnotherTabHasIt } from '../../../screenplay/tasks/local-database/OpenTheAppWhileAnotherTabHasIt';
import { PressRetryOnTheLoadingScreen } from '../../../screenplay/tasks/local-database/PressRetryOnTheLoadingScreen';
import { VisitTheOrdersAndComeBack } from '../../../screenplay/tasks/local-database/VisitTheOrdersAndComeBack';
import { FIRST_SCREEN_TOTAL_IDS } from '../../../screenplay/ui/locators/enrolment';

/** Enrolment can wait for the pairing limit to ease, and the seven-year world's first catch-up takes minutes. */
const ENROL_AND_CATCH_UP_MS = 420_000;

const IN_USE_NOT_IN_CONTRACT =
  'Waits for the contract: which element carries data-reason="in-use" when another tab has the local database, its words, ' +
  'and how long the app tries by itself before it shows Retry. Asked for on the paired branch fix/db-worker-opfs-lock-and-zero-state.';

test.describe('The local database across tabs and through the first catch-up', { tag: ['@integration', '@needs-identity', '@app'] }, () => {
  test('a second tab opens the app with Retry once the first tab is closed', async ({ freshBrowser }) => {
    test.setTimeout(ENROL_AND_CATCH_UP_MS);
    const firstTab = await freshBrowser.ofTheManager();
    const secondTab = await freshBrowser.secondTabOf(firstTab);
    await given(secondTab).wasAbleTo(OpenTheAppWhileAnotherTabHasIt.now());
    await given(firstTab).wasAbleTo(CloseTheTab.now());
    await when(secondTab).performs(PressRetryOnTheLoadingScreen.now());
    await then(secondTab).shouldSee(TheLoadingScreen.gaveWayToThePicker());
  });

  test.fixme(
    'a second tab says the app is open in another tab',
    { tag: '@pending', annotation: { type: 'waits for the contract', description: IN_USE_NOT_IN_CONTRACT } },
    async () => {
      // Given the manager's browser has the app open in one tab
      // When the manager opens the app in a second tab of the same browser
      // Then the second tab says the app is open in another tab (data-reason="in-use"), with Retry, and not a connection problem
    },
  );

  test('the first screen totals never fall back while the person leaves and returns during the first catch-up', async ({ freshBrowser }) => {
    test.setTimeout(ENROL_AND_CATCH_UP_MS);
    const manager = await freshBrowser.ofTheManager({ leaveTheFirstCatchUpRunning: true });
    await given(manager).wasAbleTo(RecordTheNumbers.of(Object.values(FIRST_SCREEN_TOTAL_IDS), 'the first screen totals'));
    await when(manager).performs(VisitTheOrdersAndComeBack.thenWaitForTheCatchUp());
    test.info().annotations.push({
      type: 'timing',
      description: manager.recalls<boolean>(MEMORY.leftDuringTheCatchUp)
        ? 'The first screen was left while the sync line still read "Syncing…".'
        : 'The first catch-up had already finished when the first screen was left (expected in the small world).',
    });
    await then(manager).shouldSee(TheFirstScreenTotals.neverFellBackAndSettled());
  });
});
