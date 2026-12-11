/**
 * @fileoverview ResizeWindow: atomic interaction, give the browser window a phone's size. A phone shows the paper views
 * `print-do` and `print-invoice` (contract 5.2e, 2026-12-11 (h)); the page gets its first size back before the next test.
 * @module interactions/ResizeWindow
 * @category Interactions
 *
 * @example await actor.attemptsTo(ResizeWindow.toAPhone());
 */
import type { Actor } from '../core/Actor';
import type { Interaction } from '../core/Interaction';
import { BrowseTheWeb } from '../abilities/BrowseTheWeb';

export class ResizeWindow implements Interaction {
  private constructor(
    private readonly width: number,
    private readonly height: number,
    private readonly what: string,
  ) {}

  /** 390 x 844, the size of a current phone. */
  static toAPhone(): ResizeWindow {
    return new ResizeWindow(390, 844, 'a phone');
  }

  getStepName(): string {
    return `Make the window the size of ${this.what}`;
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.abilityTo(BrowseTheWeb).getPage().setViewportSize({ width: this.width, height: this.height });
  }
}
