/**
 * @fileoverview Business tasks on the order and invoice lists: what a manager or viewer does to read them.
 * @module tasks/business/lists
 */
import type { Task } from '../../core/types';
import { Click } from '../../interactions/Click';
import { Open } from '../../interactions/Browser';
import { AccountMenu, Home } from '../../ui/targets';
import { doing } from '../compose';
import { ChooseFromAccountMenu } from '../technical/widgets';

export const OpenTheApp = { now: (): Task => doing('opens the app', Open.theApp()) };

/** From the first screen to the delivery-order list. */
export const OpenTheOrdersList = { now: (): Task => doing('opens the delivery orders', Click.on(Home.orders, 'Delivery orders')) };

export const OpenTheInvoicesList = { now: (): Task => doing('opens the invoices', Click.on(Home.invoices, 'Invoices')) };

/** The account menu holds the timeline style and the card density since 2026-12-10 (d). */
export const ChooseTimelineStyle = {
  classic: (): Task => ChooseFromAccountMenu.item(AccountMenu.timelineClassic, 'the Classic timeline'),
  ruler: (): Task => ChooseFromAccountMenu.item(AccountMenu.timelineRuler, 'the Ruler timeline'),
};

export const ChooseCardDensity = {
  comfortable: (): Task => ChooseFromAccountMenu.item(AccountMenu.densityComfortable, 'Comfortable cards'),
  compact: (): Task => ChooseFromAccountMenu.item(AccountMenu.densityCompact, 'Compact cards'),
  condensed: (): Task => ChooseFromAccountMenu.item(AccountMenu.densityCondensed, 'Condensed cards'),
};
