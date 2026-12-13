/**
 * @fileoverview Worker-scoped fixtures that give each seeded person one signed-in browser page for the whole worker.
 * @module fixtures/enrolment.fixture
 * @category Fixtures
 *
 * Why worker scope (contract section 3, "Signing a browser in"):
 *  - A signed-in browser cannot be saved and replayed: its keys are non-extractable `CryptoKey`s in IndexedDB, its token
 *    rotates, and its data lives in OPFS. `storageState` carries none of it, so there is no global set-up that signs in.
 *  - The server allows about six enrolments a minute, and the admin can be set up once per run. So each
 *    (worker, person) pair enrols **at most once**: the first test that needs the person pays for it, the rest reuse it.
 *  - One context per person, holding one PotatoFlow page (the OPFS lock): tests never open a second page in it.
 *
 * Between tests the page is not recreated: the actor fixtures in `test-fixtures.ts` call `BrowseTheWeb.startAfresh()`,
 * which leaves the app and forgets the view preferences, and each test opens the app again in its Given.
 *
 * In the seven-year world (`E2E_SEED_WORLD=uat`) enrolment also waits for the first sync, and the manager is Mei, not Anna.
 * A failed test restarts the worker, and the next worker enrols again: with many failures in a row the set-up screen may
 * say "Too many tries", which `EnrolDevice` waits out.
 */
import { devices, test as base, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { BrowseTheWeb } from '../abilities/BrowseTheWeb';
import { UseControlApi } from '../abilities/UseControlApi';
import { Actor } from '../core/Actor';
import { EnrolDevice } from '../tasks/enrolment/EnrolDevice';
import { baseUrl, controlUrl, seedWorld } from '../../tests/support/env';
import { readSeedSummary } from '../../tests/support/seed';

/** The seeded people a browser can be enrolled as, by their environment names (contract section 3). */
export const SEEDED_PEOPLE = {
  anna: 'MANAGER_ANNA',
  ben: 'MANAGER_BEN',
  vic: 'VIEWER_VIC',
  admin: 'ADMIN',
  /** Seven-year world only. */
  mei: 'MANAGER_MEI',
} as const;

export type SeededPersonName = (typeof SEEDED_PEOPLE)[keyof typeof SEEDED_PEOPLE];

/** The manager of a world: Anna in the small world, Mei in the seven-year world. The viewer is Vic in both. */
export const managerOf = (world: 'e2e' | 'uat'): SeededPersonName => (world === 'uat' ? SEEDED_PEOPLE.mei : SEEDED_PEOPLE.anna);

/** Enrolment, with the back-off for "Too many tries" and the seven-year world's first sync, may take minutes. */
const ENROLMENT_TIMEOUT_MS = 300_000;

/** The request that brings a computer the mastheads (contract, seed section: "A browser that has not received a masthead"). */
export const DIRECTORY_PULL = '**/api/directory/pull**';

/** The signed-in browsers of one worker: one context and one page per person, enrolled on first use. */
export class EnrolledBrowsers {
  private readonly pages = new Map<string, Promise<Page>>();
  private readonly contexts: BrowserContext[] = [];

  constructor(
    private readonly browser: Browser,
    private readonly control: UseControlApi,
  ) {}

  /** The page signed in as `person`, enrolling a fresh context the first time it is asked for. */
  pageOf(person: SeededPersonName): Promise<Page> {
    let page = this.pages.get(person);
    if (!page) {
      page = this.enrol(person);
      this.pages.set(person, page);
    }
    return page;
  }

  async closeAll(): Promise<void> {
    for (const context of this.contexts) await context.close();
  }

  /**
   * A browser of its own for one test: a new context enrolled as `person`, not shared with any other test. For a test
   * that opens a second tab, closes a tab, or needs the first catch-up still running, none of which a worker's shared
   * page may be put through. With `leaveTheFirstCatchUpRunning` the actor is on the first screen as soon as it shows.
   * The caller closes the context at the end of the test.
   */
  async enrolAFreshContext(
    person: SeededPersonName,
    leaveTheFirstCatchUpRunning: boolean,
    options?: { withoutTheDirectory?: boolean },
  ): Promise<{ context: BrowserContext; actor: Actor }> {
    const context = await this.browser.newContext({ ...devices['Desktop Chrome'], baseURL: baseUrl() });
    // The masthead recipe (contract 5.2j and the seed section): the directory pull answers 503 from before the first page loads, so
    // the browser holds the orders and customers but no masthead. A 503 is answered, never an abort: an abort leaves the sync line "Offline".
    if (options?.withoutTheDirectory) await context.route(DIRECTORY_PULL, (route) => route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ code: 'UNAVAILABLE' }) }));
    const browse = await BrowseTheWeb.using(await context.newPage()).instrument();
    const actor = Actor.named(`The new browser of ${person}`).whoCan(browse, this.control);
    const enrol = EnrolDevice.as(person);
    await actor.attemptsTo(leaveTheFirstCatchUpRunning ? enrol.leavingTheFirstCatchUpRunning() : enrol);
    return { context, actor };
  }

  private async enrol(person: SeededPersonName): Promise<Page> {
    const context = await this.browser.newContext({ ...devices['Desktop Chrome'], baseURL: baseUrl() });
    this.contexts.push(context);
    // The page instrument goes in once per context, before the first load; every later load of this page keeps it.
    const browse = await BrowseTheWeb.using(await context.newPage()).instrument();
    const enroller = Actor.named(`The browser of ${person}`).whoCan(browse, this.control);
    const ordersAfterFirstSync = seedWorld() === 'uat' ? readSeedSummary().counts?.deliveryOrders : undefined;
    await enroller.attemptsTo(
      ordersAfterFirstSync === undefined ? EnrolDevice.as(person) : EnrolDevice.as(person).thenWaitForTheFirstSyncOf(ordersAfterFirstSync),
    );
    browse.release();
    return browse.getPage();
  }
}

