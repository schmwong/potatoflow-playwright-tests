/**
 * @fileoverview TheLoadingScreen: why a tab was refused the local database, and what it shows after Retry.
 * @module questions/local-database/TheLoadingScreen
 * @category Questions
 *
 * A set-up browser opens on the picker after every load (contract 5.1), so a tab that got the database after Retry
 * shows `screen-picker` and no longer `startup-failed`. Why it was refused is `data-reason` on `startup-error`, with the
 * words of its `h1` and `p` (contract section 3, "When the local records are in use", 2026-12-11 (c)).
 */
import { expect } from '@playwright/test';
import { BrowseTheWeb } from '../../abilities/BrowseTheWeb';
import { CheckElement } from '../../checks/CheckElement';
import { Observation } from '../common/Observation';
import { StartupLocators } from '../../ui/locators/enrolment';
import { ScreenLocators } from '../../ui/locators/shell';

/** Retry may take a few tries inside the app before the database is free. */
const OPENS_WITHIN_MS = 30_000;

/** The `in-use` words, exactly as the contract gives them. */
const IN_USE_HEADING = 'PotatoFlow is open in another tab or window.';
const IN_USE_SENTENCE = 'This browser can use PotatoFlow in one tab at a time. Close the other one, then press Retry. Anything you saved is kept.';

/** The whole text of an element, ignoring the spaces around it. */
const exactly = (words: string): RegExp => new RegExp(`^\\s*${words.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`);

export const TheLoadingScreen = {
  /** The tab says the app is open in another tab or window, with the `in-use` words and Retry; not a connection problem. */
  saysTheAppIsOpenInAnotherTab: () =>
    Observation.that('the tab says PotatoFlow is open in another tab or window, with Retry', (actor) =>
      actor.checks(
        CheckElement.of(StartupLocators.error, 'the loading failure').hasAttribute('data-reason', 'in-use'),
        CheckElement.of(StartupLocators.errorHeading, 'its heading').hasText(exactly(IN_USE_HEADING)),
        CheckElement.of(StartupLocators.errorSentence, 'its sentence').hasText(exactly(IN_USE_SENTENCE)),
        CheckElement.of(StartupLocators.retry, 'Retry').hasText('Retry'),
        CheckElement.of(StartupLocators.retry, 'Retry').isEnabled(),
      ),
    ),

  /** The tab moved on from "could not open" to the picker. */
  gaveWayToThePicker: () =>
    Observation.that('the tab opened the app on the picker after Retry', async (actor) => {
      const page = actor.abilityTo(BrowseTheWeb).getPage();
      await expect(ScreenLocators.picker(page), 'the picker is shown after Retry').toBeVisible({ timeout: OPENS_WITHIN_MS });
      await expect(StartupLocators.failed(page), '"could not open" is gone after Retry').toHaveCount(0);
    }),
};
