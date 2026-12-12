/**
 * @fileoverview OpenTheOrdersOnAPhone: make the window the size of a phone and open the delivery orders, whose cards are the phone's.
 * @module tasks/orders/OpenTheOrdersOnAPhone
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { ResizeWindow } from '../../interactions/ResizeWindow';
import { OpenTheApp } from '../navigation/OpenTheApp';
import { OpenTheOrdersList } from '../navigation/OpenTheOrdersList';

export class OpenTheOrdersOnAPhone implements Task {
  static now(): OpenTheOrdersOnAPhone {
    return new OpenTheOrdersOnAPhone();
  }

  getStepName(): string {
    return 'Open the delivery orders on a phone';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(ResizeWindow.toAPhone(), OpenTheApp.now(), OpenTheOrdersList.now());
  }
}
