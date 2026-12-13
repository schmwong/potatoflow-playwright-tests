/**
 * @fileoverview End to end: the Masthead part of a customer's page for a manager: make a masthead with a logo, attach one that
 * exists, choose a different one, edit it (a new version) and detach it (contract 5.2i, 2026-12-13 (b)).
 * @category E2E Tests
 *
 * Paired with the application change on the branch `feat/main-contractor-profiles-screens-and-logo-picker`.
 *
 * The contract seeds no masthead, so each test makes its own through the form (a manager, online), on a customer of its own
 * added from the Customers screen. Names are unique, so one test's masthead is never another's.
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { given, then, when } from '../../../screenplay/bdd/BddHelpers';
import { TheCustomerMasthead } from '../../../screenplay/questions/masthead/TheCustomerMasthead';
import { TheMastheadForm } from '../../../screenplay/questions/masthead/TheMastheadForm';
import { CustomerBuilder, type Customer } from '../../../screenplay/support/data/customers';
import { MastheadBuilder } from '../../../screenplay/support/data/mastheads';
import { Pictures } from '../../../screenplay/support/data/pictures';
import { AddACustomerOnTheCustomersScreen } from '../../../screenplay/tasks/customers/AddACustomerOnTheCustomersScreen';
import { OpenTheCustomerPage } from '../../../screenplay/tasks/customers/OpenTheCustomerPage';
import { OpenTheCustomers } from '../../../screenplay/tasks/customers/OpenTheCustomers';
import { ChooseAMasthead } from '../../../screenplay/tasks/masthead/ChooseAMasthead';
import { CloseTheMastheadForm } from '../../../screenplay/tasks/masthead/CloseTheMastheadForm';
import { DetachTheMasthead } from '../../../screenplay/tasks/masthead/DetachTheMasthead';
import { EditTheMasthead } from '../../../screenplay/tasks/masthead/EditTheMasthead';
import { FillTheMastheadForm } from '../../../screenplay/tasks/masthead/FillTheMastheadForm';
import { MakeAMasthead } from '../../../screenplay/tasks/masthead/MakeAMasthead';
import { OpenTheMastheadChoice } from '../../../screenplay/tasks/masthead/OpenTheMastheadChoice';
import { SaveTheMasthead } from '../../../screenplay/tasks/masthead/SaveTheMasthead';
import { OpenTheApp } from '../../../screenplay/tasks/navigation/OpenTheApp';

test.describe("The Masthead part of a customer's page", { tag: ['@e2e', '@needs-identity', '@customers'] }, () => {
  // Each test adds one to three customers and makes up to two mastheads first.
  test.slow();

  const addTheCustomer = (customer: Customer) => AddACustomerOnTheCustomersScreen.with({ name: customer.name, phone: customer.phone, address: customer.address });

  test('a customer with no masthead is offered to attach one or to make one', async ({ manager }) => {
    const customer = CustomerBuilder.named('Plain');
    await given(manager).wasAbleTo(OpenTheApp.now(), OpenTheCustomers.now(), addTheCustomer(customer));
    await when(manager).performs(OpenTheCustomerPage.of(customer.name));
    await then(manager).shouldSee(TheCustomerMasthead.hasNone());
  });

  test('a masthead made with a logo is saved and attached to the customer in the same press', async ({ manager }) => {
    const customer = CustomerBuilder.named('Maker');
    const masthead = MastheadBuilder.named('Maker');
    await given(manager).wasAbleTo(OpenTheApp.now(), OpenTheCustomers.now(), addTheCustomer(customer));
    await when(manager).performs(MakeAMasthead.forTheCustomer(customer.name, masthead, Pictures.aPng()));
    await then(manager)
      .shouldSee(TheCustomerMasthead.saidItIsSavedAndAttached(customer.name))
      .and(TheCustomerMasthead.isAttached(masthead.label, masthead.heading))
      .and(TheCustomerMasthead.showsTheLogo())
      .and(TheCustomerMasthead.offersChooseEditAndDetach());
  });

  test('a masthead that exists can be attached to a customer that has none', async ({ manager }) => {
    const owner = CustomerBuilder.named('Owner');
    const other = CustomerBuilder.named('Other');
    const masthead = MastheadBuilder.named('Shared');
    await given(manager).wasAbleTo(OpenTheApp.now(), OpenTheCustomers.now(), addTheCustomer(owner), addTheCustomer(other));
    await given(manager).wasAbleTo(MakeAMasthead.forTheCustomer(owner.name, masthead), OpenTheApp.now(), OpenTheCustomers.now(), OpenTheCustomerPage.of(other.name));
    await when(manager).performs(ChooseAMasthead.named(masthead.label));
    await then(manager).shouldSee(TheCustomerMasthead.saidItIsAttached(masthead.label, other.name)).and(TheCustomerMasthead.isAttached(masthead.label, masthead.heading));
  });

  test('the choice lists the mastheads A to Z and offers Make a new masthead and Close', async ({ manager }) => {
    const first = CustomerBuilder.named('First');
    const second = CustomerBuilder.named('Second');
    const third = CustomerBuilder.named('Third');
    const zebra = MastheadBuilder.named('Zebra');
    const aardvark = MastheadBuilder.named('Aardvark');
    await given(manager).wasAbleTo(OpenTheApp.now(), OpenTheCustomers.now(), addTheCustomer(first), addTheCustomer(second), addTheCustomer(third));
    await given(manager).wasAbleTo(MakeAMasthead.forTheCustomer(first.name, zebra), MakeAMasthead.forTheCustomer(second.name, aardvark), OpenTheApp.now(), OpenTheCustomers.now(), OpenTheCustomerPage.of(third.name));
    await when(manager).performs(OpenTheMastheadChoice.now());
    await then(manager).shouldSee(TheMastheadForm.choiceListsInOrder(aardvark.label, zebra.label));
  });

  test('a customer can be switched to a different masthead', async ({ manager }) => {
    const first = CustomerBuilder.named('Switcher');
    const second = CustomerBuilder.named('Keeper');
    const current = MastheadBuilder.named('Current');
    const next = MastheadBuilder.named('Next');
    await given(manager).wasAbleTo(OpenTheApp.now(), OpenTheCustomers.now(), addTheCustomer(first), addTheCustomer(second));
    await given(manager).wasAbleTo(MakeAMasthead.forTheCustomer(first.name, current), MakeAMasthead.forTheCustomer(second.name, next), OpenTheApp.now(), OpenTheCustomers.now(), OpenTheCustomerPage.of(first.name));
    await when(manager).performs(ChooseAMasthead.named(next.label));
    await then(manager).shouldSee(TheCustomerMasthead.saidItIsAttached(next.label, first.name)).and(TheCustomerMasthead.isAttached(next.label, next.heading));
  });

  test('editing a masthead saves a new version, which the customer page shows', async ({ manager }) => {
    const customer = CustomerBuilder.named('Editor');
    const masthead = MastheadBuilder.named('Editable');
    await given(manager).wasAbleTo(OpenTheApp.now(), OpenTheCustomers.now(), addTheCustomer(customer), MakeAMasthead.forTheCustomer(customer.name, masthead));
    await when(manager).performs(EditTheMasthead.now(), FillTheMastheadForm.with({ heading: 'Heading Two Pte Ltd' }), SaveTheMasthead.now());
    await then(manager).shouldSee(TheCustomerMasthead.saidItIsSaved()).and(TheCustomerMasthead.isAttached(masthead.label, 'Heading Two Pte Ltd'));
  });

  test('the edit form opens with the name and heading of the masthead and the note about saved orders', async ({ manager }) => {
    const customer = CustomerBuilder.named('Reader');
    const masthead = MastheadBuilder.named('Readable');
    await given(manager).wasAbleTo(OpenTheApp.now(), OpenTheCustomers.now(), addTheCustomer(customer), MakeAMasthead.forTheCustomer(customer.name, masthead));
    await when(manager).performs(EditTheMasthead.now());
    await then(manager).shouldSee(TheMastheadForm.isEditing(masthead.label, masthead.heading));
  });

  test('saving an edit that changes nothing says nothing was changed', async ({ manager }) => {
    const customer = CustomerBuilder.named('Idle');
    const masthead = MastheadBuilder.named('Unchanged');
    await given(manager).wasAbleTo(OpenTheApp.now(), OpenTheCustomers.now(), addTheCustomer(customer), MakeAMasthead.forTheCustomer(customer.name, masthead), EditTheMasthead.now());
    await when(manager).performs(SaveTheMasthead.now());
    await then(manager).shouldSee(TheCustomerMasthead.saidNothingWasChanged());
  });

  test('Close in the edit form saves nothing', async ({ manager }) => {
    const customer = CustomerBuilder.named('Closer');
    const masthead = MastheadBuilder.named('Kept');
    await given(manager).wasAbleTo(OpenTheApp.now(), OpenTheCustomers.now(), addTheCustomer(customer), MakeAMasthead.forTheCustomer(customer.name, masthead), EditTheMasthead.now());
    await when(manager).performs(FillTheMastheadForm.with({ heading: 'Not Saved Pte Ltd' }), CloseTheMastheadForm.now());
    await then(manager).shouldSee(TheMastheadForm.isGone()).and(TheCustomerMasthead.isAttached(masthead.label, masthead.heading));
  });

  test('Detach masthead takes it off the customer at once, with no confirmation box', async ({ manager }) => {
    const customer = CustomerBuilder.named('Detacher');
    const masthead = MastheadBuilder.named('Detachable');
    await given(manager).wasAbleTo(OpenTheApp.now(), OpenTheCustomers.now(), addTheCustomer(customer), MakeAMasthead.forTheCustomer(customer.name, masthead));
    await when(manager).performs(DetachTheMasthead.now());
    await then(manager).shouldSee(TheCustomerMasthead.saidItIsDetached(customer.name)).and(TheCustomerMasthead.hasNone());
  });
});
