/**
 * @fileoverview Interactions with the browser itself: open the app, reload it, turn the wheel, ask for
 * reduced motion, set a value in local storage before the app loads. One Playwright call each.
 * @module interactions/Browser
 */
import type { Actor } from '../core/Actor';
import type { Task } from '../core/types';
import { BrowseTheWeb } from '../abilities/BrowseTheWeb';

class BrowserInteraction implements Task {
  constructor(
    private readonly sentence: string,
    private readonly run: (page: import('@playwright/test').Page) => Promise<unknown>,
  ) {}
  describe(): string {
    return this.sentence;
  }
  async performAs(actor: Actor): Promise<void> {
    await this.run(actor.abilityTo(BrowseTheWeb).page);
  }
}

export const Open = {
  /** The app is one page at "/" (contract section 5). */
  theApp: (): Task => new BrowserInteraction('opens the app', (page) => page.goto('/')),
};

export const Reload = {
  thePage: (): Task => new BrowserInteraction('reloads the page', (page) => page.reload()),
};

export const Wheel = {
  /** One turn of the mouse wheel at the pointer. Vertical, in CSS pixels. */
  by: (deltaY: number): Task => new BrowserInteraction('turns the mouse wheel', (page) => page.mouse.wheel(0, deltaY)),
};

export const ReduceMotion = {
  /** `prefers-reduced-motion` on or off, as a person's system setting would be. */
  to: (setting: 'reduce' | 'no-preference'): Task =>
    new BrowserInteraction(`asks the browser for ${setting === 'reduce' ? 'reduced' : 'normal'} motion`, (page) => page.emulateMedia({ reducedMotion: setting })),
};

export const Prime = {
  /** Put a value in local storage before the app loads (the contract allows it for the view preferences). */
  localStorage: (key: string, value: string): Task =>
    new BrowserInteraction('sets a value in local storage before the app loads', (page) =>
      page.addInitScript(([k, v]) => window.localStorage.setItem(k as string, v as string), [key, value]),
    ),
};
