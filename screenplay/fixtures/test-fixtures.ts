/**
 * @fileoverview Playwright test fixtures that hand each spec its Screenplay actors.
 * @module fixtures/test-fixtures
 * @category Fixtures
 *
 * Every spec imports `test` and `expect` from here, never from `@playwright/test`.
 *
 * - `visitor`: a browser with nothing stored (whoever opens the app for the first time).
 * - `manager`, `viewer`: a seeded person with a signed-in browser (a `storageState` file named by
 *   `E2E_STORAGE_STATE_<PERSON>`). A contract run cannot enrol a browser as a seeded person (contract section 2,
 *   "Missing"), so without that file the test is skipped, with the reason stated.
 * - `apiActor(person)`: an actor who calls the HTTP routes as a seeded person (or as nobody, with `null`). Always
 *   possible in a contract run.
 *
 * Each test gets its own page, context and request context, so nothing is shared between tests. The run itself
 * is isolated by the harness (one throw-away server and database per run on a loopback address).
 */
import { devices, test as base, type BrowserContext } from '@playwright/test';
import { BrowseTheWeb } from '../abilities/BrowseTheWeb';
import { CallAPI } from '../abilities/CallAPI';
import { Actor } from '../core/Actor';
import { baseUrl } from '../../tests/support/env';
import type { Person } from '../../tests/support/people';
import { noBrowserIdentityReason, PROFILES, storageStateFor, type RoleProfile } from './identities';

interface Fixtures {
  /** A browser with nothing stored. */
  visitor: Actor;
  /** The seeded manager (Anna), signed in. Skips the test when no browser identity is supplied. */
  manager: Actor;
  /** The seeded viewer (Vic), signed in. Skips the test when no browser identity is supplied. */
  viewer: Actor;
  /** An actor who calls the HTTP routes as `person`, or as nobody when `null`. */
  apiActor: (person: Person | null) => Actor;
}

export const test = base.extend<Fixtures>({
  visitor: async ({ page }, use) => {
    const browse = await BrowseTheWeb.using(page).instrument();
    await use(Actor.named('The visitor').whoCan(browse));
  },

  manager: async ({ browser }, use) => {
    const { actor, context } = await signedIn('Anna', 'manager', browser);
    await use(actor);
    await context.close();
  },

  viewer: async ({ browser }, use) => {
    const { actor, context } = await signedIn('Vic', 'viewer', browser);
    await use(actor);
    await context.close();
  },

  apiActor: async ({ request }, use) => {
    // One actor per person within a test, so a `test.afterEach` sees what the test remembered.
    const cast = new Map<string, Actor>();
    await use((person) => {
      const key = person ? person.key : 'nobody';
      let actor = cast.get(key);
      if (!actor) {
        actor = Actor.named(person ? person.personId : 'Nobody').whoCan(CallAPI.as(person, request));
        cast.set(key, actor);
      }
      return actor;
    });
  },
});

async function signedIn(name: string, role: RoleProfile, browser: import('@playwright/test').Browser): Promise<{ actor: Actor; context: BrowserContext }> {
  const state = storageStateFor(PROFILES[role]);
  if (!state) {
    test.skip(true, noBrowserIdentityReason(role));
  }
  const context = await browser.newContext({ ...devices['Desktop Chrome'], baseURL: baseUrl(), storageState: state });
  const browse = await BrowseTheWeb.using(await context.newPage()).instrument();
  return { actor: Actor.named(`${name} (${role})`).whoCan(browse), context };
}

export { expect } from '@playwright/test';
