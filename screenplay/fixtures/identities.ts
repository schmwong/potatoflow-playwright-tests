/**
 * @fileoverview Role profiles: which seeded person stands for a role, and where that person's browser state comes from.
 * @module fixtures/identities
 *
 * Two kinds of identity exist for a seeded person (contract sections 2 and 3):
 *  - **HTTP**: a ready-made `Authorization` header in `E2E_AUTH_<PERSON>`. Always available in a contract run.
 *  - **Browser**: a Playwright `storageState` file in `E2E_STORAGE_STATE_<PERSON>` (same `<PERSON>` suffix).
 *    A contract run does not supply one: it has no way to enrol a browser as a seeded person (section 2,
 *    "Missing"). Until it does, a scenario that needs a signed-in browser is skipped with that reason, in
 *    the open, and runs as soon as the variable points at a state file.
 *
 * The state files are auth state: they stay on the machine that made them, in `playwright/.auth/`
 * (git-ignored), and are never printed.
 */
import { existsSync } from 'node:fs';
import { PEOPLE, type Person } from '../../tests/support/people';

/**
 * The roles the contract knows: `manager`, `viewer` and the account admin. There is no "operator" role in
 * the contract; a scenario that says operator has no seeded person behind it.
 */
export const PROFILES = {
  manager: PEOPLE.anna,
  viewer: PEOPLE.vic,
  admin: PEOPLE.admin,
} as const satisfies Record<string, Person>;

export type RoleProfile = keyof typeof PROFILES;

export const isRoleProfile = (word: string): word is RoleProfile => word in PROFILES;

export const storageStateVariable = (person: Person): string => `E2E_STORAGE_STATE_${person.suffix}`;

/** The path of the saved browser state for a person, or undefined when none is supplied or the file is missing. */
export function storageStateFor(person: Person): string | undefined {
  const path = process.env[storageStateVariable(person)];
  return path && existsSync(path) ? path : undefined;
}

export const noBrowserIdentityReason = (role: RoleProfile): string =>
  `No browser identity for the ${role}: a contract run cannot enrol a browser as a seeded person (contract section 2, "Missing"). ` +
  `Set ${storageStateVariable(PROFILES[role])} to a saved storage state to run this scenario.`;
