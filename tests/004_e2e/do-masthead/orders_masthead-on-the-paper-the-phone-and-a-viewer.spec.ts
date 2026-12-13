/**
 * @fileoverview End to end: the masthead on the paper view (what a phone and a viewer open), the Ordered By rule on that paper,
 * the phone form's one read-only line, and what a viewer sees (contract 5.2j, 2026-12-13 (c)).
 * @category E2E Tests
 *
 * Paired with the application change on the branch `feat/main-contractor-profiles-do-sheet-and-uat-seed`.
 *
 * The paper views are read on a phone-sized window (the window gets its size back before the next test). A viewer has no sheet:
 * a viewer opens the order from its card and lands on the paper view, with no choice to change.
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { given, then, when } from '../../../screenplay/bdd/BddHelpers';
import { ORDER_MASTHEAD_WORDS, TheOrderMasthead } from '../../../screenplay/questions/order-masthead/TheOrderMasthead';
import { CustomerBuilder, type Customer } from '../../../screenplay/support/data/customers';
import { MastheadBuilder, type Masthead } from '../../../screenplay/support/data/mastheads';
import { AddACustomerOnTheCustomersScreen } from '../../../screenplay/tasks/customers/AddACustomerOnTheCustomersScreen';
import { OpenTheCustomers } from '../../../screenplay/tasks/customers/OpenTheCustomers';
import { SaveTheLetterhead } from '../../../screenplay/tasks/letterhead/SaveTheLetterhead';
import { MakeAMasthead } from '../../../screenplay/tasks/masthead/MakeAMasthead';
import { OpenTheApp } from '../../../screenplay/tasks/navigation/OpenTheApp';
import { OpenThePaperOfTheOrder } from '../../../screenplay/tasks/order-masthead/OpenThePaperOfTheOrder';
import { StartAnOrderOnAPhoneForTheCustomer } from '../../../screenplay/tasks/order-masthead/StartAnOrderOnAPhoneForTheCustomer';
import { SubmitAnOrderFor } from '../../../screenplay/tasks/order-masthead/SubmitAnOrderFor';
import { OpenTheOrderPaper } from '../../../screenplay/tasks/papers/OpenTheOrderPaper';

/** The words of our own letterhead: the same as the papers spec saves, so a second save changes nothing. */
const OUR_LETTERHEAD = 'E2E Letterhead Co';
const FOREMAN = 'Site foreman Tan';

test.describe('The masthead on the paper, on a phone and for a viewer', { tag: ['@e2e', '@needs-identity', '@orders', '@customers'] }, () => {
  test.slow();

  /** A main contractor of the test's own: a customer with a masthead attached (online). */
  const aMainContractor = async (manager: Parameters<typeof given>[0]): Promise<{ contractor: Customer; masthead: Masthead }> => {
    const contractor = CustomerBuilder.named('Contractor');
    const masthead = MastheadBuilder.named('Contractor');
    await given(manager).wasAbleTo(
      OpenTheApp.now(),
      OpenTheCustomers.now(),
      AddACustomerOnTheCustomersScreen.with({ name: contractor.name, phone: contractor.phone, address: contractor.address }),
      MakeAMasthead.forTheCustomer(contractor.name, masthead),
    );
    return { contractor, masthead };
  };

  test('the paper of a main contractor order carries the masthead and no Ordered By box while it is the same as Billed To', async ({ manager }) => {
    const { contractor, masthead } = await aMainContractor(manager);
    await given(manager).wasAbleTo(SubmitAnOrderFor.the(contractor));
    await when(manager).performs(OpenTheOrderPaper.of(contractor.name));
    await then(manager).shouldSee(TheOrderMasthead.paperViewIsOfTheMasthead(masthead.heading)).and(TheOrderMasthead.paperViewHasNoOrderedBy());
  });

  test('the paper of a main contractor order prints the names typed under Ordered By', async ({ manager }) => {
    const { contractor } = await aMainContractor(manager);
    await given(manager).wasAbleTo(SubmitAnOrderFor.the(contractor, { orderedBy: FOREMAN }));
    await when(manager).performs(OpenTheOrderPaper.of(contractor.name));
    await then(manager).shouldSee(TheOrderMasthead.paperViewPrintsOrderedBy(FOREMAN));
  });

  test('our own paper still prints Ordered By as before', async ({ manager, admin }) => {
    const plain = CustomerBuilder.named('Plain');
    await given(admin).wasAbleTo(SaveTheLetterhead.named(OUR_LETTERHEAD));
    await given(manager).wasAbleTo(
      OpenTheApp.now(),
      OpenTheCustomers.now(),
      AddACustomerOnTheCustomersScreen.with({ name: plain.name, phone: plain.phone, address: plain.address }),
      SubmitAnOrderFor.the(plain),
    );
    await when(manager).performs(OpenTheOrderPaper.of(plain.name));
    await then(manager).shouldSee(TheOrderMasthead.paperViewIsOurLetterhead(OUR_LETTERHEAD)).and(TheOrderMasthead.paperViewPrintsOrderedBy(plain.name));
  });

  test('the phone form says which masthead the order uses, with no selector', async ({ manager }) => {
    const { contractor, masthead } = await aMainContractor(manager);
    await when(manager).performs(StartAnOrderOnAPhoneForTheCustomer.named(contractor.name));
    await then(manager).shouldSee(TheOrderMasthead.phoneLineSays(ORDER_MASTHEAD_WORDS.phoneMasthead(masthead.label), 'contractor'));
  });

  test('the phone form says Uses our letterhead for a customer with no masthead', async ({ manager }) => {
    await aMainContractor(manager);
    await when(manager).performs(StartAnOrderOnAPhoneForTheCustomer.named('Acme Trading'));
    await then(manager).shouldSee(TheOrderMasthead.phoneLineSays(ORDER_MASTHEAD_WORDS.phoneOurs, 'ours'));
  });

  test('a viewer opens the order on its paper view: the masthead, no choice, no Ordered By box', async ({ manager, viewer }) => {
    const { contractor, masthead } = await aMainContractor(manager);
    await given(manager).wasAbleTo(SubmitAnOrderFor.the(contractor));
    await when(viewer).performs(OpenThePaperOfTheOrder.of(contractor));
    await then(viewer).shouldSee(TheOrderMasthead.paperViewIsOfTheMasthead(masthead.heading)).and(TheOrderMasthead.paperViewHasNoOrderedBy());
  });
});
