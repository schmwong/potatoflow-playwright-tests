/**
 * @fileoverview TheFirstScreenTotals: what the first screen's two chart totals (`centre-total-orders`,
 * `centre-total-invoices`) showed while they were recorded (`RecordTheNumbers`).
 * @module questions/local-database/TheFirstScreenTotals
 * @category Questions
 *
 * Through the first catch-up the totals grow (contract changelog 2026-11-28). So once a total has shown a number it
 * never shows a smaller one, and never 0, even when the person leaves the first screen and comes back mid-way.
 * Messages carry counts only.
 */
import { expect } from '@playwright/test';
import { BrowseTheWeb } from '../../abilities/BrowseTheWeb';
import type { Actor } from '../../core/Actor';
import { Observation } from '../common/Observation';
import { TextOf } from '../common/TextOf';
import { FIRST_SCREEN_TOTAL_IDS, LandingLocators } from '../../ui/locators/enrolment';

type Chart = keyof typeof FIRST_SCREEN_TOTAL_IDS;

const recorded = (actor: Actor, chart: Chart): Promise<number[]> => actor.abilityTo(BrowseTheWeb).recordedNumbersOf(FIRST_SCREEN_TOTAL_IDS[chart]);

/** The first reading after which the total went down (0 included), or -1. */
const firstDrop = (values: number[]): number => values.findIndex((value, index) => index > 0 && value < (values[index - 1] ?? value));

const neverWentDown = async (actor: Actor, chart: Chart): Promise<void> => {
  const values = await recorded(actor, chart);
  expect(values.length, `the ${chart} total was shown at least once while it was recorded`).toBeGreaterThan(0);
  const firstNonZero = values.findIndex((value) => value > 0);
  const zerosAfter = firstNonZero < 0 ? 0 : values.slice(firstNonZero).filter((value) => value === 0).length;
  expect(zerosAfter, `the ${chart} total fell back to 0 after showing a number (${values.length} readings)`).toBe(0);
  expect(firstDrop(values), `the ${chart} total went down at reading ${firstDrop(values) + 1} of ${values.length}`).toBe(-1);
};

export const TheFirstScreenTotals = {
  /** Neither total went down, or back to 0, while recorded; the orders total settled on a number above 0. */
  neverFellBackAndSettled: () =>
    Observation.that('the first screen totals only grew while they were recorded, and settled', async (actor) => {
      await neverWentDown(actor, 'orders');
      await neverWentDown(actor, 'invoices');
      const shown = Number((await actor.asks(TextOf.first(LandingLocators.totalOrders))).replace(/[^\d]/g, ''));
      const orders = await recorded(actor, 'orders');
      expect(shown, 'the orders total settled above 0').toBeGreaterThan(0);
      expect(orders[orders.length - 1], 'the last recorded orders total is the one shown once caught up').toBe(shown);
    }),
};
