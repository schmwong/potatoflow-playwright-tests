/**
 * @fileoverview Integration: what a person chose for the lists is remembered where the contract says (contract 5.2d):
 * the timeline style and card density are kept on this computer in local storage and shared by both lists; the order
 * of a list is remembered while a record is open and after Back.
 * @category Integration Tests
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { given, then, when } from '../../../screenplay/bdd/BddHelpers';
import { TheAccountMenu } from '../../../screenplay/questions/account/TheAccountMenu';
import { TheOrderList } from '../../../screenplay/questions/orders/TheOrderList';
import { CustomerBuilder, type Customer } from '../../../screenplay/support/data/customers';
import { OpenTheApp } from '../../../screenplay/tasks/navigation/OpenTheApp';
import { OpenTheInvoicesList } from '../../../screenplay/tasks/navigation/OpenTheInvoicesList';
import { OpenTheOrdersList } from '../../../screenplay/tasks/navigation/OpenTheOrdersList';
import { ReloadThePage } from '../../../screenplay/tasks/navigation/ReloadThePage';
import { GoBackFromTheOrder } from '../../../screenplay/tasks/orders/GoBackFromTheOrder';
import { OpenAnOrder } from '../../../screenplay/tasks/orders/OpenAnOrder';
import { SubmitANewOrder } from '../../../screenplay/tasks/orders/SubmitANewOrder';
import { TurnTheOrderOfTheListRound } from '../../../screenplay/tasks/orders/TurnTheOrderOfTheListRound';
import { ChooseCardDensity } from '../../../screenplay/tasks/view/ChooseCardDensity';
import { ChooseTimelineStyle } from '../../../screenplay/tasks/view/ChooseTimelineStyle';

test.describe('View preferences', { tag: ['@integration', '@needs-identity', '@view'] }, () => {
  let alpha: Customer;

  // Background: the manager has 1 order for Alpha and is on the first screen.
  test.beforeEach(async ({ manager }) => {
    alpha = CustomerBuilder.named('Alpha');
    await given(manager)
      .wasAbleTo(OpenTheApp.now())
      .and(OpenTheOrdersList.now())
      .and(SubmitANewOrder.for({ customer: alpha, item: 'E2E item 1' }))
      .and(OpenTheApp.now());
  });

  test('a card density chosen in the account menu is kept in local storage', async ({ manager }) => {
    await when(manager).performs(ChooseCardDensity.compact());
    await then(manager).shouldSee(TheAccountMenu.keepsTheDensityInLocalStorage('compact'));
  });

  test('a card density survives a reload on the delivery order list', async ({ manager }) => {
    await given(manager).wasAbleTo(ChooseCardDensity.compact()).and(ReloadThePage.now());
    await when(manager).performs(OpenTheOrdersList.now());
    await then(manager).shouldSee(TheAccountMenu.makesTheOrderListDensity('compact'));
  });

  test('a card density is shared by the invoice list', async ({ manager }) => {
    await given(manager).wasAbleTo(ChooseCardDensity.compact()).and(ReloadThePage.now());
    await when(manager).performs(OpenTheInvoicesList.now());
    await then(manager).shouldSee(TheAccountMenu.makesTheInvoiceListDensity('compact'));
  });

  test('the Ruler chosen in the account menu survives a reload', async ({ manager }) => {
    await given(manager).wasAbleTo(ChooseTimelineStyle.ruler()).and(ReloadThePage.now());
    await when(manager).performs(OpenTheOrdersList.now());
    await then(manager).shouldSee(TheOrderList.isOnTheRulerTimeline());
  });

  test('the order of the list stays turned round after Back from a record', async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheOrdersList.now()).and(TurnTheOrderOfTheListRound.now()).and(OpenAnOrder.of(alpha));
    await when(manager).performs(GoBackFromTheOrder.now());
    await then(manager).shouldSee(TheOrderList.isOldestFirst());
  });

  test('the order of the list stays turned round while a record is open', async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheOrdersList.now());
    await when(manager).performs(TurnTheOrderOfTheListRound.now());
    await then(manager).shouldSee(TheOrderList.isOldestFirst());
  });
});

