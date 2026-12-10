/**
 * @fileoverview BrowseTheWeb: the ability to drive one browser page.
 * @module abilities/BrowseTheWeb
 *
 * It also records what the page reported while it was used (console errors, uncaught page errors and the
 * counts kept by the page instrument), so a scenario can say "nothing was logged as an error" afterwards.
 * Only counts leave this class: the text of a console message could carry app detail, and this repository
 * is public.
 */
import type { ConsoleMessage, Page } from '@playwright/test';

/** What `PAGE_INSTRUMENT` keeps on `window.__e2e`. Counts and flags only. */
export interface PageInstrumentReading {
  /** Calls to `Element.prototype.animate` (the list's gliding cards). */
  glides: number;
  /** Every wheel event that reached the window: was Ctrl held, and was it cancelled by the page. */
  wheels: { ctrl: boolean; prevented: boolean }[];
}

/**
 * Installed with `addInitScript` before the app loads. It observes and never changes behaviour: it counts
 * calls and forwards them untouched.
 */
export const PAGE_INSTRUMENT = `(() => {
  const state = { glides: 0, wheels: [] };
  Object.defineProperty(window, '__e2e', { value: state, configurable: true });
  const animate = Element.prototype.animate;
  if (typeof animate === 'function') {
    Element.prototype.animate = function (...args) { state.glides += 1; return animate.apply(this, args); };
  }
  window.addEventListener('wheel', (event) => {
    state.wheels.push({ ctrl: event.ctrlKey, prevented: event.defaultPrevented });
  }, { capture: false, passive: true });
})();`;

/**
 * Console errors that are not counted, by the address of the resource that failed. Chrome asks for
 * `/favicon.ico` by itself and logs a 404 as a console error; a contract run serves none (found 2026-12-10,
 * reported in the journal). Nothing else is excluded: any other failed resource still counts.
 */
const IGNORED_FAILED_RESOURCES: readonly RegExp[] = [/\/favicon\.ico$/];

/** Where the app keeps the timeline style and card density (contract 5.2d). */
export const VIEW_PREFERENCES_KEY = 'potatoflow.view-prefs';

export class BrowseTheWeb {
  private consoleErrorCount = 0;
  private pageErrorCount = 0;

  private readonly onConsole = (message: ConsoleMessage): void => {
    if (message.type() !== 'error') return;
    const address = message.location().url;
    if (IGNORED_FAILED_RESOURCES.some((pattern) => pattern.test(address))) return;
    this.consoleErrorCount += 1;
  };

  private readonly onPageError = (): void => {
    this.pageErrorCount += 1;
  };

  private constructor(readonly page: Page) {
    page.on('console', this.onConsole);
    page.on('pageerror', this.onPageError);
  }

  /**
   * Stop counting what the page reports. A worker-scoped page outlives the test that used it; the next test counts
   * afresh with its own ability.
   */
  release(): void {
    this.page.off('console', this.onConsole);
    this.page.off('pageerror', this.onPageError);
  }

  /**
   * Put a page that is kept for the whole worker back to a known start between tests, without a new context (the
   * context holds the sign-in): forget the view preferences a test chose, drop any emulated motion setting, and leave
   * the app (`about:blank`), so the next test opens it afresh. Its sign-in and its local data stay.
   */
  async startAfresh(): Promise<void> {
    await this.page.emulateMedia({ reducedMotion: null });
    if (/^https?:/.test(this.page.url())) {
      await this.page.evaluate((key) => window.localStorage.removeItem(key), VIEW_PREFERENCES_KEY);
    }
    await this.page.goto('about:blank');
  }

  /** Use a page that already exists. Call `instrument()` before the first navigation if the page needs it. */
  getPage(): Page {
    return this.page;
  }

  static using(page: Page): BrowseTheWeb {
    return new BrowseTheWeb(page);
  }

  /** Install the page instrument. Must run before `page.goto`. */
  async instrument(): Promise<this> {
    await this.page.addInitScript(PAGE_INSTRUMENT);
    return this;
  }

  get consoleErrors(): number {
    return this.consoleErrorCount;
  }

  get pageErrors(): number {
    return this.pageErrorCount;
  }

  async readInstrument(): Promise<PageInstrumentReading> {
    return this.page.evaluate(() => (window as unknown as { __e2e: PageInstrumentReading }).__e2e);
  }
}
