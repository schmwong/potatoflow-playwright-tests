/**
 * @fileoverview Small helpers shared by the step files. Not step definitions.
 * @module steps/support
 */
import { MemoryKey } from '../screenplay/core/Actor';
import type { Target } from '../screenplay/core/types';
import type { Cast } from '../screenplay/fixtures/Cast';
import { nthOf, orderCardsBilledTo } from '../screenplay/ui/targets';

export const CARD_ORDER = MemoryKey.of<(string | null)[]>('the order of the cards');
export const GLIDES_SO_FAR = MemoryKey.of<number>('how many cards had glided');
export const DENSITY_NOTED = MemoryKey.of<string | null>('the density of the order list');
export const INVOICE_NUMBER_NOTED = MemoryKey.of<string>('the number of an invoice');

/** The n-th delivery-order card (0 is first) of a customer named by its alias in this scenario. */
export function orderCard(cast: Cast, alias: string, n: number): Target {
  return nthOf(orderCardsBilledTo(cast.customer(alias).name), n);
}

/** "the first order", "the second order", "the only order" (a customer with one order: the first). */
export const ordinal: Record<string, number> = { first: 0, only: 0, second: 1, third: 2 };
