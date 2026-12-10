/**
 * @fileoverview PersonRef: which person a people task is about, and the people routes' address.
 * @module tasks/server/people/PersonRef
 * @category Tasks
 */
import type { Actor } from '../../../core/Actor';
import { MEMORY } from '../../../support/memory';
import { readSeedSummary } from '../../../../tests/support/seed';

/** The people routes (contract section 4). Only the account admin may call them. */
export const USERS = '/api/admin/users';

export type PersonRef = { id: string } | 'added' | 'seeded-admin';

/** The `userId` a reference stands for. A person added earlier in the same test is remembered by AddAPerson. */
export function personIdOf(actor: Actor, ref: PersonRef): string {
  if (ref === 'added') return actor.mustRecall<string>(MEMORY.thePersonId);
  if (ref === 'seeded-admin') {
    const found = readSeedSummary().people.find((p) => p.role === 'account_admin')?.userId;
    if (!found) throw new Error('The seed summary has no account admin.');
    return found;
  }
  return ref.id;
}
