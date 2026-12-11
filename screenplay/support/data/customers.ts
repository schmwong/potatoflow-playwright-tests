/**
 * @fileoverview Test data builder: a customer nobody else in the run has, so tests never meet each other's orders.
 * @module support/data/customers
 */
export interface Customer {
  name: string;
  phone: string;
  /** A made-up delivery address: a new order needs one (`order-address` is required on the sheet). */
  address: string;
}

export class CustomerBuilder {
  private static counter = 0;

  /** A customer named `E2E <alias> <unique>`, with a phone number that is not a real one. */
  static named(alias: string): Customer {
    CustomerBuilder.counter += 1;
    const unique = `${Date.now().toString(36)}${CustomerBuilder.counter.toString(36)}`.toUpperCase();
    return {
      name: `E2E ${alias} ${unique}`,
      phone: `9${String(Math.floor(Math.random() * 1e7)).padStart(7, '0')}`,
      address: `${CustomerBuilder.counter} Test Street`,
    };
  }
}

export interface NewOrder {
  customer: Customer;
  item: string;
  /**
   * The customer already exists (an earlier order of this test made them). Under pick-first Billed To a new customer is
   * added through Add New Customer; one that exists is typed in full (name and phone) and counts as picked (contract 5.2f).
   */
  existingCustomer?: boolean;
  quantity?: number;
  unitPrice?: number;
}
