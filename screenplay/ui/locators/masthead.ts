/**
 * @fileoverview Locators for main contractor profiles, which people call mastheads (contract 5.2i, 2026-12-13 (b)): the Customers
 * filter and the Masthead tag, the Masthead part of a customer's page, the choice, the form, and the tag in the Billed To list.
 * @module ui/locators/masthead
 */
import type { Target } from '../../core/Target';
import { byTestId } from './byTestId';
import { billedOptionNamed, inCustomerItem } from './customers';

/** On the first screen, next to Customers: opens the Customers screen already on the Main contractors filter. */
export const centreMainContractors = byTestId('centre-main-contractors');

/** The pills above the Customers list. */
export const CustomersFilterLocators = {
  group: byTestId('customers-filter'),
  all: byTestId('customers-filter-all'),
  mainContractors: byTestId('customers-filter-main-contractors'),
  /** Shown only while Main contractors is on. */
  hint: byTestId('customers-filter-hint'),
} as const;

/** The small "Masthead" mark on the row of a customer that has one. */
export const mastheadTagOnTheRowOf = (name: string): Target => inCustomerItem(name, 'customers-item-masthead-tag');

/** The same mark in a customer's page heading. */
export const mastheadTagOnThePage = byTestId('customer-details-masthead-tag');

/** The mark inside the option of this customer in the Billed To type-ahead. */
export const mastheadTagInBilledToOf =
  (name: string): Target =>
  (page) =>
    billedOptionNamed(name)(page).getByTestId('picker-masthead-tag');

/** The Delivery To type-ahead: its options and any mark in them (there is to be none). */
export const DeliveryToPickerLocators = {
  name: byTestId('delivery-name'),
  options: byTestId('delivery-name-options'),
  option: byTestId('delivery-name-option'),
  anyMastheadTag: ((page) => page.getByTestId('delivery-name-options').getByTestId('picker-masthead-tag')) as Target,
} as const;

/** The Masthead part of a customer's page (`customer-details`). */
export const CustomerMastheadLocators = {
  part: byTestId('customer-masthead'),
  /** One sentence of what the last press did. */
  message: byTestId('customer-masthead-message'),
  none: byTestId('customer-masthead-none'),
  current: byTestId('customer-masthead-current'),
  label: byTestId('customer-masthead-label'),
  heading: byTestId('customer-masthead-heading'),
  logo: byTestId('customer-masthead-logo'),
  missing: byTestId('customer-masthead-missing'),
  attach: byTestId('customer-masthead-attach'),
  create: byTestId('customer-masthead-create'),
  change: byTestId('customer-masthead-change'),
  edit: byTestId('customer-masthead-edit'),
  detach: byTestId('customer-masthead-detach'),
  /** Every button of the part, for a viewer who is to have none. */
  anyButton: ((page) =>
    page
      .getByTestId('customer-masthead-attach')
      .or(page.getByTestId('customer-masthead-create'))
      .or(page.getByTestId('customer-masthead-change'))
      .or(page.getByTestId('customer-masthead-edit'))
      .or(page.getByTestId('customer-masthead-detach'))) as Target,
  /** Attach (no masthead yet) or Choose a different masthead (one is attached): both open the choice. */
  openTheChoice: ((page) => page.getByTestId('customer-masthead-attach').or(page.getByTestId('customer-masthead-change'))) as Target,
} as const;

/** The choice of a masthead to attach. */
export const MastheadChooseLocators = {
  group: byTestId('masthead-choose'),
  list: byTestId('masthead-choose-list'),
  empty: byTestId('masthead-choose-empty'),
  close: byTestId('masthead-choose-close'),
} as const;

/** The option of the masthead with this name. */
export const mastheadOptionNamed =
  (label: string): Target =>
  (page) =>
    page.getByTestId('masthead-choose-option').filter({ hasText: label });

/** The form that makes or edits a masthead. */
export const MastheadFormLocators = {
  form: byTestId('masthead-form'),
  label: byTestId('masthead-form-label'),
  heading: byTestId('masthead-form-heading'),
  address: byTestId('masthead-form-address'),
  phone: byTestId('masthead-form-phone'),
  mobile: byTestId('masthead-form-mobile'),
  email: byTestId('masthead-form-email'),
  registrationNo: byTestId('masthead-form-registrationNo'),
  save: byTestId('masthead-form-save'),
  close: byTestId('masthead-form-close'),
  problem: byTestId('masthead-form-problem'),
  needsInternet: byTestId('masthead-form-needs-internet'),
} as const;
