/**
 * @fileoverview End to end: the masthead on the delivery order sheet (wide window, a manager). The choice under Billed To follows
 * Billed To until it is picked by hand, the paper's head is the masthead live, nothing of our own name is printed on a main
 * contractor's paper, and Ordered By prints there only when other names are typed (contract 5.2j, 2026-12-13 (c)).
 * @category E2E Tests
 *
 * Paired with the application change on the branch `feat/main-contractor-profiles-do-sheet-and-uat-seed`.
 *
 * Each test makes a customer of its own and a masthead (made through the Customers screen, online); `Acme Trading` and `Beta
 * Foods` are seed customers with no masthead and are only picked, never changed. Other tests in the run may have made other
 * mastheads, so the choice is read for the ones this test made. The tests that read our own letterhead have the account admin
 * save one first (the same words as the papers spec, so nothing changes if it is already there).
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { given, then, when } from '../../../screenplay/bdd/BddHelpers';
import { ORDER_MASTHEAD_WORDS, TheOrderMasthead } from '../../../screenplay/questions/order-masthead/TheOrderMasthead';
import { CustomerBuilder, type Customer } from '../../../screenplay/support/data/customers';
import { MastheadBuilder, type Masthead } from '../../../screenplay/support/data/mastheads';
import { Pictures } from '../../../screenplay/support/data/pictures';
import { AddACustomerOnTheCustomersScreen } from '../../../screenplay/tasks/customers/AddACustomerOnTheCustomersScreen';
import { OpenTheCustomerPage } from '../../../screenplay/tasks/customers/OpenTheCustomerPage';
import { OpenTheCustomers } from '../../../screenplay/tasks/customers/OpenTheCustomers';
import { PickACustomer } from '../../../screenplay/tasks/customers/PickACustomer';
import { IssueTheDraftInvoiceOf } from '../../../screenplay/tasks/invoices/IssueTheDraftInvoiceOf';
import { SaveTheLetterhead } from '../../../screenplay/tasks/letterhead/SaveTheLetterhead';
import { EditTheMasthead } from '../../../screenplay/tasks/masthead/EditTheMasthead';
import { FillTheMastheadForm } from '../../../screenplay/tasks/masthead/FillTheMastheadForm';
import { MakeAMasthead } from '../../../screenplay/tasks/masthead/MakeAMasthead';
import { SaveTheMasthead } from '../../../screenplay/tasks/masthead/SaveTheMasthead';
import { OpenTheApp } from '../../../screenplay/tasks/navigation/OpenTheApp';
import { ChooseTheOrdersMasthead } from '../../../screenplay/tasks/order-masthead/ChooseTheOrdersMasthead';
import { OpenTheSavedOrder } from '../../../screenplay/tasks/order-masthead/OpenTheSavedOrder';
import { PressEditOnTheOrder } from '../../../screenplay/tasks/order-masthead/PressEditOnTheOrder';
import { StartAnOrderForTheCustomer } from '../../../screenplay/tasks/order-masthead/StartAnOrderForTheCustomer';
import { SubmitAnOrderFor } from '../../../screenplay/tasks/order-masthead/SubmitAnOrderFor';
import { TypeTheOrderedBy } from '../../../screenplay/tasks/order-masthead/TypeTheOrderedBy';
import { UseThisCustomersMasthead } from '../../../screenplay/tasks/order-masthead/UseThisCustomersMasthead';
import { FinishEditingTheOrder } from '../../../screenplay/tasks/orders/FinishEditingTheOrder';
import { WaitFor } from '../../../screenplay/interactions/WaitFor';
import { OrderSheetLocators } from '../../../screenplay/ui/locators/order-sheet';

/** The words of our own letterhead: the same as the papers spec saves, so a second save changes nothing. */
const OUR_LETTERHEAD = 'E2E Letterhead Co';
/** A made-up UEN for the masthead of a test. */
const UEN = '200000999Z';
/** Seed customers with no masthead. They are picked, never changed. */
const NO_MASTHEAD = 'Acme Trading';
const ANOTHER_WITH_NO_MASTHEAD = 'Beta Foods';

