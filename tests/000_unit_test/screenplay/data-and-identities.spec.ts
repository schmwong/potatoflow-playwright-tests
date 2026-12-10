/**
 * @fileoverview Unit: the customer builder gives each test its own customer, each world has the seeded people the
 * fixtures enrol, and a refusal from the enrolment helper says what was refused without printing the pairing.
 * No server and no browser.
 * @category Unit Tests
 */
import { expect, test } from '@playwright/test';
import { ControlApiRefusal } from '../../../screenplay/abilities/UseControlApi';
import { managerOf, SEEDED_PEOPLE } from '../../../screenplay/fixtures/enrolment.fixture';
import { CustomerBuilder } from '../../../screenplay/support/data/customers';
import { PEOPLE } from '../../support/people';

test.describe('Test data and identities', { tag: ['@unit'] }, () => {
  test('every customer built has its own name and phone', () => {
    const customers = Array.from({ length: 25 }, () => CustomerBuilder.named('Alpha'));
    expect(new Set(customers.map((c) => c.name)).size).toBe(25);
    expect(new Set(customers.map((c) => c.phone)).size).toBeGreaterThan(20);
  });

  test('a customer carries its alias and is marked as a test customer', () => {
    const { name, phone, address } = CustomerBuilder.named('Beta');
    expect(name).toMatch(/^E2E Beta [0-9A-Z]+$/);
    expect(phone).toMatch(/^9\d{7}$/);
    expect(address).toMatch(/\S/);
  });

  test('the small world enrols Anna as its manager and the seven-year world Mei; Vic is the viewer in both', () => {
    expect(managerOf('e2e')).toBe('MANAGER_ANNA');
    expect(managerOf('uat')).toBe('MANAGER_MEI');
    expect(SEEDED_PEOPLE.vic).toBe('VIEWER_VIC');
  });

  test('the names a browser is enrolled by are the suffixes of the HTTP header variables', () => {
    expect(SEEDED_PEOPLE.anna).toBe(PEOPLE.anna.suffix);
    expect(SEEDED_PEOPLE.ben).toBe(PEOPLE.ben.suffix);
    expect(SEEDED_PEOPLE.vic).toBe(PEOPLE.vic.suffix);
    expect(SEEDED_PEOPLE.admin).toBe(PEOPLE.admin.suffix);
  });

  test('there is no operator: every seeded person is a manager, a viewer or the account admin', () => {
    expect(new Set(Object.values(PEOPLE).map((p) => p.role))).toEqual(new Set(['manager', 'viewer', 'account_admin']));
  });

  test("a refusal from the enrolment helper names the call, the status and the helper's code", () => {
    const refusal = new ControlApiRefusal('POST /enrol for ADMIN', 409, 'ADMIN_EXISTS');
    expect(refusal.message).toBe('The enrolment helper refused POST /enrol for ADMIN: 409 ADMIN_EXISTS.');
    expect(refusal.code).toBe('ADMIN_EXISTS');
  });
});
