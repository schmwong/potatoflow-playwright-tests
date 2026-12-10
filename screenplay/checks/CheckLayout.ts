/**
 * @fileoverview CheckLayout: atomic checks on size, space, style and place, in CSS pixels. A half pixel is
 * allowed for sub-pixel layout, so "at least 48" is checked as 47.5.
 * @module checks/CheckLayout
 * @category Checks
 */
import { expect, type Locator } from '@playwright/test';
import { BrowseTheWeb } from '../abilities/BrowseTheWeb';
import type { Actor } from '../core/Actor';
import type { Check } from '../core/Check';
import type { Target } from '../core/Target';

const SUBPIXEL = 0.5;

type Assertion = (locator: Locator, other: Locator | undefined, message: string) => Promise<void>;

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** The boxes of every match that has one, in page order. */
async function boxesOf(locator: Locator): Promise<Box[]> {
  const boxes: Box[] = [];
  const count = await locator.count();
  for (let index = 0; index < count; index += 1) {
    const box = await locator.nth(index).boundingBox();
    if (box) boxes.push(box);
  }
  return boxes;
}

const pixelsOfStyle = (locator: Locator, property: string): Promise<number> =>
  locator.first().evaluate((node, name) => Number.parseFloat(getComputedStyle(node).getPropertyValue(name)), property);

export class CheckLayout implements Check {
  private constructor(
    private readonly target: Target,
    private readonly what: string,
    private readonly sentence: string,
    private readonly assertion: Assertion,
    private readonly other?: Target,
  ) {}

  static of(target: Target, what: string) {
    const make = (sentence: string, assertion: Assertion, other?: Target): CheckLayout => new CheckLayout(target, what, sentence, assertion, other);
    return {
      /** The first match is at least this wide and this high. */
      isAtLeast: (size: { width?: number; height?: number }): CheckLayout =>
        make('is big enough', async (locator, _other, message) => {
          await expect(locator.first(), message).toBeVisible();
          await expect.poll(async () => (await locator.first().boundingBox())?.width ?? 0, { message: `${message} (width)` }).toBeGreaterThanOrEqual((size.width ?? 0) - SUBPIXEL);
          await expect.poll(async () => (await locator.first().boundingBox())?.height ?? 0, { message: `${message} (height)` }).toBeGreaterThanOrEqual((size.height ?? 0) - SUBPIXEL);
        }),
      /** At least one match, and every match is at least this high. */
      everyIsAtLeastHigh: (height: number): CheckLayout =>
        make(`is at least ${height} px high on every match`, async (locator, _other, message) => {
          await expect(locator.first(), message).toBeVisible();
          const boxes = await boxesOf(locator);
          expect(boxes.length, `${message} (matches found)`).toBeGreaterThan(0);
          for (const box of boxes) expect(box.height, message).toBeGreaterThanOrEqual(height - SUBPIXEL);
        }),
      /** The first match is this high, give or take a pixel. */
      isAboutHigh: (height: number): CheckLayout =>
        make(`is about ${height} px high`, async (locator, _other, message) => {
          await expect(locator.first(), message).toBeVisible();
          expect(Math.abs(((await locator.first().boundingBox())?.height ?? 0) - height), message).toBeLessThanOrEqual(1);
        }),
      /** The first match has a computed style of exactly this value, such as `position: sticky`. */
      hasStyle: (property: string, value: string): CheckLayout =>
        make(`has ${property} as expected`, async (locator, _other, message) => {
          await expect(locator.first(), message).toBeVisible();
          expect(await locator.first().evaluate((node, name) => getComputedStyle(node).getPropertyValue(name), property), message).toBe(value);
        }),
      /** The first match has a computed length of at least this many pixels (font-size, font-weight, outline-width). */
      hasStyleOfAtLeast: (property: string, pixels: number): CheckLayout =>
        make(`has ${property} of at least ${pixels}`, async (locator, _other, message) => {
          await expect(locator.first(), message).toBeVisible();
          expect(await pixelsOfStyle(locator, property), message).toBeGreaterThanOrEqual(pixels);
        }),
      /** More than one match, and buttons that sit in one row are this far apart. */
      areApartBy: (gap: number): CheckLayout =>
        make(`are at least ${gap} px apart`, async (locator, _other, message) => {
          await expect(locator.first(), message).toBeVisible();
          const boxes = (await boxesOf(locator)).sort((a, b) => a.x - b.x);
          expect(boxes.length, `${message} (matches found)`).toBeGreaterThan(1);
          for (let index = 1; index < boxes.length; index += 1) {
            const before = boxes[index - 1]!;
            const here = boxes[index]!;
            const sameRow = Math.abs(before.y - here.y) < 4;
            if (sameRow) expect(here.x - (before.x + before.width), message).toBeGreaterThanOrEqual(gap - SUBPIXEL);
          }
        }),
      /** The first match lies wholly to the left of the other target. */
      isLeftOf: (other: Target, otherWhat: string): CheckLayout =>
        make(`is wholly to the left of ${otherWhat}`, async (locator, otherLocator, message) => {
          await expect(locator.first(), message).toBeVisible();
          const mine = await locator.first().boundingBox();
          const theirs = await otherLocator!.first().boundingBox();
          expect(mine && theirs, `${message} (both have a place on the page)`).toBeTruthy();
          expect(mine!.x + mine!.width, message).toBeLessThanOrEqual(theirs!.x + SUBPIXEL);
        }, other),
      /** The first match lies above every match of the other target. */
      isAboveEveryMatchOf: (other: Target, otherWhat: string): CheckLayout =>
        make(`is above ${otherWhat}`, async (locator, otherLocator, message) => {
          await expect(locator.first(), message).toBeVisible();
          const mine = await locator.first().boundingBox();
          expect(mine, `${message} (it has a place on the page)`).not.toBeNull();
          for (const box of await boxesOf(otherLocator!)) expect(mine!.y, message).toBeLessThan(box.y);
        }, other),
      /** No match is hidden (`visibility: hidden`) while still keeping room on the page. */
      hasNoHiddenMatchThatKeepsRoom: (): CheckLayout =>
        make('keeps no room for a hidden line', async (locator, _other, message) => {
          const stuck = await locator.evaluateAll(
            (nodes) => nodes.filter((node) => getComputedStyle(node).visibility === 'hidden' && node.getBoundingClientRect().height > 0).length,
          );
          expect(stuck, message).toBe(0);
        }),
    };
  }

  getStepName(): string {
    return `Check that ${this.what} ${this.sentence}`;
  }

  async performedBy(actor: Actor): Promise<void> {
    const page = actor.abilityTo(BrowseTheWeb).getPage();
    await this.assertion(this.target(page), this.other?.(page), `Expected ${this.what} ${this.sentence}`);
  }
}
