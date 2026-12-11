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

/**
 * The window size each page had the first time it was handed to a test. A page lives for the whole worker and one test may
 * resize it (a phone-sized window), so a later ability must not take the leftover size as the starting one.
 */
const FIRST_WINDOW_SIZE = new WeakMap<Page, ReturnType<Page['viewportSize']>>();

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
    if (!FIRST_WINDOW_SIZE.has(page)) FIRST_WINDOW_SIZE.set(page, page.viewportSize());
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
   * context holds the sign-in): forget the view preferences a test chose, drop any emulated motion setting, put back the
   * window size a test changed, and leave the app (`about:blank`), so the next test opens it afresh. Its sign-in and its
   * local data stay.
   */
  async startAfresh(): Promise<void> {
    await this.page.emulateMedia({ reducedMotion: null });
    const firstSize = FIRST_WINDOW_SIZE.get(this.page);
    if (firstSize) await this.page.setViewportSize(firstSize);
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

  /**
   * A second tab of the same browser: a new page in this page's context, so it shares the sign-in and the local
   * database (contract section 3, "OPFS lock"). It starts blank; the caller closes it with `closeThePage()` or with
   * the context.
   */
  async inANewTab(): Promise<BrowseTheWeb> {
    return BrowseTheWeb.using(await this.page.context().newPage());
  }

  /** Close this tab, as a person closes it: the page lets go of whatever it held. */
  async closeThePage(): Promise<void> {
    this.release();
    await this.page.close();
  }

  /**
   * Start writing down every whole number the elements with these test ids show, from now until the page is left,
   * across screen changes within the page. A value is written only when it differs from the one before it, and an
   * element that is not on the screen, or shows no digits, writes nothing. Numbers only: no other text leaves the page.
   */
  async startRecordingTheNumbersOf(testIds: readonly string[]): Promise<void> {
    await this.page.evaluate((ids) => {
      const seen: Record<string, number[]> = Object.fromEntries(ids.map((id) => [id, [] as number[]]));
      const read = (): void => {
        for (const id of ids) {
          const digits = (document.querySelector(`[data-testid="${id}"]`)?.textContent ?? '').replace(/[^\d]/g, '');
          if (!digits) continue;
          const value = Number(digits);
          const list = seen[id];
          if (list && list[list.length - 1] !== value) list.push(value);
        }
      };
      read();
      new MutationObserver(read).observe(document.documentElement, { subtree: true, childList: true, characterData: true });
      Object.defineProperty(window, '__e2eNumbers', { value: seen, configurable: true });
    }, testIds);
  }

  /** The numbers written down so far for `testId` by `startRecordingTheNumbersOf`, oldest first. */
  async recordedNumbersOf(testId: string): Promise<number[]> {
    return this.page.evaluate((id) => (window as unknown as { __e2eNumbers?: Record<string, number[]> }).__e2eNumbers?.[id] ?? [], testId);
  }
}
