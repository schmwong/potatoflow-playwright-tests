/**
 * @fileoverview The Playwright test object for the Gherkin scenarios, with the Cast fixture, and the step keywords.
 * @module fixtures/bdd
 *
 * Steps are glue: they find an actor in the Cast and hand it Screenplay tasks, questions and checks. They
 * contain no selector and no raw Playwright call.
 */
import { test as base, createBdd } from 'playwright-bdd';
import { Cast } from './Cast';

export const test = base.extend<{ cast: Cast }>({
  cast: async ({ browser, playwright, page }, use) => {
    const cast = new Cast(browser, playwright, page);
    await use(cast);
    await cast.dismiss();
  },
});

export const { Given, When, Then } = createBdd(test);
