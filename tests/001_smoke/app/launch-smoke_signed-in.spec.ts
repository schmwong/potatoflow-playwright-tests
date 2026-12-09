/**
 * @fileoverview Smoke: a signed-in person reaches the lists, which open on the Classic timeline, and the
 * 2026-12-10 (d) toolbar is as promised.
 * @category Smoke Tests
 *
 * Needs a signed-in browser (`E2E_STORAGE_STATE_<PERSON>`); a contract run has none yet, so these skip with the reason
 * stated (contract section 2, "Missing").
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { given, then, when } from '../../../screenplay/bdd/BddHelpers';
import { TheApp } from '../../../screenplay/questions/shell/TheApp';
import { CustomerBuilder } from '../../../screenplay/support/data/customers';
import { OpenTheApp } from '../../../screenplay/tasks/navigation/OpenTheApp';
import { OpenTheOrdersList } from '../../../screenplay/tasks/navigation/OpenTheOrdersList';
import { SubmitANewOrder } from '../../../screenplay/tasks/orders/SubmitANewOrder';

test.describe('Signed-in app', { tag: ['@smoke', '@needs-identity', '@app'] }, () => {
  test('a manager reaches the delivery order list with nothing logged as an error', async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheApp.now());
    await when(manager).performs(OpenTheOrdersList.now());
    await then(manager).shouldSee(TheApp.showsTheOrderList()).and(TheApp.loggedNoErrors());
  });

  test('a viewer reaches the delivery order list with nothing logged as an error', async ({ viewer }) => {
    await given(viewer).wasAbleTo(OpenTheApp.now());
    await when(viewer).performs(OpenTheOrdersList.now());
    await then(viewer).shouldSee(TheApp.showsTheOrderList()).and(TheApp.loggedNoErrors());
  });

  test('the lists open on the Classic timeline, not the Ruler', async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheApp.now());
    await when(manager).performs(OpenTheOrdersList.now());
    await then(manager).shouldSee(TheApp.opensOnTheClassicTimeline()).and(TheApp.doesNotDrawTheRuler());
  });

  test('the static "Tick DOs" helper line is gone and keeps no room', async ({ manager }) => {
    const alpha = CustomerBuilder.named('Alpha');
    await given(manager)
      .wasAbleTo(OpenTheApp.now())
      .and(OpenTheOrdersList.now())
      .and(SubmitANewOrder.for({ customer: alpha, item: 'E2E item 1' }))
      .and(OpenTheApp.now());
    await when(manager).performs(OpenTheOrdersList.now());
    await then(manager).shouldSee(TheApp.hasNoneOfTheRemovedIds()).and(TheApp.keepsNoRoomForAHiddenLine());
  });
});
