/**
 * @fileoverview Integration: the screen shows each role what it may do (contract 5.1: the HTTP routes are the check
 * that the server refuses; the screen only hides). The matching server refusals for the same people are in the HTTP
 * specs under tests/003_integration/api/ (Already Paid is NOT_ALLOWED for a viewer and not refused on role for a manager).
 * @category Integration Tests
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { given, then, when } from '../../../screenplay/bdd/BddHelpers';
import { TheOrderList } from '../../../screenplay/questions/orders/TheOrderList';
import { OpenTheApp } from '../../../screenplay/tasks/navigation/OpenTheApp';
import { OpenTheOrdersList } from '../../../screenplay/tasks/navigation/OpenTheOrdersList';

test.describe('What each role sees on the order list', { tag: ['@integration', '@rbac', '@needs-identity', '@orders'] }, () => {
  test("a viewer's screen tells them they can only look", async ({ viewer }) => {
    await given(viewer).wasAbleTo(OpenTheApp.now());
    await when(viewer).performs(OpenTheOrdersList.now());
    await then(viewer).shouldSee(TheOrderList.tellsThePersonTheyCanOnlyLook());
  });

  test("a viewer's screen offers no new order", async ({ viewer }) => {
    await given(viewer).wasAbleTo(OpenTheApp.now());
    await when(viewer).performs(OpenTheOrdersList.now());
    await then(viewer).shouldSee(TheOrderList.offersNoWayToMakeAnOrder());
  });

  test("a manager's screen offers a new order", async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheApp.now());
    await when(manager).performs(OpenTheOrdersList.now());
    await then(manager).shouldSee(TheOrderList.offersAWayToMakeAnOrder());
  });
});
