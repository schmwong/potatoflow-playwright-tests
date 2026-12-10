/**
 * @fileoverview TheAccountMenu: Questions about the account menu with Timeline style and Card density, and about
 * the density the lists keep (contract 5.2c, 5.2d, 2026-12-10 (d)).
 * @module questions/account/TheAccountMenu
 * @category Questions
 */
import { VIEW_PREFERENCES_KEY } from '../../abilities/BrowseTheWeb';
import { CheckAgainstNote } from '../../checks/CheckAgainstNote';
import { CheckBrowser } from '../../checks/CheckBrowser';
import { CheckElement } from '../../checks/CheckElement';
import { CheckLayout } from '../../checks/CheckLayout';
import { AttributeOf } from '../common/AttributeOf';
import { Observation } from '../common/Observation';
import { MEMORY } from '../../support/memory';
import { InvoicesLocators } from '../../ui/locators/invoices';
import { OrdersLocators } from '../../ui/locators/orders';
import { AccountMenuLocators as Menu } from '../../ui/locators/shell';

export type Density = 'comfortable' | 'compact' | 'condensed';

export const TheAccountMenu = {
  hasTheHeadings: () =>
    Observation.that('the account menu has the headings Timeline style and Card density', (actor) =>
      actor.checks(
        CheckElement.of(Menu.headingTimeline, 'the heading Timeline style').isShown(),
        CheckElement.of(Menu.headingDensity, 'the heading Card density').isShown(),
      ),
    ),

  /** Two timeline choices and three density choices, all radios. */
  hasTwoTimelineAndThreeDensityChoices: () =>
    Observation.that('the account menu has 2 timeline choices and 3 density choices', (actor) =>
      actor.checks(
        CheckElement.of(Menu.radios, 'the radio choices in the menu').hasCount(5),
        CheckElement.of(Menu.timelineClassic, 'Classic').isShown(),
        CheckElement.of(Menu.timelineRuler, 'Ruler').isShown(),
        CheckElement.of(Menu.densityComfortable, 'Comfortable').isShown(),
        CheckElement.of(Menu.densityCompact, 'Compact').isShown(),
        CheckElement.of(Menu.densityCondensed, 'Condensed').isShown(),
      ),
    ),

  hasClassicAndComfortableChosen: () =>
    Observation.that('Classic and Comfortable are the choices made', (actor) =>
      actor.checks(
        CheckElement.of(Menu.timelineClassic, 'Classic').hasAttribute('aria-checked', 'true'),
        CheckElement.of(Menu.timelineRuler, 'Ruler').hasAttribute('aria-checked', 'false'),
        CheckElement.of(Menu.densityComfortable, 'Comfortable').hasAttribute('aria-checked', 'true'),
        CheckElement.of(Menu.densityCompact, 'Compact').hasAttribute('aria-checked', 'false'),
        CheckElement.of(Menu.densityCondensed, 'Condensed').hasAttribute('aria-checked', 'false'),
      ),
    ),

  hasEveryEntryAtLeast48High: () =>
    Observation.that('every entry in the account menu is at least 48 px high', (actor) =>
      actor.checks(CheckLayout.of(Menu.everyEntry, 'an entry of the account menu').everyIsAtLeastHigh(48)),
    ),

  isClosed: () => Observation.that('the account menu is closed', (actor) => actor.checks(CheckElement.of(Menu.list, 'the account menu').isAbsent())),

  /** The order list is drawn at this density. */
  makesTheOrderListDensity: (density: Density) =>
    Observation.that(`the delivery order list has the density ${density}`, (actor) =>
      actor.checks(CheckElement.of(OrdersLocators.list, 'the order list').hasAttribute('data-density', density)),
    ),

  makesTheInvoiceListDensity: (density: Density) =>
    Observation.that(`the invoice list has the density ${density}`, (actor) =>
      actor.checks(CheckElement.of(InvoicesLocators.list, 'the invoice list').hasAttribute('data-density', density)),
    ),

  /** The density is as the actor noted it (a Control-wheel must not change it). */
  leavesTheDensityAsNoted: () =>
    Observation.that('the density of the delivery order list is as noted', (actor) =>
      actor.checks(CheckAgainstNote.isUnchanged('the density of the order list', MEMORY.density, AttributeOf.first(OrdersLocators.list, 'data-density'))),
    ),

  /** The density is kept in local storage, so it survives a reload. */
  keepsTheDensityInLocalStorage: (density: Density) =>
    Observation.that(`local storage keeps the density ${density}`, (actor) =>
      actor.checks(CheckBrowser.keepsInLocalStorage(VIEW_PREFERENCES_KEY, 'density', density)),
    ),

  /** The page did not cancel a wheel turned with Control held, so the browser's own zoom works. */
  leavesTheBrowserZoomAlone: () =>
    Observation.that('the page did not cancel the wheel', (actor) => actor.checks(CheckBrowser.sawControlWheelUncancelled())),
};
