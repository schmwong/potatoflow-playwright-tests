/**
 * @fileoverview Locators for the delivery order list: cards, the customer lock on ticks, the gathered group
 * and the move bar (contract 5.2b, 2026-12-10 (d)).
 * @module ui/locators/orders
 */
import type { Target } from '../../core/Target';
import { byTestId } from './byTestId';

export const OrdersLocators = {
  back: byTestId('orders-back'),
  search: byTestId('orders-search'),
  list: byTestId('orders-list'),
  cards: byTestId('orders-item'),
  tickedCards: ((page) => page.locator('[data-testid="orders-item"][data-ticked="true"]')) as Target,
  groupHeads: byTestId('orders-group-head'),
  sort: byTestId('orders-sort'),
  sortDate: byTestId('orders-sort-date'),
  viewOnly: byTestId('orders-view-only'),
  newOrder: byTestId('orders-new'),
  gathered: byTestId('orders-gathered'),
  gatheredHead: byTestId('orders-gathered-head'),
  moveBar: byTestId('orders-movebar'),
  moveCount: byTestId('orders-move-count'),
  moveExisting: byTestId('orders-move-existing'),
  moveSolo: byTestId('orders-move-solo'),
  moveHint: byTestId('orders-move-hint'),
  moveTargets: byTestId('orders-move-target'),
  moveConfirm: byTestId('orders-move-confirm'),
  pickClear: byTestId('orders-pick-clear'),
  moveBarButtons: ((page) => page.getByTestId('orders-movebar').getByRole('button')) as Target,
  cardsOutsideGathered: ((page) =>
    page.locator('[data-testid="orders-list"] [data-testid="orders-item"]:not([data-testid="orders-gathered"] [data-testid="orders-item"])')) as Target,
} as const;

/** The cards of one customer. `orders-billed` is the headline of a desktop card. */
export const orderCardsBilledTo =
  (billedName: string): Target =>
  (page) =>
    page.getByTestId('orders-item').filter({ has: page.getByTestId('orders-billed').filter({ hasText: billedName }) });

export const gatheredCardsBilledTo =
  (billedName: string): Target =>
  (page) =>
    page
      .getByTestId('orders-gathered')
      .getByTestId('orders-item')
      .filter({ has: page.getByTestId('orders-billed').filter({ hasText: billedName }) });

/** The n-th match of a target (0 is the first), in page order. */
export const nthOf =
  (target: Target, n: number): Target =>
  (page) =>
    target(page).nth(n);

/** The 48 px label that holds a card tick box; a press anywhere in it ticks. */
export const tickLabelOf =
  (card: Target): Target =>
  (page) =>
    card(page).locator('label').filter({ has: page.getByTestId('orders-select') });

export const cardButtonsOf =
  (card: Target): Target =>
  (page) =>
    card(page).locator('.buttons').getByRole('button');

export const billedHeadlineOf =
  (card: Target): Target =>
  (page) =>
    card(page).getByTestId('orders-billed');

/** The line of a desktop card that says who gets the goods: "Delivery To <name>" or "Delivery To Same as Billed To". */
export const deliveryLineOf =
  (card: Target): Target =>
  (page) =>
    card(page).getByTestId('orders-delivery');

export const statusOf =
  (card: Target): Target =>
  (page) =>
    card(page).getByTestId('orders-status');

/** The link on a card to its invoice: "On a draft invoice", "INV-… · Unpaid". */
export const invoiceLinkOf =
  (card: Target): Target =>
  (page) =>
    card(page).getByTestId('orders-invoice-link');

/** The note on a greyed card: "Different customer". */
export const differentCustomerNoteOf =
  (cards: Target): Target =>
  (page) =>
    cards(page).first().getByTestId('orders-different-customer');
