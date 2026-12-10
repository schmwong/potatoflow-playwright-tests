/**
 * @fileoverview MarkAnOrderAsPaid: a manager says an order is Already Paid (`commands/already-paid`).
 * @module tasks/server/payments/MarkAnOrderAsPaid
 * @category Tasks
 *
 * Only refusals are exercised: a successful Already Paid needs the revision the person looked at
 * (`seenRevisionId`), which the contract does not let a test read. The default revision is one nobody looked at,
 * so the order has "moved" and nothing can be made from it.
 */
import type { Actor } from '../../../core/Actor';
import type { Task } from '../../../core/Task';
import { ROUTES } from '../../../../tests/support/routes';
import { readSeedSummary } from '../../../../tests/support/seed';
import { CallTheServer } from '../CallTheServer';

/** A revision the person never looked at. */
const MOVED = 'e2e-revision-that-never-was';

type Field = 'doId' | 'seenRevisionId' | 'paymentMode';

export class MarkAnOrderAsPaid implements Task {
  private constructor(
    private readonly order: 'unbilled' | 'missing-from-the-world' | { value: unknown },
    private readonly revision: unknown,
    private readonly mode: unknown,
    private readonly left: readonly Field[],
  ) {}

  /** An order that is on no invoice, found in the seed summary (section 3), never by a written number. */
  static theUnbilledSeededOrder(): MarkAnOrderAsPaid {
    return new MarkAnOrderAsPaid('unbilled', MOVED, 'cash', []);
  }

  /** An order that does not exist. */
  static anOrderThatDoesNotExist(): MarkAnOrderAsPaid {
    return new MarkAnOrderAsPaid('missing-from-the-world', MOVED, 'cash', []);
  }

  /** Pay by this way, which may be one the server does not know. */
  payingBy(mode: unknown): MarkAnOrderAsPaid {
    return new MarkAnOrderAsPaid(this.order, this.revision, mode, this.left);
  }

  /** Name this value as the order, e.g. a number where text belongs. */
  namingTheOrderAs(value: unknown): MarkAnOrderAsPaid {
    return new MarkAnOrderAsPaid({ value }, this.revision, this.mode, this.left);
  }

  /** Leave one of the three fields out of the request. */
  without(field: Field): MarkAnOrderAsPaid {
    return new MarkAnOrderAsPaid(this.order, this.revision, this.mode, [...this.left, field]);
  }

  getStepName(): string {
    return 'Mark an order as already paid';
  }

  async performAs(actor: Actor): Promise<void> {
    const doId =
      this.order === 'unbilled'
        ? this.unbilledOrderId()
        : this.order === 'missing-from-the-world'
          ? 'e2e-no-such-order'
          : this.order.value;
    const fields: Record<Field, unknown> = { doId, seenRevisionId: this.revision, paymentMode: this.mode };
    for (const field of this.left) delete (fields as Partial<Record<Field, unknown>>)[field];
    await actor.attemptsTo(CallTheServer.post(ROUTES.alreadyPaid, fields));
  }

  private unbilledOrderId(): string {
    const found = readSeedSummary().deliveryOrders.find((o) => o.invoice === null);
    if (!found) throw new Error('The seed summary has no order on no invoice.');
    return found.id;
  }
}
