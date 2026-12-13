/**
 * @fileoverview Locators for the shared logo picker (contract 5.2i, 2026-12-13 (b)): one set of ids per prefix, in the Letterhead
 * editor (`letterhead`) and in the masthead form (`masthead-form`).
 * @module ui/locators/logo-picker
 */
import { byTestId } from './byTestId';

/** The prefix of the picker's ids: where the picker is. */
export type LogoPickerPlace = 'letterhead' | 'masthead-form';

export const LogoPickerLocators = (place: LogoPickerPlace) =>
  ({
    /** The picture, once there is one (an `img`). */
    logo: byTestId(`${place}-logo`),
    /** "There is no logo." */
    none: byTestId(`${place}-logo-none`),
    /** The helper line under the picture. */
    hint: byTestId(`${place}-logo-hint`),
    /** "Getting the picture ready…" while a chosen picture is made ready. */
    preparing: byTestId(`${place}-logo-preparing`),
    /** The sentence that says why a picture was refused. */
    problem: byTestId(`${place}-logo-problem`),
    /** The file box (an `input` of type file). */
    file: byTestId(`${place}-logo-file`),
    choose: byTestId(`${place}-logo-choose`),
    remove: byTestId(`${place}-logo-remove`),
  }) as const;
