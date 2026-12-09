/**
 * @fileoverview Business tasks for choosing delivery orders on the list and moving them
 * (contract 2026-12-10 (d), "Customer lock on ticks", and "Tick DOs on a draft invoice and move them").
 * @module tasks/business/ticks
 *
 * Ticking, gathering and letting go write nothing; only a confirmed move or New Solo Draft(s) does.
 */
import type { Task, Target } from '../../core/types';
import { Click } from '../../interactions/Click';
import { OrdersList, tickLabelOf } from '../../ui/targets';
import { doing } from '../compose';

/** A press on the 48 px square that holds the tick box ticks or unticks it. */
export const TickOrder = {
  on: (card: Target): Task => doing('ticks a delivery order', Click.on(tickLabelOf(card), 'the tick box')),
};

export const UntickOrder = {
  on: (card: Target): Task => doing('unticks a delivery order', Click.on(tickLabelOf(card), 'the tick box')),
};

export const ClearTheSelection = { now: (): Task => doing('clears the selection', Click.on(OrdersList.pickClear, 'Clear selection')) };

export const MoveTicked = {
  /** `New Solo Draft(s)`: each ticked order gets a draft invoice of its own. */
  toNewSoloDrafts: (): Task => doing('moves the ticked orders to new solo drafts', Click.on(OrdersList.moveSolo, 'New Solo Draft(s)')),

  /** `Move to Existing Draft…`, then the first draft offered, then the confirming button. */
  toAnExistingDraft: (): Task =>
    doing(
      'moves the ticked orders to an existing draft invoice',
      Click.on(OrdersList.moveExisting, 'Move to Existing Draft…'),
      Click.on((page) => OrdersList.moveTargets(page).first(), 'the first draft offered'),
      Click.on(OrdersList.moveConfirm, 'the Move button'),
    ),
};
