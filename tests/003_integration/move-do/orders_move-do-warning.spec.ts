/**
 * @fileoverview Integration: "Move this DO?": changing the billed customer of a saved order on a draft invoice asks first
 * (contract 5.2f, 2026-12-11 (f)).
 * @category Integration Tests
 *
 * Paired with the application change on the branch `feat/pick-first-billed-to-and-do-move-warning`.
 *
 * Each test makes two customers of its own, each with an order, opens the first order and presses Edit. A saved order is on a
 * draft invoice at once (contract 2026-12-09 (a)).
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { given, then, when } from '../../../screenplay/bdd/BddHelpers';
import { TheMoveDialog } from '../../../screenplay/questions/customers/TheMoveDialog';
import { CustomerBuilder, type Customer } from '../../../screenplay/support/data/customers';
import { MakeACustomer } from '../../../screenplay/tasks/customers/MakeACustomer';
import { PickACustomer } from '../../../screenplay/tasks/customers/PickACustomer';
import { AnswerTheMoveQuestion } from '../../../screenplay/tasks/orders/AnswerTheMoveQuestion';
import { FinishEditingTheOrder } from '../../../screenplay/tasks/orders/FinishEditingTheOrder';
import { OpenTheOrderForEditing } from '../../../screenplay/tasks/orders/OpenTheOrderForEditing';

test.describe('Move this DO?', { tag: ['@integration', '@needs-identity', '@customers', '@orders'] }, () => {
  // Every test makes two customers, each through an order.
  test.slow();

  let alpha: Customer;
  let beta: Customer;

  test.beforeEach(() => {
    alpha = CustomerBuilder.named('Alpha');
    beta = CustomerBuilder.named('Beta');
  });

  test('changing the billed customer and pressing Done asks to move the DO to a new draft for the new customer', async ({ manager }) => {
    await given(manager).wasAbleTo(MakeACustomer.named(alpha), MakeACustomer.named(beta), OpenTheOrderForEditing.of(alpha)).and(PickACustomer.named(beta.name));
    await when(manager).performs(FinishEditingTheOrder.now());
    await then(manager).shouldSee(TheMoveDialog.asksToMoveTheDoTo(beta.name));
  });

  test('Cancel leaves the order being edited, billed to the new customer', async ({ manager }) => {
    await given(manager)
      .wasAbleTo(MakeACustomer.named(alpha), MakeACustomer.named(beta), OpenTheOrderForEditing.of(alpha))
      .and(PickACustomer.named(beta.name))
      .and(FinishEditingTheOrder.now());
    await when(manager).performs(AnswerTheMoveQuestion.byCancelling());
    await then(manager).shouldSee(TheMoveDialog.leftTheSheetBeingEditedFor(beta.name));
  });

  test('Move it saves the order for the new customer', async ({ manager }) => {
    await given(manager)
      .wasAbleTo(MakeACustomer.named(alpha), MakeACustomer.named(beta), OpenTheOrderForEditing.of(alpha))
      .and(PickACustomer.named(beta.name))
      .and(FinishEditingTheOrder.now());
    await when(manager).performs(AnswerTheMoveQuestion.byMovingIt());
    await then(manager).shouldSee(TheMoveDialog.movedTheOrderTo(beta.name));
  });

  test('pressing Done without changing the customer does not ask', async ({ manager }) => {
    await given(manager).wasAbleTo(MakeACustomer.named(alpha), OpenTheOrderForEditing.of(alpha));
    await when(manager).performs(FinishEditingTheOrder.now());
    await then(manager).shouldSee(TheMoveDialog.doesNotAsk());
  });
});
