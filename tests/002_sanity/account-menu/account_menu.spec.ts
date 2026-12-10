/**
 * @fileoverview Sanity: the account menu holds Card density and Timeline style (contract 5.2c and 5.2d,
 * 2026-12-10 (d)). The density segments under the lists and Ctrl or Cmd with the wheel no longer change anything:
 * the wheel is the browser's own zoom again.
 * @category Sanity Tests
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { given, then, when } from '../../../screenplay/bdd/BddHelpers';
import { TheAccountMenu } from '../../../screenplay/questions/account/TheAccountMenu';
import { TheApp } from '../../../screenplay/questions/shell/TheApp';
import { OpenTheApp } from '../../../screenplay/tasks/navigation/OpenTheApp';
import { OpenTheOrdersList } from '../../../screenplay/tasks/navigation/OpenTheOrdersList';
import { OrdersLocators } from '../../../screenplay/ui/locators/orders';
import { ChooseCardDensity } from '../../../screenplay/tasks/view/ChooseCardDensity';
import { NoteTheListDensity } from '../../../screenplay/tasks/view/NoteTheListDensity';
import { OpenTheAccountMenu } from '../../../screenplay/tasks/view/OpenTheAccountMenu';
import { TurnWheelHolding } from '../../../screenplay/tasks/view/TurnWheelHolding';

test.describe('Account menu', { tag: ['@sanity', '@needs-identity', '@account'] }, () => {
  // Background: the manager is on the first screen.
  test.beforeEach(async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheApp.now());
  });

  test('the menu has a Timeline style group and a Card density group', async ({ manager }) => {
    await when(manager).performs(OpenTheAccountMenu.now());
    await then(manager)
      .shouldSee(TheAccountMenu.hasTheHeadings())
      .and(TheAccountMenu.hasTwoTimelineAndThreeDensityChoices())
      .and(TheAccountMenu.hasClassicAndComfortableChosen());
  });

  test('every entry in the account menu is at least 48 px high', async ({ manager }) => {
    await when(manager).performs(OpenTheAccountMenu.now());
    await then(manager).shouldSee(TheAccountMenu.hasEveryEntryAtLeast48High());
  });

  test('choosing a density closes the menu', async ({ manager }) => {
    await when(manager).performs(ChooseCardDensity.compact());
    await then(manager).shouldSee(TheAccountMenu.isClosed());
  });

  test('the density chosen sets the delivery order list', async ({ manager }) => {
    await given(manager).wasAbleTo(ChooseCardDensity.compact());
    await when(manager).performs(OpenTheOrdersList.now());
    await then(manager).shouldSee(TheAccountMenu.makesTheOrderListDensity('compact'));
  });

  test('the old density segments are not under the lists', async ({ manager }) => {
    await when(manager).performs(OpenTheOrdersList.now());
    await then(manager).shouldSee(TheApp.hasNoneOfTheRemovedIds());
  });

  test('Ctrl with the mouse wheel is not taken from the browser', async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheOrdersList.now()).and(NoteTheListDensity.now());
    await when(manager).performs(TurnWheelHolding.key('Control').over(OrdersLocators.list, 'the order list'));
    await then(manager).shouldSee(TheAccountMenu.leavesTheBrowserZoomAlone()).and(TheAccountMenu.leavesTheDensityAsNoted());
  });
});
