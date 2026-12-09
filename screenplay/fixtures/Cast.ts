/**
 * @fileoverview Cast: the actors of one scenario, and the browser contexts and request contexts behind them.
 * @module fixtures/Cast
 *
 * Every scenario gets its own Cast and so its own contexts. Nothing is shared between scenarios: no cookies,
 * no storage, no pages. The run itself is already isolated by the harness (one throw-away server and one
 * fresh database per run on a loopback address, contract section 1); the Cast keeps scenarios apart inside it.
 */
import { devices, test, type APIRequestContext, type Browser, type BrowserContext, type Page, type PlaywrightWorkerArgs } from '@playwright/test';
import { Actor } from '../core/Actor';
import { BrowseTheWeb } from '../abilities/BrowseTheWeb';
import { CallApi } from '../abilities/CallApi';
import { baseUrl } from '../../tests/support/env';
import { noBrowserIdentityReason, PROFILES, storageStateFor, type RoleProfile } from './identities';

type Playwright = PlaywrightWorkerArgs['playwright'];

export interface Customer {
  name: string;
  phone: string;
}

export class Cast {
  private readonly contexts: BrowserContext[] = [];
  private readonly requests: APIRequestContext[] = [];
  private readonly actors = new Map<string, Actor>();
  private readonly customers = new Map<string, Customer>();

  constructor(
    private readonly browser: Browser,
    private readonly playwright: Playwright,
    /** The page of the test itself: a browser with no stored data. */
    private readonly visitorPage: Page,
  ) {}

  /** A person with a fresh browser and nothing stored: whoever opens the app for the first time. */
  async visitor(name = 'The visitor'): Promise<Actor> {
    const existing = this.actors.get(name);
    if (existing) return existing;
    const browse = await BrowseTheWeb.using(this.visitorPage).instrument();
    const actor = Actor.named(name).whoCan(browse);
    this.actors.set(name, actor);
    return actor;
  }

  /**
   * A seeded person with a signed-in browser (a `storageState` file) and the same person's HTTP header.
   * With no saved state the scenario is skipped, and says why.
   */
  async signedInAs(name: string, role: RoleProfile): Promise<Actor> {
    const existing = this.actors.get(name);
    if (existing) return existing;
    const person = PROFILES[role];
    const state = storageStateFor(person);
    if (!state) {
      test.skip(true, noBrowserIdentityReason(role));
      throw new Error('unreachable: the scenario was skipped');
    }
    const context = await this.browser.newContext({ ...devices['Desktop Chrome'], baseURL: baseUrl(), storageState: state });
    this.contexts.push(context);
    const browse = await BrowseTheWeb.using(await context.newPage()).instrument();
    const actor = Actor.named(`${name} (${role})`).whoCan(browse, CallApi.as(person, await this.requestContextFor(role)));
    this.actors.set(name, actor);
    return actor;
  }

  /** A seeded person who only calls the HTTP routes. Always possible in a contract run. */
  async callingTheApiAs(name: string, role: RoleProfile): Promise<Actor> {
    const existing = this.actors.get(name);
    if (existing) return existing;
    const actor = Actor.named(`${name} (${role}, HTTP)`).whoCan(CallApi.as(PROFILES[role], await this.requestContextFor(role)));
    this.actors.set(name, actor);
    return actor;
  }

  /** For a sentence that names nobody ("the delivery order list is on the Classic timeline"): the one actor with a browser. */
  theOnlyActor(): Actor {
    if (this.actors.size !== 1) {
      throw new Error(`This sentence names nobody, so the scenario needs exactly one actor (it has ${this.actors.size}). Name the actor in the step.`);
    }
    return [...this.actors.values()][0]!;
  }

  actorNamed(name: string): Actor {
    const actor = this.actors.get(name);
    if (!actor) throw new Error(`There is no actor called ${name} in this scenario yet. Name them in a Given step.`);
    return actor;
  }

  /** A customer with a name nobody else in the run has, so scenarios never meet each other's orders. */
  customer(alias: string): Customer {
    let customer = this.customers.get(alias);
    if (!customer) {
      const unique = `${Date.now().toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`.toUpperCase();
      customer = { name: `E2E ${alias} ${unique}`, phone: `9${String(Math.floor(Math.random() * 1e7)).padStart(7, '0')}` };
      this.customers.set(alias, customer);
    }
    return customer;
  }

  /**
   * One request context for each role, so the roles share no cookies or state. The person's header is added
   * by `CallApi` on each call (contract section 3), not stored on the context.
   */
  private async requestContextFor(_role: RoleProfile): Promise<APIRequestContext> {
    const request = await this.playwright.request.newContext({ baseURL: baseUrl() });
    this.requests.push(request);
    return request;
  }

  async dismiss(): Promise<void> {
    await Promise.all(this.contexts.map((context) => context.close()));
    await Promise.all(this.requests.map((request) => request.dispose()));
  }
}
