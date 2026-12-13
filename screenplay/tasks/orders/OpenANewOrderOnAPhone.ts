/**
 * @fileoverview OpenANewOrderOnAPhone: make the window the size of a phone, open the app, the orders and a new order, and wait for
 * the line that says who pays (the form of a phone, contract 5.2a-5).
 * @module tasks/orders/OpenANewOrderOnAPhone
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { ResizeWindow } from '../../interactions/ResizeWindow';
import { WaitFor } from '../../interactions/WaitFor';
import { OrderSheetLocators } from '../../ui/locators/order-sheet';
import { OrdersLocators } from '../../ui/locators/orders';
import { OpenTheApp } from '../navigation/OpenTheApp';
import { OpenTheOrdersList } from '../navigation/OpenTheOrdersList';

export class OpenANewOrderOnAPhone implements Task {
  static now(): OpenANewOrderOnAPhone {
    return new OpenANewOrderOnAPhone();
  }

  getStepName(): string {
    return 'Open a new order on a phone';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(
      ResizeWindow.toAPhone(),
      OpenTheApp.now(),
      OpenTheOrdersList.now(),
      Click.on(OrdersLocators.newOrder, 'New order'),
      WaitFor.shown(OrderSheetLocators.billedHint, 'the line under Billed To'),
    );
  }
}
