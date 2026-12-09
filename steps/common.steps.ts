/**
 * @fileoverview Steps every feature uses: who is in the scenario, and moving between the first screen and the lists.
 * @module steps/common
 */
import { Given, When } from '../screenplay/fixtures/bdd';
import { isRoleProfile } from '../screenplay/fixtures/identities';
import { Click } from '../screenplay/interactions/Click';
import { OpenTheApp, OpenTheInvoicesList, OpenTheOrdersList } from '../screenplay/tasks/business/lists';
import { SubmitANewOrder } from '../screenplay/tasks/business/orders';
import { doing } from '../screenplay/tasks/compose';
import { listsBack } from '../screenplay/ui/targets';

Given('Vera has a fresh browser', async ({ cast }) => {
  await cast.visitor('Vera');
});

Given('{word} is signed in as a {word}', async ({ cast }, name: string, role: string) => {
  if (!isRoleProfile(role)) throw new Error(`"${role}" is not a role the contract knows (manager, viewer, admin).`);
  await cast.signedInAs(name, role);
});

Given('{word} has submitted {int} order(s) for customer {string}', async ({ cast }, name: string, count: number, alias: string) => {
  const manager = cast.actorNamed(name);
  const customer = cast.customer(alias);
  await manager.attemptsTo(OpenTheApp.now(), OpenTheOrdersList.now());
  for (let i = 0; i < count; i += 1) {
    await manager.attemptsTo(
      SubmitANewOrder.for({ billedName: customer.name, billedPhone: customer.phone, item: `E2E item ${i + 1}`, quantity: i + 1, unitPrice: 10 }),
    );
  }
});

Given('{word} opens the app', async ({ cast }, name: string) => {
  await cast.actorNamed(name).attemptsTo(OpenTheApp.now());
});

Given('{word} opens the delivery orders', async ({ cast }, name: string) => {
  await cast.actorNamed(name).attemptsTo(OpenTheOrdersList.now());
});

When('{word} opens the invoices', async ({ cast }, name: string) => {
  await cast.actorNamed(name).attemptsTo(OpenTheInvoicesList.now());
});

When('{word} goes back to the first screen', async ({ cast }, name: string) => {
  await cast.actorNamed(name).attemptsTo(doing('goes back to the first screen', Click.on(listsBack, 'Back')));
});
