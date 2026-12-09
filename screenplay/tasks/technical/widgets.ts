/**
 * @fileoverview Technical tasks: operations on one widget, made of interactions.
 * @module tasks/technical/widgets
 */
import type { Task, Target } from '../../core/types';
import { Click } from '../../interactions/Click';
import { Hover } from '../../interactions/Hover';
import { Press } from '../../interactions/Press';
import { Wheel } from '../../interactions/Browser';
import { AccountMenu } from '../../ui/targets';
import { doing } from '../compose';

/** Open the account menu, then press one of its entries. A press on an entry closes the menu. */
export const ChooseFromAccountMenu = {
  item: (entry: Target, what: string): Task =>
    doing(`chooses ${what} in the account menu`, Click.on(AccountMenu.trigger, 'the account menu'), Click.on(entry, what)),
  /** Open it and leave it open. */
  open: (): Task => doing('opens the account menu', Click.on(AccountMenu.trigger, 'the account menu')),
};

/** Turn the mouse wheel over a target while a key is held, as a person zooms with Ctrl or Cmd. */
export const WheelWithKey = {
  holding: (key: string) => ({
    over: (target: Target, what: string, deltaY = -240): Task =>
      doing(`turns the wheel over ${what} holding ${key}`, Hover.over(target, what), Press.holdingDown(key), Wheel.by(deltaY), Press.lettingGo(key)),
  }),
};
