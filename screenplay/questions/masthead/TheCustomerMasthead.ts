/**
 * @fileoverview TheCustomerMasthead: Questions about the Masthead part of a customer's page: what is attached, the sentence of
 * what the last press did, and which buttons a manager has and a viewer has not (contract 5.2i, 2026-12-13 (b)).
 * @module questions/masthead/TheCustomerMasthead
 * @category Questions
 */
import { CheckElement } from '../../checks/CheckElement';
import { exactly } from '../../support/words';
import { CustomerMastheadLocators as M, mastheadTagOnThePage } from '../../ui/locators/masthead';
import { Observation } from '../common/Observation';
import { READY_PICTURE_PATTERN } from '../logo/TheLogoPicker';

const says = (words: string) => exactly(words);

export const TheCustomerMasthead = {
  /** This masthead is attached: its name and heading, the note that orders print it, and the tag on the page. */
  isAttached: (label: string, heading: string) =>
    Observation.that('the customer has this masthead attached, with its name and heading', (actor) =>
      actor.checks(
        CheckElement.of(M.label, 'the name of the masthead').hasText(exactly(label)),
        CheckElement.of(M.heading, 'the heading of the masthead').hasText(exactly(heading)),
        CheckElement.of(M.current, 'the attached masthead').hasText('Orders for this customer print this masthead at the top.'),
        CheckElement.of(M.none, 'the sentence that there is no masthead').isAbsent(),
        CheckElement.of(mastheadTagOnThePage, 'the Masthead tag in the heading of the page').hasText(exactly('Masthead')),
      ),
    ),

  /** A manager's buttons for a customer that has a masthead: choose another, edit, detach. */
  offersChooseEditAndDetach: () =>
    Observation.that('a customer with a masthead offers Choose a different masthead, Edit masthead and Detach masthead', (actor) =>
      actor.checks(
        CheckElement.of(M.change, 'Choose a different masthead').hasText(exactly('Choose a different masthead')),
        CheckElement.of(M.edit, 'Edit masthead').hasText(exactly('Edit masthead')),
        CheckElement.of(M.detach, 'Detach masthead').hasText(exactly('Detach masthead')),
        CheckElement.of(M.attach, 'Attach a masthead').isAbsent(),
      ),
    ),

  /** The customer has no masthead: the sentence, and the two ways to get one; no tag. */
  hasNone: () =>
    Observation.that('the customer has no masthead and offers to attach one or make one', (actor) =>
      actor.checks(
        CheckElement.of(M.none, 'the sentence that there is no masthead').hasText(exactly('No masthead. Orders for this customer use your own letterhead.')),
        CheckElement.of(M.attach, 'Attach a masthead').hasText(exactly('Attach a masthead')),
        CheckElement.of(M.create, 'Make a new masthead').hasText(exactly('Make a new masthead')),
        CheckElement.of(M.current, 'an attached masthead').isAbsent(),
        CheckElement.of(mastheadTagOnThePage, 'the Masthead tag in the heading of the page').isAbsent(),
      ),
    ),

  /** The masthead's own logo is shown as a picture the picker made. */
  showsTheLogo: () =>
    Observation.that("the masthead's logo is shown as a PNG or JPEG picture", (actor) =>
      actor.checks(CheckElement.of(M.logo, "the masthead's logo").hasAttribute('src', READY_PICTURE_PATTERN)),
    ),

  /** The part is shown and has no button at all (a viewer). */
  isReadOnly: () =>
    Observation.that('the Masthead part is shown and has no button', (actor) =>
      actor.checks(CheckElement.of(M.part, 'the Masthead part').isShown(), CheckElement.of(M.anyButton, 'a button of the Masthead part').isAbsent()),
    ),

  /** The part is not on the page at all (a viewer, a customer with no masthead). */
  isNotThere: () =>
    Observation.that('the page has no Masthead part', (actor) => actor.checks(CheckElement.of(M.part, 'the Masthead part').isAbsent())),

  saidItIsAttached: (label: string, customer: string) =>
    Observation.that('the page says the masthead is attached to the customer', (actor) =>
      actor.checks(CheckElement.of(M.message, 'the sentence of what was done').hasText(says(`${label} is attached to ${customer}.`))),
    ),

  saidItIsSavedAndAttached: (customer: string) =>
    Observation.that('the page says the masthead was saved and attached to the customer', (actor) =>
      actor.checks(CheckElement.of(M.message, 'the sentence of what was done').hasText(says(`Saved, and attached to ${customer}.`))),
    ),

  saidItIsSaved: () =>
    Observation.that('the page says Saved.', (actor) => actor.checks(CheckElement.of(M.message, 'the sentence of what was done').hasText(says('Saved.')))),

  saidNothingWasChanged: () =>
    Observation.that('the page says nothing was changed', (actor) =>
      actor.checks(CheckElement.of(M.message, 'the sentence of what was done').hasText(says('Nothing was changed.'))),
    ),

  saidItIsDetached: (customer: string) =>
    Observation.that('the page says the customer no longer has a masthead', (actor) =>
      actor.checks(CheckElement.of(M.message, 'the sentence of what was done').hasText(says(`${customer} no longer has a masthead.`))),
    ),
};
