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
  /** UAT world only (since 2026-12-13 (c)): the made-up main contractor mastheads, with the `code`s of the customers they are attached to. */
  mastheads?: { label: string; heading: string; hasLogo: boolean; customers: string[] }[];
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

/** A main contractor masthead of the seven-year world, with the customers it is attached to read by name from `parties`. */
export interface SeededMasthead {
  label: string;
  heading: string;
  hasLogo: boolean;
  customers: { code: string; name: string }[];
}

/**
 * The made-up mastheads the `uat` world holds (contract 2026-12-13 (c)): their names, headings, whether they have a logo, and the
 * customers they are attached to. Empty in the small `e2e` world, which has none. Read the codes here; never hard-code them.
 */
export function seededMastheads(): SeededMasthead[] {
  const summary = readSeedSummary();
  return (summary.mastheads ?? []).map((masthead) => ({
    label: masthead.label,
    heading: masthead.heading,
    hasLogo: masthead.hasLogo,
    customers: masthead.customers.map((code) => {
      const party = summary.parties.find((p) => p.code === code);
      if (!party) throw new Error(`The seed summary lists a masthead for the customer code ${code}, which is not in parties.`);
      return { code, name: party.name };
    }),
  }));
}

/** The seeded masthead with this name (the name staff see), or an error saying the run's world does not hold it. */
export function seededMastheadNamed(label: string): SeededMasthead {
  const found = seededMastheads().find((masthead) => masthead.label === label);
  if (!found) throw new Error(`The seed of this run (world: ${readSeedSummary().world ?? 'e2e'}) has no masthead named ${label}.`);
  return found;
}

/** The name of the n-th customer (from 0) a seeded masthead is attached to. */
export function customerOfMasthead(masthead: SeededMasthead, n: number): string {
  const customer = masthead.customers[n];
  if (!customer) throw new Error(`The seeded masthead ${masthead.label} has ${masthead.customers.length} customer(s), not ${n + 1}.`);
  return customer.name;
}

/** The names of the customers the seed made (`parties`), as the invoice cards read them. A test of the same run makes customers of its own. */
export function seededCustomerNames(): string[] {
  return readSeedSummary().parties.map((party) => party.name);
}
