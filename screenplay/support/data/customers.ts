/**
 * @fileoverview Test data builder: a customer nobody else in the run has, so tests never meet each other's orders.
 * @module support/data/customers
 */
export interface Customer {
  name: string;
  phone: string;
}

export class CustomerBuilder {
  private static counter = 0;

  /** A customer named `E2E <alias> <unique>`, with a phone number that is not a real one. */
  static named(alias: string): Customer {
    CustomerBuilder.counter += 1;
    const unique = `${Date.now().toString(36)}${CustomerBuilder.counter.toString(36)}`.toUpperCase();
    return { name: `E2E ${alias} ${unique}`, phone: `9${String(Math.floor(Math.random() * 1e7)).padStart(7, '0')}` };
  }
}

export interface NewOrder {
  customer: Customer;
  item: string;
  quantity?: number;
  unitPrice?: number;
}
