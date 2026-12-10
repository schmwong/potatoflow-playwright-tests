/**
 * @fileoverview Locators for signing a browser in: the set-up screen, the picker and the screen a person lands on.
 * Contract: docs/contract/e2e-contract.md, section 3 ("Signing a browser in") and section 5.1. Every id here was
 * seen on the live screens of a contract run on 2026-12-10 (contract version 2026-12-10 (e)).
 * @module ui/locators/enrolment
 */
import type { Target } from '../../core/Target';
import { byTestId } from './byTestId';

/** The set-up screen of a browser nobody is set up on. */
export const SetupLocators = {
  screen: byTestId('screen-setup'),
  /** The two-digit number, shown only while a pairing window is open. */
  code: byTestId('setup-code'),
  /** The number once it has arrived: two digits and nothing else. */
  twoDigitCode: ((page) => page.getByTestId('setup-code').filter({ hasText: /^\s*\d{2}\s*$/ })) as Target,
  /** Shown instead of the number when no window is open, or after too many tries. */
  problem: byTestId('setup-problem'),
  tryAgain: byTestId('setup-try-again'),
  /** Whichever the set-up screen settles on: the number or the problem. */
  codeOrProblem: ((page) => page.getByTestId('setup-code').or(page.getByTestId('setup-problem'))) as Target,
} as const;

/** The picker: one tile per person set up on this browser. */
export const PickerLocators = {
  screen: byTestId('screen-picker'),
  /** A person's tile. The match is exact, so `profile-<id>-role` inside the tile is not taken for it. */
  profile: (userId: string): Target => byTestId(`profile-${userId}`),
} as const;

/** The screen a person lands on after picking their tile: home (manager, viewer; wide window: the Action Centre) or People (admin). */
export const LandingLocators = {
  home: byTestId('screen-home'),
  centre: byTestId('screen-centre'),
  people: byTestId('screen-people'),
  any: ((page) => page.getByTestId('screen-home').or(page.getByTestId('screen-centre')).or(page.getByTestId('screen-people'))) as Target,
  /** The orders total on the first screen; in the seven-year world it shows that the first sync is done. */
  totalOrders: byTestId('centre-total-orders'),
  /** The header's sync line on the first screen (contract 5.5, "First screen"). */
  syncStatus: byTestId('sync-status'),
  /** The sync line once caught up: "Up to date, <time>" (it reads "Syncing…" through the first catch-up). */
  syncCaughtUp: ((page) => page.getByTestId('sync-status-text').filter({ hasText: /^\s*Up to date/ })) as Target,
  /** The sync line through the first catch-up: "Syncing…" (contract changelog 2026-11-28). */
  syncing: ((page) => page.getByTestId('sync-status-text').filter({ hasText: /^\s*Syncing/ })) as Target,
} as const;

/**
 * The test ids of the first screen's two chart totals, `centre-total-<chart>` (contract 5.2b "Two charts"). They grow
 * through the first catch-up (contract changelog 2026-11-28). Plain ids, for the ability's number recorder.
 */
export const FIRST_SCREEN_TOTAL_IDS = { orders: 'centre-total-orders', invoices: 'centre-total-invoices' } as const;

/**
 * The loading screen's failure with the product's own Retry (contract 5.5, "Opening the app"). Since 2026-12-11 (c)
 * `startup-error` always carries `data-reason` (`in-use`, `open-failed`, `connection`), and its words are the `h1` and the
 * `p` inside it, which have no test ids of their own (contract section 3, "When the local records are in use").
 */
export const StartupLocators = {
  failed: byTestId('startup-failed'),
  error: byTestId('startup-error'),
  errorHeading: ((page) => page.getByTestId('startup-error').locator('h1')) as Target,
  errorSentence: ((page) => page.getByTestId('startup-error').locator('p')) as Target,
  retry: byTestId('startup-retry'),
} as const;

/** What a load of the app settles on: a screen a person can use, or the loading screen's failure. */
export const openedOrFailed: Target = (page) =>
  page
    .getByTestId('screen-picker')
    .or(page.getByTestId('screen-setup'))
    .or(page.getByTestId('screen-home'))
    .or(page.getByTestId('screen-centre'))
    .or(page.getByTestId('screen-people'))
    .or(page.getByTestId('startup-failed'));

/**
 * Any screen root the app shows once it has opened its local database. The contract asks to wait for one of these
 * before reloading, so a reload never fires while the previous page is still opening (the OPFS lock).
 */
export const anyScreenRoot: Target = (page) =>
  page
    .getByTestId('screen-home')
    .or(page.getByTestId('screen-centre'))
    .or(page.getByTestId('screen-people'))
    .or(page.getByTestId('screen-setup'))
    .or(page.getByTestId('screen-picker'))
    .or(page.getByTestId('screen-orders'))
    .or(page.getByTestId('screen-order'))
    .or(page.getByTestId('screen-invoices'))
    .or(page.getByTestId('screen-invoice'));
