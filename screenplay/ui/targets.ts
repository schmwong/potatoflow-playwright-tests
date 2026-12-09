/**
 * @fileoverview Every locator the Screenplay layers use, in one place. Contract: docs/contract/e2e-contract.md, section 5.
 * @module ui/targets
 *
 * The rule: a `data-testid` or a CSS expression is written here and nowhere else. Tasks, questions and
 * checks receive a `Target` and never build a selector. A renamed id is then one edit, and the structure
 * check (`npm run check`) can see that no removed id is used.
 *
 * The app is one page at "/": a screen is found by its root id, never by the address.
 */
import type { Page } from '@playwright/test';
import type { Target } from '../core/types';

const byId =
  (testId: string): Target =>
  (page) =>
    page.getByTestId(testId);

/** A test id the app no longer has (see removed-ids.ts), to assert that it is absent. Only for that. */
export const removedTarget = (testId: string): Target => byId(testId);

// ---- screens (section 5, "The screens: one page, found by test id") ----------------------------------
export const Screen = {
  setup: byId('screen-setup'),
  picker: byId('screen-picker'),
  home: byId('screen-home'),
  people: byId('screen-people'),
  orders: byId('screen-orders'),
  order: byId('screen-order'),
  invoices: byId('screen-invoices'),
  invoice: byId('screen-invoice'),
} as const;

export const SetUp = {
  problem: byId('setup-problem'),
  tryAgain: byId('setup-try-again'),
} as const;

// ---- the account menu (5.2c, and "Card density" / "Timeline style" since 2026-12-10 (d)) -------------
export const AccountMenu = {
  trigger: byId('account-menu-trigger'),
  list: byId('account-menu-list'),
  entries: ((page: Page) => page.getByTestId('account-menu-list').getByRole('menuitem')) as Target,
  radios: ((page: Page) => page.getByTestId('account-menu-list').getByRole('menuitemradio')) as Target,
  timelineClassic: byId('account-view-classic'),
  timelineRuler: byId('account-view-ruler'),
  densityComfortable: byId('account-density-comfortable'),
  densityCompact: byId('account-density-compact'),
  densityCondensed: byId('account-density-condensed'),
  /** The heading above each group of radios. Found by its words, which the contract promises. */
  headingTimeline: ((page: Page) => page.getByTestId('account-menu-list').getByText('Timeline style', { exact: true })) as Target,
  headingDensity: ((page: Page) => page.getByTestId('account-menu-list').getByText('Card density', { exact: true })) as Target,
} as const;

export const Home = {
  orders: byId('home-orders'),
  invoices: byId('home-invoices'),
} as const;

// ---- the pinned stack ------------------------------------------------------------------------------------
export const Stack = {
  top: byId('top-stack'),
  bar: byId('top-bar'),
  /** Every direct child of the pinned stack, to see what takes room there. */
  children: ((page: Page) => page.getByTestId('top-stack').locator(':scope > *')) as Target,
} as const;

// ---- the order list --------------------------------------------------------------------------------------
export const OrdersList = {
  back: byId('orders-back'),
  list: byId('orders-list'),
  cards: byId('orders-item'),
  /** Cards the person has ticked (`data-ticked="true"`, 2026-12-10 (d)). */
  tickedCards: ((page: Page) => page.locator('[data-testid="orders-item"][data-ticked="true"]')) as Target,
  filters: byId('orders-filters'),
  voidedToggle: byId('orders-voided-toggle'),
  sort: byId('orders-sort'),
  sortDate: byId('orders-sort-date'),
  groupHeads: byId('orders-group-head'),
  viewOnly: byId('orders-view-only'),
  newOrder: byId('orders-new'),
  // the customer lock on ticks (contract 2026-12-10 (d))
  gathered: byId('orders-gathered'),
  gatheredHead: byId('orders-gathered-head'),
  differentCustomer: byId('orders-different-customer'),
  moveBar: byId('orders-movebar'),
  moveCount: byId('orders-move-count'),
  moveExisting: byId('orders-move-existing'),
  moveSolo: byId('orders-move-solo'),
  moveHint: byId('orders-move-hint'),
  moveChoose: byId('orders-move-choose'),
  moveTargets: byId('orders-move-target'),
  moveConfirm: byId('orders-move-confirm'),
  pickClear: byId('orders-pick-clear'),
  moveFlash: byId('orders-move-flash'),
  backToLatest: byId('orders-back-to-latest'),
} as const;

/** A card of the order list by who is billed. `orders-billed` is the headline of a desktop card. */
export const orderCardsBilledTo =
  (billedName: string): Target =>
  (page) =>
    page.getByTestId('orders-item').filter({ has: page.getByTestId('orders-billed').filter({ hasText: billedName }) });

/** The 48 px label that holds a card's tick box. A press anywhere in it ticks. */
export const tickLabelOf =
  (card: Target): Target =>
  (page) =>
    card(page).locator('label').filter({ has: page.getByTestId('orders-select') });

export const tickBoxOf =
  (card: Target): Target =>
  (page) =>
    card(page).getByTestId('orders-select');

/** The buttons on a card (`.buttons`): Order again, Void. */
export const cardButtonsOf =
  (card: Target): Target =>
  (page) =>
    card(page).locator('.buttons').getByRole('button');

export const billedHeadlineOf =
  (card: Target): Target =>
  (page) =>
    card(page).getByTestId('orders-billed');

/** The n-th match of a target (0 is the first), in page order. */
export const nthOf =
  (target: Target, n: number): Target =>
  (page) =>
    target(page).nth(n);

/** The status badge on a card (`orders-status`). */
export const statusOf =
  (card: Target): Target =>
  (page) =>
    card(page).getByTestId('orders-status');

