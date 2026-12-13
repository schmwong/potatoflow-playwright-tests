/**
 * @fileoverview End to end: the masthead form and its logo picker for a manager: what Save refuses, the two refusals that need no
 * opening of the picture, an SVG that is drawn without its script, and a saved logo that a refused picture leaves in place
 * (contract 5.2i, 2026-12-13 (b)).
 * @category E2E Tests
 *
 * Paired with the application change on the branch `feat/main-contractor-profiles-screens-and-logo-picker`.
 *
 * The form needs internet to save, and the run is online. Each test adds a customer of its own to open the form from.
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { given, then, when } from '../../../screenplay/bdd/BddHelpers';
import { LOGO_REFUSALS, TheLogoPicker } from '../../../screenplay/questions/logo/TheLogoPicker';
import { MASTHEAD_REFUSALS, TheMastheadForm } from '../../../screenplay/questions/masthead/TheMastheadForm';
import { CustomerBuilder } from '../../../screenplay/support/data/customers';
import { MastheadBuilder } from '../../../screenplay/support/data/mastheads';
import { Pictures } from '../../../screenplay/support/data/pictures';
import { AddACustomerOnTheCustomersScreen } from '../../../screenplay/tasks/customers/AddACustomerOnTheCustomersScreen';
import { OpenTheCustomerPage } from '../../../screenplay/tasks/customers/OpenTheCustomerPage';
import { OpenTheCustomers } from '../../../screenplay/tasks/customers/OpenTheCustomers';
import { ChooseALogo } from '../../../screenplay/tasks/logo/ChooseALogo';
import { EditTheMasthead } from '../../../screenplay/tasks/masthead/EditTheMasthead';
import { FillTheMastheadForm } from '../../../screenplay/tasks/masthead/FillTheMastheadForm';
import { MakeAMasthead } from '../../../screenplay/tasks/masthead/MakeAMasthead';
import { PressSaveInTheMastheadForm } from '../../../screenplay/tasks/masthead/PressSaveInTheMastheadForm';
import { StartAMasthead } from '../../../screenplay/tasks/masthead/StartAMasthead';
import { OpenTheApp } from '../../../screenplay/tasks/navigation/OpenTheApp';

test.describe('The masthead form and its logo picker', { tag: ['@e2e', '@needs-identity', '@customers'] }, () => {
  test.slow();

  /** A customer of the test's own, added from the Customers screen, with the masthead form open on its page. */
  const withTheFormOpen = async (manager: Parameters<typeof given>[0]) => {
    const customer = CustomerBuilder.named('Form');
    await given(manager).wasAbleTo(
      OpenTheApp.now(),
      OpenTheCustomers.now(),
      AddACustomerOnTheCustomersScreen.with({ name: customer.name, phone: customer.phone, address: customer.address }),
      OpenTheCustomerPage.of(customer.name),
      StartAMasthead.now(),
    );
    return customer;
  };

  test('a new masthead form is empty, says it needs internet, and has the shared logo picker', async ({ manager }) => {
    const customer = CustomerBuilder.named('Fresh');
    await given(manager).wasAbleTo(
      OpenTheApp.now(),
      OpenTheCustomers.now(),
      AddACustomerOnTheCustomersScreen.with({ name: customer.name, phone: customer.phone, address: customer.address }),
      OpenTheCustomerPage.of(customer.name),
    );
    await when(manager).performs(StartAMasthead.now());
    await then(manager).shouldSee(TheMastheadForm.isNew()).and(TheLogoPicker('masthead-form').explainsItself());
  });

  test('Save with no name is refused and the form stays open', async ({ manager }) => {
    await withTheFormOpen(manager);
    await when(manager).performs(PressSaveInTheMastheadForm.now());
    await then(manager).shouldSee(TheMastheadForm.refusedWith(MASTHEAD_REFUSALS.noName));
  });

  test('Save with a name and no heading is refused, and what was typed is kept', async ({ manager }) => {
    const masthead = MastheadBuilder.named('Headless');
    await withTheFormOpen(manager);
    await when(manager).performs(FillTheMastheadForm.with({ label: masthead.label }), PressSaveInTheMastheadForm.now());
    await then(manager).shouldSee(TheMastheadForm.refusedWith(MASTHEAD_REFUSALS.noHeading)).and(TheMastheadForm.keepsTheName(masthead.label));
  });

  test('a file over 10 MB is refused with a plain sentence', async ({ manager }) => {
    await withTheFormOpen(manager);
    await when(manager).performs(ChooseALogo.in('masthead-form').from(Pictures.overTenMegabytes()));
    await then(manager).shouldSee(TheLogoPicker('masthead-form').refusedWith(LOGO_REFUSALS.tooBig));
  });

  test('a file that is not a picture is refused with a plain sentence', async ({ manager }) => {
    await withTheFormOpen(manager);
    await when(manager).performs(ChooseALogo.in('masthead-form').from(Pictures.notAPicture()));
    await then(manager).shouldSee(TheLogoPicker('masthead-form').refusedWith(LOGO_REFUSALS.notAPicture));
  });

  test('an SVG with a script, a handler and an outside reference is drawn without them', async ({ manager }) => {
    await withTheFormOpen(manager);
    await when(manager).performs(ChooseALogo.in('masthead-form').from(Pictures.anSvgThatTriesToRun()));
    await then(manager).shouldSee(TheLogoPicker('masthead-form').hasAReadyPicture()).and(TheLogoPicker('masthead-form').madeTheDrawingSafe());
  });

  test('a plain SVG is made ready as a picture', async ({ manager }) => {
    await withTheFormOpen(manager);
    await when(manager).performs(ChooseALogo.in('masthead-form').from(Pictures.anSvg()));
    await then(manager).shouldSee(TheLogoPicker('masthead-form').hasAReadyPicture());
  });

  test('a refused picture leaves the logo that was saved', async ({ manager }) => {
    const customer = CustomerBuilder.named('Keeper');
    const masthead = MastheadBuilder.named('Logoed');
    await given(manager).wasAbleTo(
      OpenTheApp.now(),
      OpenTheCustomers.now(),
      AddACustomerOnTheCustomersScreen.with({ name: customer.name, phone: customer.phone, address: customer.address }),
      MakeAMasthead.forTheCustomer(customer.name, masthead, Pictures.aPng()),
      EditTheMasthead.now(),
    );
    await when(manager).performs(ChooseALogo.in('masthead-form').from(Pictures.notAPicture()));
    await then(manager)
      .shouldSee(TheLogoPicker('masthead-form').keepsTheLogoAndRefusesWith(LOGO_REFUSALS.notAPicture));
  });
});
