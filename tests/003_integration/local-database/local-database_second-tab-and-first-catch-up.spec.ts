/**
 * @fileoverview Integration: the browser's local database across tabs and through the first catch-up.
 * @category Integration Tests
 *
 * Paired with the application change on the branch `fix/db-worker-opfs-lock-and-zero-state`.
 *
 * - A second tab of a browser cannot open the local records while the first tab has them. After the app's own tries it
 *   shows `startup-failed` with `data-reason="in-use"` on `startup-error`, the `in-use` words and Retry (contract
 *   section 3, "When the local records are in use", 2026-12-11 (c)). Retry says so again while the first tab is open,
 *   and opens the app once it is closed.
 * - Through the first catch-up the first screen's totals grow (contract changelog 2026-11-28). Leaving the first screen
 *   for Delivery orders and coming Back mid-way never shows them smaller, or 0.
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

test.describe('The local database across tabs and through the first catch-up', { tag: ['@integration', '@needs-identity', '@app'] }, () => {
  test('a second tab says the app is open in another tab', async ({ freshBrowser }) => {
    test.setTimeout(ENROL_AND_CATCH_UP_MS);
    const firstTab = await freshBrowser.ofTheManager();
    const secondTab = await freshBrowser.secondTabOf(firstTab);
    await when(secondTab).performs(OpenTheAppWhileAnotherTabHasIt.now());
    await then(secondTab).shouldSee(TheLoadingScreen.saysTheAppIsOpenInAnotherTab());
  });

  test('Retry in the second tab says so again while the first tab is still open', async ({ freshBrowser }) => {
    test.setTimeout(ENROL_AND_CATCH_UP_MS);
    const firstTab = await freshBrowser.ofTheManager();
    const secondTab = await freshBrowser.secondTabOf(firstTab);
    await given(secondTab).wasAbleTo(OpenTheAppWhileAnotherTabHasIt.now());
    await when(secondTab).performs(PressRetryOnTheLoadingScreen.andWaitForTheTriesAgain());
    await then(secondTab).shouldSee(TheLoadingScreen.saysTheAppIsOpenInAnotherTab());
  });

  test('a second tab opens the app with Retry once the first tab is closed', async ({ freshBrowser }) => {
    test.setTimeout(ENROL_AND_CATCH_UP_MS);
    const firstTab = await freshBrowser.ofTheManager();
    const secondTab = await freshBrowser.secondTabOf(firstTab);
    await given(secondTab).wasAbleTo(OpenTheAppWhileAnotherTabHasIt.now());
    await given(firstTab).wasAbleTo(CloseTheTab.now());
    await when(secondTab).performs(PressRetryOnTheLoadingScreen.now());
    await then(secondTab).shouldSee(TheLoadingScreen.gaveWayToThePicker());
  });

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