test.describe('The masthead on the delivery order sheet', { tag: ['@e2e', '@needs-identity', '@orders', '@customers'] }, () => {
  // Every test makes a customer and a masthead through the screens, and some write an order or an invoice.
  test.slow();

  /** A main contractor of the test's own: a customer with a masthead attached (online), optionally with a logo and a UEN. */
  const aMainContractor = async (manager: Parameters<typeof given>[0], options?: { withLogo?: boolean }): Promise<{ contractor: Customer; masthead: Masthead }> => {
    const contractor = CustomerBuilder.named('Contractor');
    const masthead = MastheadBuilder.named('Contractor');
    await given(manager).wasAbleTo(
      OpenTheApp.now(),
      OpenTheCustomers.now(),
      AddACustomerOnTheCustomersScreen.with({ name: contractor.name, phone: contractor.phone, address: contractor.address }),
      MakeAMasthead.forTheCustomer(contractor.name, { ...masthead, registrationNo: UEN }, options?.withLogo ? Pictures.aPng() : undefined),
    );
    return { contractor, masthead };
  };

  test("a main contractor's masthead is at the top of the paper and Billed To is marked", async ({ manager }) => {
    const { contractor, masthead } = await aMainContractor(manager);
    await when(manager).performs(StartAnOrderForTheCustomer.named(contractor.name));
    await then(manager).shouldSee(TheOrderMasthead.isOnThePaper(masthead.heading, masthead.address)).and(TheOrderMasthead.choiceShows(masthead.label));
  });

  test("the paper shows the masthead's UEN line and its logo", async ({ manager }) => {
    const { contractor } = await aMainContractor(manager, { withLogo: true });
    await when(manager).performs(StartAnOrderForTheCustomer.named(contractor.name));
    await then(manager).shouldSee(TheOrderMasthead.showsTheUenAndTheLogo(UEN));
  });

  test('the choice offers Our letterhead first and the mastheads that are on the computer', async ({ manager }) => {
    const { masthead } = await aMainContractor(manager);
    await when(manager).performs(StartAnOrderForTheCustomer.named(NO_MASTHEAD));
    await then(manager).shouldSee(TheOrderMasthead.choiceOffers(masthead.label));
  });

  test('the choice follows Billed To: a customer with no masthead goes back to our own letterhead', async ({ manager }) => {
    const { contractor } = await aMainContractor(manager);
    await given(manager).wasAbleTo(StartAnOrderForTheCustomer.named(contractor.name));
    await when(manager).performs(PickACustomer.named(NO_MASTHEAD));
    await then(manager)
      .shouldSee(TheOrderMasthead.choiceShows(ORDER_MASTHEAD_WORDS.ours))
      .and(TheOrderMasthead.saysWhyItIsOurLetterhead(ORDER_MASTHEAD_WORDS.noMasthead))
      .and(TheOrderMasthead.followsTheCustomer());
  });

  test('a masthead picked by hand is on the paper, and the link back to the customer is offered', async ({ manager }) => {
    const { masthead } = await aMainContractor(manager);
    await given(manager).wasAbleTo(StartAnOrderForTheCustomer.named(NO_MASTHEAD));
    await when(manager).performs(ChooseTheOrdersMasthead.named(masthead.label));
    await then(manager).shouldSee(TheOrderMasthead.isOnThePaper(masthead.heading, masthead.address)).and(TheOrderMasthead.offersToFollowTheCustomer());
  });

  test('a masthead picked by hand is dropped when Billed To changes', async ({ manager }) => {
    const { masthead } = await aMainContractor(manager);
    await given(manager).wasAbleTo(StartAnOrderForTheCustomer.named(NO_MASTHEAD), ChooseTheOrdersMasthead.named(masthead.label));
    await when(manager).performs(PickACustomer.named(ANOTHER_WITH_NO_MASTHEAD));
    await then(manager).shouldSee(TheOrderMasthead.choiceShows(ORDER_MASTHEAD_WORDS.ours)).and(TheOrderMasthead.followsTheCustomer());
  });

  test("Use this customer's masthead returns to following Billed To", async ({ manager }) => {
    const { contractor, masthead } = await aMainContractor(manager);
    await given(manager).wasAbleTo(StartAnOrderForTheCustomer.named(contractor.name), ChooseTheOrdersMasthead.ourLetterhead());
    await when(manager).performs(UseThisCustomersMasthead.now());
    await then(manager).shouldSee(TheOrderMasthead.isOnThePaper(masthead.heading, masthead.address)).and(TheOrderMasthead.followsTheCustomer());
  });

  test('picking Our letterhead puts our own letterhead on the paper, with its own note', async ({ manager, admin }) => {
    const { contractor } = await aMainContractor(manager);
    await given(admin).wasAbleTo(SaveTheLetterhead.named(OUR_LETTERHEAD));
    await given(manager).wasAbleTo(StartAnOrderForTheCustomer.named(contractor.name));
    await when(manager).performs(ChooseTheOrdersMasthead.ourLetterhead());
    await then(manager).shouldSee(TheOrderMasthead.isOurLetterhead(OUR_LETTERHEAD, ORDER_MASTHEAD_WORDS.pickedOurs)).and(TheOrderMasthead.offersToFollowTheCustomer());
  });

  test('on a main contractor paper nothing of our own business name is on the sheet', async ({ manager, admin }) => {
    // The test above proves our name shows when our letterhead is chosen; here it is saved and must not show.
    const { contractor } = await aMainContractor(manager);
    await given(admin).wasAbleTo(SaveTheLetterhead.named(OUR_LETTERHEAD));
    await given(manager).wasAbleTo(StartAnOrderForTheCustomer.named(NO_MASTHEAD));
    await when(manager).performs(PickACustomer.named(contractor.name));
    await then(manager).shouldSee(TheOrderMasthead.hasNothingOfOurNameOnTheSheet(OUR_LETTERHEAD));
  });

  test('while Ordered By is the same as Billed To the sheet says it is not printed', async ({ manager }) => {
    const { contractor } = await aMainContractor(manager);
    await when(manager).performs(StartAnOrderForTheCustomer.named(contractor.name));
    await then(manager).shouldSee(TheOrderMasthead.saysOrderedByIsNotPrinted());
  });

  test('typing other names under Ordered By takes that note away', async ({ manager }) => {
    const { contractor } = await aMainContractor(manager);
    await given(manager).wasAbleTo(StartAnOrderForTheCustomer.named(contractor.name));
    await when(manager).performs(TypeTheOrderedBy.words('Site foreman Tan'));
    await then(manager).shouldSee(TheOrderMasthead.hasNoOrderedByNote());
  });

  test('a saved order names its masthead as words, has no choice, and can be printed', async ({ manager }) => {
    const { contractor, masthead } = await aMainContractor(manager);
    await when(manager).performs(SubmitAnOrderFor.the(contractor));
    await then(manager).shouldSee(TheOrderMasthead.namesTheMasthead(masthead.label)).and(TheOrderMasthead.headIs(masthead.heading)).and(TheOrderMasthead.canBePrinted());
  });

  test('a masthead picked by hand on a saved order is saved with Done', async ({ manager }) => {
    const { contractor } = await aMainContractor(manager);
    await given(manager).wasAbleTo(
      SubmitAnOrderFor.the(contractor),
      PressEditOnTheOrder.now(),
      ChooseTheOrdersMasthead.ourLetterhead(),
      FinishEditingTheOrder.now(),
      WaitFor.gone(OrderSheetLocators.done, 'Done, once the order is saved'),
    );
    await when(manager).performs(OpenTheSavedOrder.of(contractor));
    await then(manager).shouldSee(TheOrderMasthead.namesTheMasthead(ORDER_MASTHEAD_WORDS.ours));
  });

  /** The masthead is edited: a new version with another heading. */
  const aNewHeadingFor = (contractor: Customer, heading: string) => [
    OpenTheApp.now(),
    OpenTheCustomers.now(),
    OpenTheCustomerPage.of(contractor.name),
    EditTheMasthead.now(),
    FillTheMastheadForm.with({ heading }),
    SaveTheMasthead.now(),
  ];

  test('a saved order keeps the version of the masthead it was saved with', async ({ manager }) => {
    const { contractor, masthead } = await aMainContractor(manager);
    await given(manager).wasAbleTo(SubmitAnOrderFor.the(contractor), ...aNewHeadingFor(contractor, `${masthead.heading} Renamed`));
    await when(manager).performs(OpenTheSavedOrder.of(contractor));
    await then(manager).shouldSee(TheOrderMasthead.headIs(masthead.heading));
  });

  test('a new order takes the newest version of the masthead', async ({ manager }) => {
    const { contractor, masthead } = await aMainContractor(manager);
    const newHeading = `${masthead.heading} Renamed`;
    await given(manager).wasAbleTo(...aNewHeadingFor(contractor, newHeading));
    await when(manager).performs(StartAnOrderForTheCustomer.named(contractor.name));
    await then(manager).shouldSee(TheOrderMasthead.headIs(newHeading));
  });

  test('an order on an issued invoice names its masthead as words on its locked sheet', async ({ manager }) => {
    const { contractor, masthead } = await aMainContractor(manager);
    await given(manager).wasAbleTo(SubmitAnOrderFor.the(contractor), IssueTheDraftInvoiceOf.for(contractor));
    await when(manager).performs(OpenTheSavedOrder.of(contractor));
    await then(manager).shouldSee(TheOrderMasthead.namesTheMasthead(masthead.label)).and(TheOrderMasthead.headIs(masthead.heading));
  });
});
