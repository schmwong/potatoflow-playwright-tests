/**
 * @fileoverview Test ids and words the app no longer has, so no scenario can quietly depend on them again.
 * @module ui/removed-ids
 *
 * Source: docs/contract/e2e-contract.md, changelog entries 2026-12-10 (d), 2026-12-09 (a) and (c) and the
 * "Ids and wordings that no longer exist" table. `npm run check` fails if any Screenplay or step file uses
 * one of these as a locator; the smoke tier asserts the first group is absent from a signed-in screen.
 */

/** Gone since 2026-12-10 (d). The smoke tier asserts these are not on the screen. */
export const REMOVED_IN_2026_12_10 = [
  'orders-make', // the static "Tick DOs on a draft invoice…" helper line's wrapper
  'orders-make-hint', // the helper line itself, and the room it kept
  'orders-density', // card density moved into the account menu
  'invoices-density',
  'orders-secondary', // Show voided moved into the row of pills
  'timeline-entry', // the slider track takes the keys itself
] as const;

/** Gone since 2026-12-09 (a) and (c), or earlier. */
export const REMOVED_EARLIER = [
  'orders-lock',
  'orders-select-blocked',
  'orders-make-draft',
  'rail-callout',
  'invoice-split-selected',
  'invoice-split-hint',
  'invoice-split-open',
  'invoice-order-select',
  'invoice-order-remove',
  'invoice-select-all',
  'invoice-remove-selected',
  'invoice-bulk',
  'orders-pill-open',
  'orders-pill-invoiced',
  'orders-pill-voided',
  'orders-narrow',
  'orders-narrow-all',
  'invoices-filter-VOIDED',
  'order-save-list',
  'toolbar-save-list',
] as const;

export const REMOVED_IDS: readonly string[] = [...REMOVED_IN_2026_12_10, ...REMOVED_EARLIER];

/** Words the app no longer shows. */
export const REMOVED_WORDS = ['Select orders from one customer to group', 'Tick DOs on a draft invoice to move them to another draft.'] as const;
