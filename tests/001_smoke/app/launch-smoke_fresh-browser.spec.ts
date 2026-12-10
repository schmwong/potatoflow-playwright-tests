/**
 * @fileoverview Smoke: a browser with nothing stored opens the set-up screen and stays there.
 * @category Smoke Tests
 *
 * A contract run has no pairing step, so a fresh browser opens `screen-setup` and stays there. The contract lets a
 * test assert three things about it: `screen-setup`, `setup-problem` and `setup-try-again`. The words of the problem
 * sentence are not asserted (section 5.4). Runs in every contract run: it needs no signed-in browser.
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { given, then, when } from '../../../screenplay/bdd/BddHelpers';
import { TheApp } from '../../../screenplay/questions/shell/TheApp';
import { OpenTheApp } from '../../../screenplay/tasks/navigation/OpenTheApp';
import { TryAgainOnTheSetUpScreen } from '../../../screenplay/tasks/navigation/TryAgainOnTheSetUpScreen';

test.describe('Fresh browser in a contract run', { tag: ['@smoke', '@fresh-browser', '@app'] }, () => {
  test('opens at "/" on the set-up screen', async ({ visitor }) => {
    await when(visitor).performs(OpenTheApp.now());
    await then(visitor).shouldSee(TheApp.showsTheSetUpScreen()).and(TheApp.invitesToSetUpHere()).and(TheApp.staysAtTheRoot());
  });

  test('set-up screen gives a plain problem sentence and an enabled Try again', async ({ visitor }) => {
    await when(visitor).performs(OpenTheApp.now());
    await then(visitor).shouldSee(TheApp.givesAProblemAndATryAgain());
  });

  test('Try again gives the same result', async ({ visitor }) => {
    await given(visitor).wasAbleTo(OpenTheApp.now());
    await when(visitor).performs(TryAgainOnTheSetUpScreen.now());
    await then(visitor).shouldSee(TheApp.showsTheSetUpScreen()).and(TheApp.givesAProblemAndATryAgain()).and(TheApp.staysAtTheRoot());
  });

  test('the screen speaks plainly: no error code, table name or stack trace', async ({ visitor }) => {
    await given(visitor).wasAbleTo(OpenTheApp.now());
    await when(visitor).performs(TryAgainOnTheSetUpScreen.now());
    await then(visitor).shouldSee(TheApp.givesAProblemAndATryAgain()).and(TheApp.speaksPlainly());
  });

  test('nothing is logged as an error', async ({ visitor }) => {
    await when(visitor).performs(OpenTheApp.now());
    await then(visitor).shouldSee(TheApp.showsTheSetUpScreen()).and(TheApp.loggedNoErrors());
  });
});
