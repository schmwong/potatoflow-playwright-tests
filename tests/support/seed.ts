import { readFileSync } from 'node:fs';
import { requireEnv } from './env';

/**
 * The seed summary (contract section 3): a small JSON file named by E2E_SEED_SUMMARY. Read it, never
 * write it, and never hard-code the ids inside it.
 */
export interface SeedSummary {
  /** `e2e` for the small world, `uat` for the seven-year world (since 2026-12-10 (e)). */
  world?: 'e2e' | 'uat';
  /** UAT world only: the day it was made from, and its counts, months and span. Read them; never hard-code them. */
  today?: string;
  counts?: Record<string, number>;
  months?: { month: string; orders: number }[];
  span?: { first: string; last: string };
  people: { name: string; userId: string; displayName: string; role: string; deviceId: string }[];
  parties: { code: string; name: string; id: string; plays: 'billed' | 'receiver' }[];
  deliveryOrders: {
    id: string;
    number: string;
    receiver: string;
    billed: string;
    invoice: null | { status: string; number: string | null };
  }[];
  invoices: { id: string; number: string; status: string; billed: string }[];
}

let cached: SeedSummary | undefined;

export function readSeedSummary(): SeedSummary {
  cached ??= JSON.parse(readFileSync(requireEnv('E2E_SEED_SUMMARY'), 'utf8')) as SeedSummary;
  return cached;
}

/** The seeded person behind an environment name (`MANAGER_ANNA`, `VIEWER_VIC`, ...) in this run's world. */
export function seededPerson(name: string): SeedSummary['people'][number] {
  const person = readSeedSummary().people.find((p) => p.name === name);
  if (!person) throw new Error(`The seed of this run has no person named ${name} (world: ${readSeedSummary().world ?? 'e2e'}).`);
  return person;
}
