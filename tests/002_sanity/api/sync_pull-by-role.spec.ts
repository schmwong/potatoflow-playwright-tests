/**
 * @fileoverview Sanity: what `sync/pull` gives each role. Managers and viewers read and are told their role; the
 * account admin never reads orders or invoices (contract section 4).
 * @category Sanity Tests
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { given, then, when } from '../../../screenplay/bdd/BddHelpers';
import { TheAnswer } from '../../../screenplay/questions/server/TheAnswer';
import { TheEverythingPulled } from '../../../screenplay/questions/server/TheEverythingPulled';
import { MEMORY } from '../../../screenplay/support/memory';
import { ReadTheSeedSummary } from '../../../screenplay/tasks/server/seed/ReadTheSeedSummary';
import { PullEverything } from '../../../screenplay/tasks/server/sync/PullEverything';
import { PullTheChanges } from '../../../screenplay/tasks/server/sync/PullTheChanges';
import { PullTheNextPage } from '../../../screenplay/tasks/server/sync/PullTheNextPage';
import { PEOPLE } from '../../../tests/support/people';

test.describe('sync/pull by role', { tag: ['@sanity', '@api', '@rbac'] }, () => {
  for (const who of [PEOPLE.anna, PEOPLE.ben, PEOPLE.vic]) {
    test(`${who.personId} (${who.role}) reads, and is told the role`, async ({ apiActor }) => {
      const reader = apiActor(who);

      await when(reader).performs(PullTheChanges.firstPage());

      await then(reader)
        .shouldSee(TheAnswer.latest().hasStatus(200))
        .and(
          TheAnswer.latest().field('role').isEqualTo(who.role),
          TheAnswer.latest().field('bundles').isAList(),
          TheAnswer.latest().field('cursor').isAWholeNumber(),
          TheAnswer.latest().field('hasMore').isAFlag(),
          TheAnswer.latest().field('serverTime').isPresent(),
          TheAnswer.latest().field('minAppRelease').isPresent(),
        );
    });
  }

  test('the account admin never reads orders or invoices', async ({ apiActor }) => {
    const admin = apiActor(PEOPLE.admin);

    await when(admin).performs(PullTheChanges.firstPage());

    await then(admin).shouldSee(TheAnswer.latest().isError('NOT_ALLOWED'));
  });

  test('limit caps the page, and the cursor continues from there', async ({ apiActor }) => {
    const anna = apiActor(PEOPLE.anna);

    await given(anna).wasAbleTo(PullTheChanges.firstPageOf(1).rememberingTheAnswerAs(MEMORY.theFirstAnswer));
    await when(anna).performs(PullTheNextPage.ofSize(1));

    await then(anna)
      .shouldSee(TheAnswer.remembered(MEMORY.theFirstAnswer).hasStatus(200))
      .and(
        TheAnswer.remembered(MEMORY.theFirstAnswer).field('bundles').isAListOfAtMost(1),
        TheAnswer.remembered(MEMORY.theFirstAnswer).field('cursor').isAWholeNumber(),
        TheAnswer.latest().hasStatus(200),
      );
  });

  // Reading from after=0 to the end, the number of every seeded order and of the issued invoice appears as text
  // inside the bundles (section 4). The shape of a bundle is not the contract: only its text is searched.
  for (const who of [PEOPLE.anna, PEOPLE.vic]) {
    test(`${who.personId} can read the seeded orders and the issued invoice`, async ({ apiActor }) => {
      const reader = apiActor(who);

      await given(reader).wasAbleTo(ReadTheSeedSummary.now());
      await when(reader).performs(PullEverything.fromTheStart());

      await then(reader).shouldSee(TheEverythingPulled.mentionsEverySeededOrderAndTheIssuedInvoice());
    });
  }
});
