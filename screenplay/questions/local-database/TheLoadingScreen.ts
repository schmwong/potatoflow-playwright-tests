/**
 * @fileoverview TheLoadingScreen: what a tab shows after it was refused the local database and Retry was pressed.
 * @module questions/local-database/TheLoadingScreen
 * @category Questions
 *
 * A set-up browser opens on the picker after every load (contract 5.1), so a tab that got the database after Retry
 * shows `screen-picker` and no longer `startup-failed`.
 */
import { expect } from '@playwright/test';
import { BrowseTheWeb } from '../../abilities/BrowseTheWeb';
import { Observation } from '../common/Observation';
import { StartupLocators } from '../../ui/locators/enrolment';
import { ScreenLocators } from '../../ui/locators/shell';

/** Retry may take a few tries inside the app before the database is free. */
const OPENS_WITHIN_MS = 30_000;

export const TheLoadingScreen = {
  /** The tab moved on from "could not open" to the picker. */
  gaveWayToThePicker: () =>
    Observation.that('the tab opened the app on the picker after Retry', async (actor) => {
      const page = actor.abilityTo(BrowseTheWeb).getPage();
      await expect(ScreenLocators.picker(page), 'the picker is shown after Retry').toBeVisible({ timeout: OPENS_WITHIN_MS });
      await expect(StartupLocators.failed(page), '"could not open" is gone after Retry').toHaveCount(0);
    }),
};
