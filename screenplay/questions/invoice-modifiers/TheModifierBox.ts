/**
 * @fileoverview TheModifierBox: Questions about the box of discounts and surcharges under an order, on a draft invoice or on Edit
 * invoice (contract 5.2k, 2026-12-14 (a)): its lines, what each comes to, the sums under them, the problem sentence and the limit.
 * @module questions/invoice-modifiers/TheModifierBox
 * @category Questions
 *
 * `TheModifierBox.in(DraftModifierBox)` or `TheModifierBox.in(EditModifierBox)`. A discount reads with the real minus sign (U+2212).
 */
import { CheckElement } from '../../checks/CheckElement';
import { MODIFIER_WORDS } from '../../support/modifier-words';
import { exactly } from '../../support/words';
import type { ModifierBox } from '../../ui/locators/invoice-modifiers';
import { Observation } from '../common/Observation';

export interface ExpectedLine {
  kind: 'Discount' | 'Surcharge';
  /** What it comes to as shown: "−$1.80" or "$2.50". */
  amount: string;
  /** The name in the box, when the test cares. */
  name?: string;
}

export const TheModifierBox = {
  in: (box: ModifierBox) => ({
    /** No line: the sentence that there are none, both Add buttons, and no sums or problem. */
    isEmpty: () =>
      Observation.that('the box has no lines, says so, and offers both Add buttons', (actor) =>
        actor.checks(
          CheckElement.of(box.none, 'the sentence that there are no lines').hasText(exactly(MODIFIER_WORDS.none)),
          CheckElement.of(box.rows, 'the lines').hasCount(0),
          CheckElement.of(box.addDiscount, '+ Add a discount').isEnabled(),
          CheckElement.of(box.addSurcharge, '+ Add a surcharge').isEnabled(),
          CheckElement.of(box.items, 'the items sum').isAbsent(),
          CheckElement.of(box.total, 'the order total').isAbsent(),
          CheckElement.of(box.problem, 'the problem').isAbsent(),
        ),
      ),

    /** The box has exactly these lines, in this order (discounts first), each with its kind and what it comes to. */
    showsTheLines: (lines: ExpectedLine[]) =>
      Observation.that(`the box lists ${lines.length} line(s) in order, each with its kind and amount`, (actor) =>
        actor.checks(
          CheckElement.of(box.rows, 'the lines').hasCount(lines.length),
          CheckElement.of(box.none, 'the sentence that there are no lines').isAbsent(),
          ...lines.flatMap((line, i) => [
            CheckElement.of(box.kind(i), `the kind of line ${i + 1}`).hasText(exactly(line.kind)),
            CheckElement.of(box.amount(i), `what line ${i + 1} comes to`).hasText(exactly(line.amount)),
            ...(line.name === undefined ? [] : [CheckElement.of(box.name(i), `the name of line ${i + 1}`).hasValue(line.name)]),
          ]),
        ),
      ),

    /** The sums under the lines, as the figures beside "Items" and "Order total" (`$18.00`, `$16.20`). */
    showsTheSums: (items: string, orderTotal: string) =>
      Observation.that(`the box shows the items ${items} and the order total ${orderTotal}`, (actor) =>
        actor.checks(
          CheckElement.of(box.items, 'the items sum').hasText(exactly(items)),
          CheckElement.of(box.total, 'the order total').hasText(exactly(orderTotal)),
        ),
      ),

    /** The problem sentence, in an alert, beside the lines. */
    showsTheProblem: (sentence: string) =>
      Observation.that('the box says what is wrong, in an alert', (actor) =>
        actor.checks(
          CheckElement.of(box.problem, 'the problem').hasText(exactly(sentence)),
          CheckElement.of(box.problem, 'the problem').hasAttribute('role', 'alert'),
        ),
      ),

    /** No problem is said. */
    showsNoProblem: () => Observation.that('the box says nothing is wrong', (actor) => actor.checks(CheckElement.of(box.problem, 'the problem').isAbsent())),

    /** The limit of 10 lines is said and both Add buttons are disabled. */
    isFull: () =>
      Observation.that('the box says it is full and both Add buttons are disabled', (actor) =>
        actor.checks(
          CheckElement.of(box.rows, 'the lines').hasCount(10),
          CheckElement.of(box.full, 'the limit').hasText(exactly(MODIFIER_WORDS.full)),
          CheckElement.of(box.addDiscount, '+ Add a discount').isDisabled(),
          CheckElement.of(box.addSurcharge, '+ Add a surcharge').isDisabled(),
        ),
      ),

    /** There is room for another line: no limit sentence and both Add buttons are enabled. */
    hasRoom: () =>
      Observation.that('the box has room: no limit sentence and both Add buttons enabled', (actor) =>
        actor.checks(
          CheckElement.of(box.full, 'the limit').isAbsent(),
          CheckElement.of(box.addDiscount, '+ Add a discount').isEnabled(),
          CheckElement.of(box.addSurcharge, '+ Add a surcharge').isEnabled(),
        ),
      ),

    /** The names the box gave the lines it was asked to add. */
    namesTheLines: (names: string[]) =>
      Observation.that(`the lines are named ${names.join(', ')}`, (actor) =>
        actor.checks(...names.map((name, i) => CheckElement.of(box.name(i), `the name of line ${i + 1}`).hasValue(name))),
      ),

    /** The name box of line `at` holds exactly this (the box keeps at most 60 characters). */
    keepsTheName: (at: number, name: string) =>
      Observation.that(`line ${at + 1} keeps the name as ${name.length} characters`, (actor) => actor.checks(CheckElement.of(box.name(at), 'the name').hasValue(name))),

    /** Line `at` is an empty figure in the mode named (changing the mode empties the figure). */
    hasAnEmptyFigure: (at: number, mode: string) =>
      Observation.that(`line ${at + 1} is ${mode} with an empty figure`, (actor) =>
        actor.checks(CheckElement.of(box.value(at), 'the figure').hasValue(''), CheckElement.of(box.mode(at), 'how much').hasValue(mode === MODIFIER_WORDS.percentMode ? 'percent' : 'amount')),
      ),

    /** Line `at` holds this figure as typed, in the mode (the text of its select is "Amount ($)" or "Percent (%)"). */
    holdsTheFigure: (at: number, mode: 'amount' | 'percent', figure: string | RegExp) =>
      Observation.that(`line ${at + 1} holds its ${mode} figure`, (actor) =>
        actor.checks(CheckElement.of(box.mode(at), 'how much').hasValue(mode), CheckElement.of(box.value(at), 'the figure').hasValue(figure)),
      ),

    /** The box is drawn for this order: its region with the heading, and both Add buttons. */
    isDrawn: () =>
      Observation.that('the box is drawn with both Add buttons', (actor) =>
        actor.checks(
          CheckElement.of(box.section, 'the box').isShown(),
          CheckElement.of(box.addDiscount, '+ Add a discount').isShown(),
          CheckElement.of(box.addSurcharge, '+ Add a surcharge').isShown(),
        ),
      ),
  }),
};
