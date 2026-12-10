/**
 * @fileoverview Smoke: the server says it is ready (contract section 4, `GET /healthz`).
 * @category Smoke Tests
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { then, when } from '../../../screenplay/bdd/BddHelpers';
import { TheAnswer } from '../../../screenplay/questions/server/TheAnswer';
import { AskIfTheServerIsReady } from '../../../screenplay/tasks/server/readiness/AskIfTheServerIsReady';

test.describe('Readiness', { tag: ['@smoke', '@api'] }, () => {
  test('GET /healthz answers 200 with status ok, without signing in', async ({ apiActor }) => {
    const visitor = apiActor(null);

    await when(visitor).performs(AskIfTheServerIsReady.now());

    await then(visitor).shouldSee(TheAnswer.latest().hasStatus(200)).and(TheAnswer.latest().field('status').isEqualTo('ok'));
  });
});
