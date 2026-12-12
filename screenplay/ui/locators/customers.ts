/**
 * @fileoverview Locators for the Customers screen and the Edit Customer Details form (contract 5.2e, 2026-12-11 (e)).
 * @module ui/locators/customers
 *
 * The same `customer-form` is used in two places: in `customers-editor` on the Customers screen and in
 * `customer-edit-dialog` on an order. Its ids repeat, so every box is looked for inside one of the two.
 */
import type { Target } from '../../core/Target';
import { byTestId } from './byTestId';

/** The button to the Customers screen: `home-customers` on Home, `centre-customers` on the first screen of a wide window. */
export const customersButton: Target = (page) => page.getByTestId('home-customers').or(page.getByTestId('centre-customers'));

export const CustomersLocators = {
  screen: byTestId('screen-customers'),
  back: byTestId('customers-back'),
  loading: byTestId('customers-loading'),
  search: byTestId('customers-search'),
  list: byTestId('customers-list'),
  items: byTestId('customers-item'),
  /** The list, or the sentence that there is nothing in it: whichever the screen settles on. */
  listOrNone: ((page) => page.getByTestId('customers-list').or(page.getByTestId('customers-none'))) as Target,
  none: byTestId('customers-none'),
  flash: byTestId('customers-flash'),
  viewOnly: byTestId('customers-view-only'),
  edit: byTestId('customers-edit'),
  editor: byTestId('customers-editor'),
} as const;

/** The rows whose name reads `name`. A test's own customer has a name nobody else's has. */
export const customerItemNamed =
  (name: string): Target =>
  (page) =>
    page.getByTestId('customers-item').filter({ has: page.getByTestId('customers-item-name').filter({ hasText: name }) });

/** A part of the row of the customer named `name`. */
export const inCustomerItem =
  (name: string, testId: string): Target =>
  (page) =>
    customerItemNamed(name)(page).getByTestId(testId);

/** Where a `customer-form` is: on the Customers screen, or in the dialog on an order. */
export type FormPlace = 'screen' | 'dialog';

const scopeOf = (place: FormPlace): string => (place === 'screen' ? 'customers-editor' : 'customer-edit-dialog');
const inForm =
  (place: FormPlace, testId: string): Target =>
  (page) =>
    page.getByTestId(scopeOf(place)).getByTestId(testId);

export const CustomerFormLocators = {
  form: (place: FormPlace): Target => inForm(place, 'customer-form'),
  company: (place: FormPlace): Target => inForm(place, 'customer-company'),
  person: (place: FormPlace): Target => inForm(place, 'customer-person'),
  aliases: (place: FormPlace): Target => inForm(place, 'customer-aliases'),
  phone: (place: FormPlace): Target => inForm(place, 'customer-phone'),
  address: (place: FormPlace): Target => inForm(place, 'customer-address'),
  code: (place: FormPlace): Target => inForm(place, 'customer-code'),
  helper: (place: FormPlace): Target => inForm(place, 'customer-helper'),
  problem: (place: FormPlace): Target => inForm(place, 'customer-problem'),
  save: (place: FormPlace): Target => inForm(place, 'customer-save'),
  close: (place: FormPlace): Target => inForm(place, 'customer-close'),
} as const;

/** Edit Customer Details inside an order (contract 5.2e). */
export const CustomerDialogLocators = {
  open: byTestId('billed-edit-customer'),
  dialog: byTestId('customer-edit-dialog'),
  title: byTestId('customer-edit-title'),
} as const;

/** Pick-first Billed To (contract 5.2f): the last row of the type-ahead, and the Add New Customer dialog. */
export const BilledToLocators = {
  options: byTestId('billed-name-options'),
  option: byTestId('billed-name-option'),
  addNew: byTestId('billed-add-new'),
  /** The last row of the type-ahead, whatever it is. */
  lastRow: ((page) => page.getByTestId('billed-name-options').getByRole('option').last()) as Target,
  error: byTestId('order-error-billed-name'),
} as const;

/** The customer rows of the Billed To type-ahead whose text holds `name` (a test's own customer has a name nobody else's has). */
export const billedOptionNamed =
  (name: string): Target =>
  (page) =>
    page.getByTestId('billed-name-option').filter({ hasText: name });

export const NewCustomerLocators = {
  dialog: byTestId('newcustomer-dialog'),
  title: byTestId('newcustomer-title'),
  name: byTestId('newcustomer-name'),
  kindCompany: byTestId('newcustomer-kind-company'),
  kindPerson: byTestId('newcustomer-kind-person'),
  phone: byTestId('newcustomer-phone'),
  address: byTestId('newcustomer-address'),
  hint: byTestId('newcustomer-hint'),
  add: byTestId('newcustomer-add'),
  addAnyway: byTestId('newcustomer-add-anyway'),
  close: byTestId('newcustomer-close'),
  problem: byTestId('newcustomer-problem'),
  exact: byTestId('newcustomer-exact'),
  similar: byTestId('newcustomer-similar'),
  warningTitle: byTestId('newcustomer-warning-title'),
  warningBody: byTestId('newcustomer-warning-body'),
  matches: byTestId('newcustomer-match'),
  matchName: byTestId('newcustomer-match-name'),
  use: byTestId('newcustomer-use'),
} as const;

/** The move confirmation (contract 5.2f). */
export const MoveDoLocators = {
  dialog: byTestId('order-move-dialog'),
  confirm: byTestId('order-move-confirm'),
  keep: byTestId('order-move-keep'),
} as const;
