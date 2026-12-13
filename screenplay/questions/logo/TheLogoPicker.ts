/**
 * @fileoverview TheLogoPicker: Questions about the shared logo picker, in the Letterhead editor and in the masthead form: its
 * helper line and file box, the seven sentences that refuse a picture, and a picture that is ready (contract 5.2i, 2026-12-13 (b)).
 * @module questions/logo/TheLogoPicker
 * @category Questions
 */
import { BrowseTheWeb } from '../../abilities/BrowseTheWeb';
import { CheckElement } from '../../checks/CheckElement';
import { expect } from '@playwright/test';
import { exactly } from '../../support/words';
import { SVG_THAT_TRIES_TO_RUN } from '../../support/data/pictures';
import { LogoPickerLocators, type LogoPickerPlace } from '../../ui/locators/logo-picker';
import { Observation } from '../common/Observation';

/** The helper line under the picture, word for word. */
export const LOGO_HELPER = 'PNG, JPG, WebP, or SVG · Auto-resizes to fit header · Max 10 MB input, ~100 KB saved';

/** What the file box accepts: PNG, JPEG, WebP, SVG and BMP. */
export const LOGO_FILE_KINDS = 'image/png,image/jpeg,image/webp,image/svg+xml,image/bmp';

/** The sentences that say why a picture was refused, word for word. */
export const LOGO_REFUSALS = {
  tooBig: 'That file is bigger than 10 MB. Please choose a smaller picture.',
  notAPicture: 'That file is not a picture we can use. Please choose a PNG, JPG, WebP or SVG picture.',
} as const;

/** A picture the picker made ready is a PNG or a JPEG, held as data in the page. */
const READY_PICTURE = /^data:image\/(png|jpeg);base64,/;

export const TheLogoPicker = (place: LogoPickerPlace) => {
  const picker = LogoPickerLocators(place);
  return {
    /** The helper line says what to choose and how big, the file box takes five kinds, and no logo is shown yet. */
    explainsItself: () =>
      Observation.that('the picker has its helper line, takes five kinds of picture and shows no logo yet', (actor) =>
        actor.checks(
          CheckElement.of(picker.hint, 'the helper line').hasText(exactly(LOGO_HELPER)),
          CheckElement.of(picker.file, 'the file box').hasAttribute('accept', LOGO_FILE_KINDS),
          CheckElement.of(picker.none, 'the sentence that there is no logo').hasText(exactly('There is no logo.')),
          CheckElement.of(picker.logo, 'the logo').isAbsent(),
        ),
      ),

    /** The picture was refused with this sentence, and no logo took its place. */
    refusedWith: (sentence: string) =>
      Observation.that('the picker says why the picture was refused and shows no logo', (actor) =>
        actor.checks(
          CheckElement.of(picker.problem, 'the sentence that refuses the picture').hasText(exactly(sentence)),
          CheckElement.of(picker.logo, 'the logo').isAbsent(),
          CheckElement.of(picker.preparing, 'the sentence that the picture is being made ready').isAbsent(),
        ),
      ),

    /** The picture was refused with this sentence, and the logo that was saved is still shown. */
    keepsTheLogoAndRefusesWith: (sentence: string) =>
      Observation.that('the picker says why the picture was refused and keeps the saved logo', (actor) =>
        actor.checks(
          CheckElement.of(picker.problem, 'the sentence that refuses the picture').hasText(exactly(sentence)),
          CheckElement.of(picker.logo, 'the saved logo').isShown(),
        ),
      ),

    /** The picture is ready: shown, with a way to remove it, and nothing refused. */
    hasAReadyPicture: () =>
      Observation.that('the picker shows the picture, ready, with no refusal', (actor) =>
        actor.checks(
          CheckElement.of(picker.logo, 'the logo').isShown(),
          CheckElement.of(picker.remove, 'the button that removes the logo').isShown(),
          CheckElement.of(picker.problem, 'a refusal').isAbsent(),
          CheckElement.of(picker.preparing, 'the sentence that the picture is being made ready').isAbsent(),
        ),
      ),

    /** The picture shown is a PNG or JPEG of the page's own, and nothing the SVG carried ran. */
    madeTheDrawingSafe: () =>
      Observation.that('the picture is a plain PNG or JPEG and nothing in the drawing ran', async (actor) => {
        const page = actor.abilityTo(BrowseTheWeb).getPage();
        await actor.checks(CheckElement.of(picker.logo, 'the logo').hasAttribute('src', READY_PICTURE));
        const ran = await page.evaluate((flag) => (window as unknown as Record<string, unknown>)[flag], SVG_THAT_TRIES_TO_RUN.flag);
        expect(ran, 'the flag the drawing would set if its script ran').toBeUndefined();
      }),
  };
};

/** The pattern of a ready picture, for the masthead's own logo on a customer's page. */
export const READY_PICTURE_PATTERN = READY_PICTURE;
