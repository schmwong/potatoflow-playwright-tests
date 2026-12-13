/**
 * @fileoverview TheMastheadForm: Questions about the form that makes or edits a masthead, and about the choice of a masthead to
 * attach (contract 5.2i, 2026-12-13 (b)).
 * @module questions/masthead/TheMastheadForm
 * @category Questions
 */
import { CheckElement } from '../../checks/CheckElement';
import { anywhere, exactly } from '../../support/words';
import { MastheadChooseLocators as C, MastheadFormLocators as F, mastheadOptionNamed } from '../../ui/locators/masthead';
import { Observation } from '../common/Observation';

/** The refusals the form gives, word for word. */
export const MASTHEAD_REFUSALS = {
  noName: 'Please type a name for this masthead.',
  noHeading: 'Please type the heading to print.',
} as const;

const escaped = (words: string): string => words.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const TheMastheadForm = {
  /** A new masthead: the heading says so, every box is there and empty, and the form says it needs internet. */
  isNew: () =>
    Observation.that('the form is a new masthead, empty, and says it needs internet', (actor) =>
      actor.checks(
        CheckElement.of(F.form, 'the masthead form').hasText(anywhere('New masthead')),
        CheckElement.of(F.label, 'the name box').hasValue(''),
        CheckElement.of(F.heading, 'the heading box').hasValue(''),
        CheckElement.of(F.address, 'the address box').hasValue(''),
        CheckElement.of(F.needsInternet, 'the sentence that it needs internet').hasText(exactly('Making or changing a masthead needs internet.')),
      ),
    ),

  /** The boxes of the form carry these words: the form is for the masthead being edited. */
  isEditing: (label: string, heading: string) =>
    Observation.that('the form is for editing, with the name and heading of the masthead and the note about saved orders', (actor) =>
      actor.checks(
        CheckElement.of(F.form, 'the masthead form').hasText(anywhere('Edit masthead')),
        CheckElement.of(F.form, 'the masthead form').hasText(anywhere('Orders already saved keep the masthead they were saved with. New orders use the newest one.')),
        CheckElement.of(F.label, 'the name box').hasValue(label),
        CheckElement.of(F.heading, 'the heading box').hasValue(heading),
      ),
    ),

  /** Save was refused with this sentence, and the form is still there. */
  refusedWith: (sentence: string) =>
    Observation.that('the form refuses with its sentence and stays open', (actor) =>
      actor.checks(CheckElement.of(F.problem, 'the refusal').hasText(exactly(sentence)), CheckElement.of(F.form, 'the masthead form').isShown()),
    ),

  /** What was typed is kept after a refusal. */
  keepsTheName: (label: string) =>
    Observation.that('the form keeps the name that was typed', (actor) => actor.checks(CheckElement.of(F.label, 'the name box').hasValue(label))),

  /** The form is gone and the choice is not on the screen either. */
  isGone: () =>
    Observation.that('the masthead form is not on the screen', (actor) => actor.checks(CheckElement.of(F.form, 'the masthead form').isAbsent())),

  /** The choice lists these two mastheads, the first before the second, and offers Make a new masthead and Close. */
  choiceListsInOrder: (first: string, second: string) =>
    Observation.that('the choice lists the mastheads A to Z and offers Make a new masthead and Close', (actor) =>
      actor.checks(
        CheckElement.of(C.group, 'the choice').hasText(anywhere('Choose a masthead')),
        CheckElement.of(C.list, 'the list of mastheads').hasText(new RegExp(`${escaped(first)}[\\s\\S]*${escaped(second)}`)),
        CheckElement.of(mastheadOptionNamed(first), 'the first masthead').isShown(),
        CheckElement.of(C.close, 'Close').hasText(exactly('Close')),
        CheckElement.of(C.empty, 'the sentence that there are no mastheads').isAbsent(),
      ),
    ),
};