export interface EnrolmentWorkerFixtures {
  /** The pool behind the pages below. Specs do not use it. */
  enrolledBrowsers: EnrolledBrowsers;
  /** Anna, a manager (small world). */
  annaPage: Page;
  /** Ben, a manager on another device (small world). */
  benPage: Page;
  /** Vic, a viewer (both worlds). */
  vicPage: Page;
  /** The account admin. Set up once per run: a second worker, or a worker restarted after a failure, is refused (`ADMIN_EXISTS`). */
  adminPage: Page;
  /** Mei, a manager (seven-year world). */
  meiPage: Page;
  /** The manager of this run's world: Anna's page in the small world, Mei's in the seven-year world. */
  managerPage: Page;
}

type PageFixture = [
  (fixtures: { enrolledBrowsers: EnrolledBrowsers }, use: (page: Page) => Promise<void>) => Promise<void>,
  { scope: 'worker'; timeout: number },
];

/** A worker-scoped page signed in as `person`, with time enough to enrol. */
const pageFixture = (person: SeededPersonName): PageFixture => [
  async ({ enrolledBrowsers }, use) => {
    await use(await enrolledBrowsers.pageOf(person));
  },
  { scope: 'worker', timeout: ENROLMENT_TIMEOUT_MS },
];

export const test = base.extend<object, EnrolmentWorkerFixtures>({
  enrolledBrowsers: [
    async ({ browser, playwright }, use) => {
      const request = await playwright.request.newContext({ baseURL: controlUrl() });
      const browsers = new EnrolledBrowsers(browser, UseControlApi.at(request));
      await use(browsers);
      await browsers.closeAll();
      await request.dispose();
    },
    { scope: 'worker' },
  ],
  annaPage: pageFixture(SEEDED_PEOPLE.anna),
  benPage: pageFixture(SEEDED_PEOPLE.ben),
  vicPage: pageFixture(SEEDED_PEOPLE.vic),
  adminPage: pageFixture(SEEDED_PEOPLE.admin),
  meiPage: pageFixture(SEEDED_PEOPLE.mei),
  managerPage: [
    async ({ enrolledBrowsers }, use) => {
      await use(await enrolledBrowsers.pageOf(managerOf(seedWorld())));
    },
    { scope: 'worker', timeout: ENROLMENT_TIMEOUT_MS },
  ],
});
