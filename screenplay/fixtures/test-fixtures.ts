/**
 * @fileoverview Playwright test fixtures that hand each spec its Screenplay actors.
 * @module fixtures/test-fixtures
 * @category Fixtures
 *
 * Every spec imports `test` and `expect` from here, never from `@playwright/test`.
 *
 * - `visitor`: a browser with nothing stored (whoever opens the app for the first time). Its own page and context per test.
 * - `manager`, `viewer`, `admin`: a seeded person whose browser was signed in the real way, through the run's enrolment helper
 *   (`enrolment.fixture.ts`, contract section 3). The page is kept for the whole worker; the actor is new for each test,
 *   with a fresh memory, and the page is put back to a known start first (`BrowseTheWeb.startAfresh()`).
 * - `apiActor(person)`: an actor who calls the HTTP routes as a seeded person (or as nobody, with `null`).
 * - `freshBrowser`: a browser of the test's own, enrolled as the manager for this test only, with a second tab on
 *   request. For tests of the local database (a second tab, a closed tab, the first catch-up), which must not be run
 *   on a worker's shared page. Each costs an enrolment (about six a minute are allowed), so use it sparingly.
 *
 * The run itself is isolated by the harness (one throw-away server and database per run on a loopback address).
 */
import type { BrowserContext, Page } from '@playwright/test';
import { BrowseTheWeb } from '../abilities/BrowseTheWeb';
import { CallAPI } from '../abilities/CallAPI';
import { Actor } from '../core/Actor';
import type { Task } from '../core/Task';
import { BringTheDirectoryBack } from '../tasks/enrolment/BringTheDirectoryBack';
import { MEMORY } from '../support/memory';
import { seedWorld } from '../../tests/support/env';
import type { Person } from '../../tests/support/people';
import { seededPerson } from '../../tests/support/seed';
import { managerOf, SEEDED_PEOPLE, test as enrolmentTest, type SeededPersonName } from './enrolment.fixture';

/** A browser of the test's own (see `freshBrowser` above). Its contexts are closed when the test ends. */
export interface FreshBrowser {
  /** Enrol a new browser as the manager of this run's world. The actor is on the first screen, caught up unless asked not to wait. */
  ofTheManager(options?: { leaveTheFirstCatchUpRunning?: boolean }): Promise<Actor>;
  /**
   * A browser of the test's own whose directory pull fails (the masthead recipe), so it holds the orders and the customers but no
   * masthead. Each comes with the task that lets the directory through again.
   */
  withoutTheDirectory: {
    ofTheManager(): Promise<BrowserWithoutMastheads>;
    ofTheViewer(): Promise<BrowserWithoutMastheads>;
  };
  /** A second, blank tab of the same browser as `actor`: it shares the sign-in and the local database. */
  secondTabOf(actor: Actor): Promise<Actor>;
}

/** A fresh browser that cannot get the directory, and the task that gives it back. */
export interface BrowserWithoutMastheads {
  actor: Actor;
  bringTheDirectoryBack: Task;
}

interface Fixtures {
  /** A browser with nothing stored. */
  visitor: Actor;
  /** The manager of this run's world (Anna, or Mei in the seven-year world), signed in. */
  manager: Actor;
  /** Vic, a viewer, signed in. */
  viewer: Actor;
  /** The account admin, signed in. Set up once per run (contract section 3), so use this in few tests. */
  admin: Actor;
  /** An actor who calls the HTTP routes as `person`, or as nobody when `null`. */
  apiActor: (person: Person | null) => Actor;
  /** A browser of the test's own, enrolled on request. */
  freshBrowser: FreshBrowser;
}

export const test = enrolmentTest.extend<Fixtures>({
  visitor: async ({ page }, use) => {
    const browse = await BrowseTheWeb.using(page).instrument();
    await use(Actor.named('The visitor').whoCan(browse));
  },

  manager: async ({ managerPage }, use) => {
    await signedIn(managerPage, managerOf(seedWorld()), 'manager', use);
  },

  viewer: async ({ vicPage }, use) => {
    await signedIn(vicPage, SEEDED_PEOPLE.vic, 'viewer', use);
  },

  admin: async ({ adminPage }, use) => {
    await signedIn(adminPage, SEEDED_PEOPLE.admin, 'account admin', use);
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

  freshBrowser: async ({ enrolledBrowsers }, use) => {
    const contexts: BrowserContext[] = [];
    await use({
      ofTheManager: async (options) => {
        const { context, actor } = await enrolledBrowsers.enrolAFreshContext(managerOf(seedWorld()), options?.leaveTheFirstCatchUpRunning ?? false);
        contexts.push(context);
        return actor;
      },
      withoutTheDirectory: {
        ofTheManager: async () => {
          const { context, actor } = await enrolledBrowsers.enrolAFreshContext(managerOf(seedWorld()), false, { withoutTheDirectory: true });
          contexts.push(context);
          return { actor, bringTheDirectoryBack: BringTheDirectoryBack.on(context) };
        },
        ofTheViewer: async () => {
          const { context, actor } = await enrolledBrowsers.enrolAFreshContext(SEEDED_PEOPLE.vic, false, { withoutTheDirectory: true });
          contexts.push(context);
          return { actor, bringTheDirectoryBack: BringTheDirectoryBack.on(context) };
        },
      },
      secondTabOf: async (actor) => Actor.named(`${actor} (second tab)`).whoCan(await actor.abilityTo(BrowseTheWeb).inANewTab()),
    });
    for (const context of contexts) await context.close();
  },
});

/** A new actor for this test on the worker's signed-in page, which is first put back to a known start. */
async function signedIn(page: Page, name: SeededPersonName, role: string, use: (actor: Actor) => Promise<void>): Promise<void> {
  const person = seededPerson(name);
  const browse = BrowseTheWeb.using(page);
  await browse.startAfresh();
  const actor = Actor.named(`${person.displayName} (${role})`).whoCan(browse);
  actor.remember(MEMORY.signedInAs, person.userId);
  try {
    await use(actor);
  } finally {
    browse.release();
  }
}

export { expect } from '@playwright/test';
