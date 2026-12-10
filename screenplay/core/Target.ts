/**
 * @fileoverview Target: a locator factory. Every Target is defined in `screenplay/ui/locators/` and nowhere
 * else; tasks, checks and questions receive one and never build a selector (locator policy).
 * @module core/Target
 * @category Core
 */
import type { Locator, Page } from '@playwright/test';

export type Target = (page: Page) => Locator;
