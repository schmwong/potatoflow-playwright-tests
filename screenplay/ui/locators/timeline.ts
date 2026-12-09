/**
 * @fileoverview Locators for the Classic scrubber, a keyboard slider since 2026-12-10 (contract 5.2d).
 * @module ui/locators/timeline
 */
import { byTestId } from './byTestId';

export const TimelineLocators = {
  ordersTrack: byTestId('orders-timeline'),
  invoicesTrack: byTestId('invoices-timeline'),
  hoverPill: byTestId('timeline-hover-pill'),
  /** The rail of the other mode: present only in Ruler mode. */
  rulerRail: byTestId('orders-rail'),
} as const;
