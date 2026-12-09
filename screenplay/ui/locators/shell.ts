/**
 * @fileoverview Locators for the screens, the set-up screen, the first screen, the account menu and the
 * pinned stack. Contract: docs/contract/e2e-contract.md, section 5 (the app is one page at "/").
 * @module ui/locators/shell
 */
import type { Target } from '../../core/Target';
import { byTestId } from './byTestId';

export const ScreenLocators = {
  setup: byTestId('screen-setup'),
  picker: byTestId('screen-picker'),
  home: byTestId('screen-home'),
  orders: byTestId('screen-orders'),
  order: byTestId('screen-order'),
  invoices: byTestId('screen-invoices'),
  invoice: byTestId('screen-invoice'),
} as const;

export const SetupLocators = {
  problem: byTestId('setup-problem'),
  tryAgain: byTestId('setup-try-again'),
} as const;

export const HomeLocators = {
  orders: byTestId('home-orders'),
  invoices: byTestId('home-invoices'),
} as const;

/** The account menu (5.2c), with Timeline style and Card density since 2026-12-10 (d). */
export const AccountMenuLocators = {
  trigger: byTestId('account-menu-trigger'),
  list: byTestId('account-menu-list'),
  timelineClassic: byTestId('account-view-classic'),
  timelineRuler: byTestId('account-view-ruler'),
  densityComfortable: byTestId('account-density-comfortable'),
  densityCompact: byTestId('account-density-compact'),
  densityCondensed: byTestId('account-density-condensed'),
  radios: ((page) => page.getByTestId('account-menu-list').getByRole('menuitemradio')) as Target,
  everyEntry: ((page) =>
    page.getByTestId('account-menu-list').getByRole('menuitem').or(page.getByTestId('account-menu-list').getByRole('menuitemradio'))) as Target,
  /** The heading over each group of radios, found by the words the contract promises. */
  headingTimeline: ((page) => page.getByTestId('account-menu-list').getByText('Timeline style', { exact: true })) as Target,
  headingDensity: ((page) => page.getByTestId('account-menu-list').getByText('Card density', { exact: true })) as Target,
} as const;

export const StackLocators = {
  top: byTestId('top-stack'),
  children: ((page) => page.getByTestId('top-stack').locator(':scope > *')) as Target,
} as const;

/** Back on either list. */
export const listsBack: Target = (page) => page.getByTestId('orders-back').or(page.getByTestId('invoices-back'));

/** Words anywhere on the page, to assert that a removed sentence is gone. */
export const theWords =
  (words: string): Target =>
  (page) =>
    page.getByText(words, { exact: false });

/** A test id the app no longer has (see removed-ids.ts), to assert it is absent. Only for that. */
export const removedTarget = (testId: string): Target => byTestId(testId);

/** The whole page, to look for words anywhere on it (a plain-speech check). */
export const wholePage: Target = (page) => page.locator('body');
