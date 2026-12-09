/**
 * @fileoverview Questions an actor can ask about the page. They read and return; they never assert.
 * @module questions/page
 *
 * Assertions live in `screenplay/checks/Ensure.ts` (they retry) and in the step files (`expect` on a value
 * a question returned). A value read here is never put in a report title.
 */
import type { Actor } from '../core/Actor';
import type { Question, Target } from '../core/types';
import { BrowseTheWeb, type PageInstrumentReading } from '../abilities/BrowseTheWeb';

const pageOf = (actor: Actor) => actor.abilityTo(BrowseTheWeb).page;

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

class Reading<T> implements Question<T> {
  constructor(private readonly read: (actor: Actor) => Promise<T>) {}
  answeredBy(actor: Actor): Promise<T> {
    return this.read(actor);
  }
}

export const TheCount = {
  of: (target: Target): Question<number> => new Reading((actor) => target(pageOf(actor)).count()),
};

export const TheText = {
  /** The text of the first match, as a person reads it. */
  of: (target: Target): Question<string> => new Reading((actor) => target(pageOf(actor)).first().innerText()),
  /** The text of every match, in page order. */
  ofAll: (target: Target): Question<string[]> => new Reading((actor) => target(pageOf(actor)).allInnerTexts()),
};

export const TheAttribute = {
  of: (target: Target, name: string): Question<string | null> => new Reading((actor) => target(pageOf(actor)).first().getAttribute(name)),
  /** The attribute of every match, in page order (null where a match has none). */
  ofAll: (target: Target, name: string): Question<(string | null)[]> =>
    new Reading((actor) => target(pageOf(actor)).evaluateAll((nodes, attribute) => nodes.map((node) => node.getAttribute(attribute)), name)),
};

export const TheBox = {
  /** Where the first match is on the page, in CSS pixels. Null while it has no box (not drawn). */
  of: (target: Target): Question<Box | null> => new Reading((actor) => target(pageOf(actor)).first().boundingBox()),
  /** The box of every match, in page order. A match with no box is left out. */
  ofAll: (target: Target): Question<Box[]> =>
    new Reading(async (actor) => {
      const locator = target(pageOf(actor));
      const boxes: Box[] = [];
      for (let i = 0; i < (await locator.count()); i += 1) {
        const box = await locator.nth(i).boundingBox();
        if (box) boxes.push(box);
      }
      return boxes;
    }),
};

export const TheStyle = {
  /** A computed style of the first match, for example `position`, `font-size` or `visibility`. */
  of: (target: Target, property: string): Question<string> =>
    new Reading((actor) => target(pageOf(actor)).first().evaluate((node, name) => getComputedStyle(node).getPropertyValue(name), property)),
  /** Pixels of a computed length, for example `font-size`. NaN when the value is not a length. */
  pixelsOf: (target: Target, property: string): Question<number> =>
    new Reading((actor) =>
      target(pageOf(actor)).first().evaluate((node, name) => Number.parseFloat(getComputedStyle(node).getPropertyValue(name)), property),
    ),
};

export const TheStoredValue = {
  /** A value kept in local storage by the app, read as text. */
  inLocalStorage: (key: string): Question<string | null> => new Reading((actor) => pageOf(actor).evaluate((k) => window.localStorage.getItem(k), key)),
};

export const TheRoomTaken = {
  /**
   * How many direct children of `parent` are hidden (`visibility: hidden`) yet still take room. This is how
   * a reserved-but-empty helper line shows up.
   */
  byHiddenChildrenOf: (children: Target): Question<number> =>
    new Reading((actor) =>
      children(pageOf(actor)).evaluateAll(
        (nodes) =>
          nodes.filter((node) => {
            const style = getComputedStyle(node);
            const box = node.getBoundingClientRect();
            return style.visibility === 'hidden' && box.height > 0;
          }).length,
      ),
    ),
};

export const TheBrowserReport = {
  consoleErrors: (): Question<number> => new Reading(async (actor) => actor.abilityTo(BrowseTheWeb).consoleErrors),
  pageErrors: (): Question<number> => new Reading(async (actor) => actor.abilityTo(BrowseTheWeb).pageErrors),
  instrument: (): Question<PageInstrumentReading> => new Reading((actor) => actor.abilityTo(BrowseTheWeb).readInstrument()),
};
