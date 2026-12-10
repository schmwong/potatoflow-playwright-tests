/**
 * @fileoverview Press: atomic interaction on the keyboard: press a key, or hold one down and let go.
 * @module interactions/Press
 * @category Interactions
 */
import type { Actor } from '../core/Actor';
import type { Interaction } from '../core/Interaction';
import { BrowseTheWeb } from '../abilities/BrowseTheWeb';

type Action = 'press' | 'down' | 'up';

export class Press implements Interaction {
  private constructor(
    private readonly action: Action,
    private readonly key: string,
  ) {}

  static key(key: string): Press {
    return new Press('press', key);
  }
  static holdingDown(key: string): Press {
    return new Press('down', key);
  }
  static lettingGo(key: string): Press {
    return new Press('up', key);
  }

  getStepName(): string {
    return this.action === 'press' ? `Press ${this.key}` : this.action === 'down' ? `Hold ${this.key} down` : `Let go of ${this.key}`;
  }

  async performAs(actor: Actor): Promise<void> {
    const keyboard = actor.abilityTo(BrowseTheWeb).getPage().keyboard;
    if (this.action === 'press') await keyboard.press(this.key);
    else if (this.action === 'down') await keyboard.down(this.key);
    else await keyboard.up(this.key);
  }
}
