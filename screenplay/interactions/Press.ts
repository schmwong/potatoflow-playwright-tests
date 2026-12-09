/**
 * @fileoverview Interactions on the keyboard: press a key, hold a key down, let it go.
 * @module interactions/Press
 */
import type { Actor } from '../core/Actor';
import type { Task } from '../core/types';
import { BrowseTheWeb } from '../abilities/BrowseTheWeb';

type Action = 'press' | 'down' | 'up';

export class Press implements Task {
  private constructor(
    private readonly action: Action,
    private readonly key: string,
  ) {}

  /** A whole key press, for example `ArrowDown`, `Home`, `End`, `PageDown`. */
  static key(key: string): Press {
    return new Press('press', key);
  }
  static holdingDown(key: string): Press {
    return new Press('down', key);
  }
  static lettingGo(key: string): Press {
    return new Press('up', key);
  }

  describe(): string {
    return this.action === 'press' ? `presses ${this.key}` : this.action === 'down' ? `holds ${this.key} down` : `lets go of ${this.key}`;
  }

  async performAs(actor: Actor): Promise<void> {
    const keyboard = actor.abilityTo(BrowseTheWeb).page.keyboard;
    if (this.action === 'press') await keyboard.press(this.key);
    else if (this.action === 'down') await keyboard.down(this.key);
    else await keyboard.up(this.key);
  }
}