/** Cards of a customer that are inside the gathered group at the top of the list (2026-12-10 (d)). */
export const gatheredCardsBilledTo =
  (billedName: string): Target =>
  (page) =>
    page
      .getByTestId('orders-gathered')
      .getByTestId('orders-item')
      .filter({ has: page.getByTestId('orders-billed').filter({ hasText: billedName }) });

/** Every card that is not inside the gathered group. */
export const cardsOutsideGathered: Target = (page) =>
  page.locator('[data-testid="orders-list"] [data-testid="orders-item"]:not([data-testid="orders-gathered"] [data-testid="orders-item"])');

/** The buttons of the floating move bar. */
export const moveBarButtons: Target = (page) => page.getByTestId('orders-movebar').getByRole('button');

/** Words anywhere on the page, for asserting that a removed sentence is gone. */
export const theWords =
  (words: string): Target =>
  (page) =>
    page.getByText(words, { exact: false });

/** Back on either list: Back on the order list or on the invoice list. */
export const listsBack: Target = (page) => page.getByTestId('orders-back').or(page.getByTestId('invoices-back'));

/** The headline of an invoice card: its number, or "Draft invoice". */
export const invoiceTitleOf =
  (card: Target): Target =>
  (page) =>
    card(page).getByTestId('invoices-title');

/** Every entry of the open account menu, plain or a radio. */
export const everyMenuEntry: Target = (page) =>
  page.getByTestId('account-menu-list').getByRole('menuitem').or(page.getByTestId('account-menu-list').getByRole('menuitemradio'));

/** The link on a card to its invoice: "On a draft invoice", "INV-… · Unpaid". */
export const invoiceLinkOf =
  (card: Target): Target =>
  (page) =>
    card(page).getByTestId('orders-invoice-link');

/** Press the card's own text to open the record (a desktop card has no Open button). */
export const cardOf =
  (card: Target): Target =>
  (page) =>
    card(page).first();

// ---- the invoice list ------------------------------------------------------------------------------------
/** Invoice cards billed to a customer, optionally only in one state (`DRAFT`, `ISSUED`, `PAID`, `VOIDED`). */
export const invoiceCardsBilledTo =
  (billedName: string, state?: 'DRAFT' | 'ISSUED' | 'PAID' | 'VOIDED'): Target =>
  (page) => {
    const cards = page.getByTestId('invoices-item').filter({ has: page.getByTestId('invoices-party').filter({ hasText: billedName }) });
    return state ? cards.and(page.locator(`[data-stage="${state}"]`)) : cards;
  };

export const invoiceOpenOf =
  (card: Target): Target =>
  (page) =>
    card(page).first().getByTestId('invoices-open');

export const InvoicesList = {
  back: byId('invoices-back'),
  list: byId('invoices-list'),
  cards: byId('invoices-item'),
  badge: byId('invoices-status'),
  note: byId('invoices-note'),
  party: byId('invoices-party'),
  title: byId('invoices-title'),
  groupHeads: byId('invoices-group-head'),
  viewOnly: byId('invoices-view-only'),
} as const;

// ---- the Classic timeline scrubber (a slider since 2026-12-10 (d)) ----------------------------------------
export const Timeline = {
  ordersTrack: byId('orders-timeline'),
  invoicesTrack: byId('invoices-timeline'),
  thumb: byId('timeline-thumb'),
  pill: byId('timeline-pill'),
  hover: byId('timeline-hover'),
  hoverPill: byId('timeline-hover-pill'),
  years: byId('timeline-year'),
  monthTicks: byId('timeline-month-tick'),
  /** The ruler of the other mode. Present only in Ruler mode (and for invoices by customer). */
  rulerRail: byId('orders-rail'),
} as const;

// ---- a new order's sheet (5.5.1, 5.5.4) --------------------------------------------------------------------
export const OrderSheet = {
  billedName: byId('billed-name'),
  billedPhone: byId('billed-phone'),
  deliverySameAsBilled: byId('delivery-same-as-billed'),
  submit: byId('toolbar-submit'),
  back: byId('toolbar-back'),
  doNumber: byId('sheet-do-no'),
  invoiceLink: byId('order-invoice-link'),
  bucket: byId('order-bucket'),
  history: byId('order-history'),
  historyToggle: byId('order-history-toggle'),
  historyItems: byId('order-history-item'),
  lineDescription: (n: number): Target => byId(`order-line-${n}-description`),
  lineQuantity: (n: number): Target => byId(`order-line-${n}-quantity`),
  linePrice: (n: number): Target => byId(`order-line-${n}-price`),
} as const;

// ---- an invoice (5.5.5, 5.5.6) -----------------------------------------------------------------------------
export const InvoiceScreen = {
  back: byId('invoice-back'),
  status: byId('invoice-status'),
  bucket: byId('invoice-bucket'),
  issue: byId('invoice-issue'),
  issueBlocked: byId('invoice-issue-blocked'),
  void: byId('invoice-void'),
  voidConfirm: byId('invoice-void-confirm'),
  markPaid: byId('invoice-mark-paid'),
  paidConfirm: byId('invoice-paid-confirm'),
  undoVoided: byId('invoice-undo-voided'),
  undoConfirm: byId('invoice-undo-confirm'),
  message: byId('invoice-message'),
  orderLinks: byId('invoice-order-link'),
  history: byId('invoice-history'),
  historyToggle: byId('invoice-history-toggle'),
  historyItems: byId('invoice-history-item'),
  needsInternet: byId('invoice-needs-internet'),
} as const;

/** A first-screen search or any list's search box. */
export const Search = {
  orders: byId('orders-search'),
  invoices: byId('invoices-search'),
} as const;
