/**
 * @fileoverview Sanity: the logo picker in the Letterhead editor (the account admin): its helper line, the five kinds of picture
 * its file box takes, the two refusals that need no opening of the picture, and a picture that is made ready (contract 5.2i,
 * 2026-12-13 (b)).
 * @category Sanity Tests
 *
 * Paired with the application change on the branch `feat/main-contractor-profiles-screens-and-logo-picker`.
 *
 * Nothing here presses Save: a saved letterhead stays for the rest of the run, and tests that need none run in an earlier project.
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { given, then, when } from '../../../screenplay/bdd/BddHelpers';
import { TheLogoPicker, LOGO_REFUSALS } from '../../../screenplay/questions/logo/TheLogoPicker';
import { Pictures } from '../../../screenplay/support/data/pictures';
import { OpenTheLetterheadEditor } from '../../../screenplay/tasks/letterhead/OpenTheLetterheadEditor';
import { ChooseALogo } from '../../../screenplay/tasks/logo/ChooseALogo';
import { OpenTheApp } from '../../../screenplay/tasks/navigation/OpenTheApp';

test.describe('The logo picker in the Letterhead editor', { tag: ['@sanity', '@needs-identity', '@letterhead'] }, () => {
  test('the helper line says what to choose and how big, and the file box takes five kinds of picture', async ({ admin }) => {
    await given(admin).wasAbleTo(OpenTheApp.now());
    await when(admin).performs(OpenTheLetterheadEditor.now());
    await then(admin).shouldSee(TheLogoPicker('letterhead').explainsItself());
  });

  test('a file that is not a picture is refused with a plain sentence', async ({ admin }) => {
    await given(admin).wasAbleTo(OpenTheLetterheadEditor.now());
    await when(admin).performs(ChooseALogo.in('letterhead').from(Pictures.notAPicture()));
    await then(admin).shouldSee(TheLogoPicker('letterhead').refusedWith(LOGO_REFUSALS.notAPicture));
  });

  test('a file over 10 MB is refused with a plain sentence', async ({ admin }) => {
    await given(admin).wasAbleTo(OpenTheLetterheadEditor.now());
    await when(admin).performs(ChooseALogo.in('letterhead').from(Pictures.overTenMegabytes()));
    await then(admin).shouldSee(TheLogoPicker('letterhead').refusedWith(LOGO_REFUSALS.tooBig));
  });

  test('a PNG is made ready and shown as the logo', async ({ admin }) => {
    await given(admin).wasAbleTo(OpenTheLetterheadEditor.now());
    await when(admin).performs(ChooseALogo.in('letterhead').from(Pictures.aPng()));
    await then(admin).shouldSee(TheLogoPicker('letterhead').hasAReadyPicture());
  });
});
