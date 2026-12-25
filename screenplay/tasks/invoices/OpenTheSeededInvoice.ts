/**
 * @fileoverview OpenTheSeededInvoice: from the invoice list, open the invoice that the seven-year world made with discounts and
 * surcharges on it, and wait for its paper (contract 5.2l, 2026-12-25 (a)).
 * @module tasks/invoices/OpenTheSeededInvoice
 * @category Tasks
 *
 * The contract names the three invoices by their state, their number of orders and "the newest", and the list is ordered by the dates of
 * the orders, so "the newest" is not always the first card. The task therefore opens, in the order of the list, the cards of that
 * state with at least so many orders that are billed to a seeded customer, and stops at the first whose paper has a row of a
 * discount or a surcharge. It fails when none has, which is how a world made before this change shows (it needs a fresh seed). An
 * invoice that a test of the same run made is billed to a customer of its own, so it is never one of the cards.
 *
 * The seven-year world holds about 1,400 orders, so its list takes longer than a small world's to fill: the first card is waited for
 * for a minute. The world has its own letterhead, so its papers show without a saved one.
 *
 * @example await actor.attemptsTo(OpenTheSeededInvoice.carryingLines({ state: 'DRAFT', orders: 3, billedTo: seededCustomerNames() }));
 */
import { BrowseTheWeb } from '../../abilities/BrowseTheWeb';
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { WaitFor } from '../../interactions/WaitFor';
import { invoiceCardsWithOrders, invoiceOpenOf, InvoiceLocators, InvoicesLocators, type InvoiceState } from '../../ui/locators/invoices';
import { PaperModifierLocators } from '../../ui/locators/invoice-paper-modifiers';
import { nthOf } from '../../ui/locators/orders';
import { PrintedInvoiceLocators } from '../../ui/locators/papers';
import { OpenTheApp } from '../navigation/OpenTheApp';
import { OpenTheInvoicesList } from '../navigation/OpenTheInvoicesList';

const A_MINUTE = 60_000;
/** How long a paper is given to draw its rows once it is on the screen: the lines of a draft come from the working copy. */
const ROWS_MS = 1_500;

export interface SeededInvoiceKind {
  state: InvoiceState;
  /** At least this many orders (2 to 9) on the card. */
  orders: number;
  /** The names of the seeded customers the invoice may be billed to. */
  billedTo: string[];
}

export class OpenTheSeededInvoice implements Task {
  private constructor(private readonly kind: SeededInvoiceKind) {}

  static carryingLines(kind: SeededInvoiceKind): OpenTheSeededInvoice {
    return new OpenTheSeededInvoice(kind);
  }

  getStepName(): string {
    return `Open the seeded ${this.kind.state.toLowerCase()} invoice with at least ${this.kind.orders} order(s) that carries lines`;
  }

  async performAs(actor: Actor): Promise<void> {
    const { state, orders, billedTo } = this.kind;
    const cards = invoiceCardsWithOrders(state, orders, billedTo);
    await actor.attemptsTo(OpenTheApp.now(), OpenTheInvoicesList.now(), WaitFor.shown(cards, 'the first invoice of the kind', A_MINUTE));
    const page = actor.abilityTo(BrowseTheWeb).getPage();
    const howMany = await cards(page).count();
    for (let n = 0; n < howMany; n += 1) {
      await actor.attemptsTo(Click.on(invoiceOpenOf(nthOf(cards, n)), 'the invoice card'), WaitFor.shown(PrintedInvoiceLocators.paper, 'the paper of the invoice'));
      const carriesLines = await PaperModifierLocators.row(page)
        .first()
        .waitFor({ timeout: ROWS_MS })
        .then(
          () => true,
          () => false,
        );
      if (carriesLines) return;
      await actor.attemptsTo(Click.on(InvoiceLocators.back, 'Back to the invoices'), WaitFor.shown(InvoicesLocators.cards, 'the invoice list'));
    }
    throw new Error(`None of the ${howMany} seeded ${state.toLowerCase()} invoices with at least ${orders} orders carries a discount or a surcharge. Is this a world made before the change?`);
  }
}
