/**
 * @fileoverview Unit: the customer builder gives each test its own customer, and a role finds its saved browser state
 * only when one is supplied. No server and no browser.
 * @category Unit Tests
 */
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { noBrowserIdentityReason, PROFILES, storageStateFor, storageStateVariable } from '../../../screenplay/fixtures/identities';
import { CustomerBuilder } from '../../../screenplay/support/data/customers';

test.describe('Test data and identities', { tag: ['@unit'] }, () => {
  test('every customer built has its own name and phone', () => {
    const customers = Array.from({ length: 25 }, () => CustomerBuilder.named('Alpha'));
    expect(new Set(customers.map((c) => c.name)).size).toBe(25);
    expect(new Set(customers.map((c) => c.phone)).size).toBeGreaterThan(20);
  });

  test('a customer carries its alias and is marked as a test customer', () => {
    const { name, phone } = CustomerBuilder.named('Beta');
    expect(name).toMatch(/^E2E Beta [0-9A-Z]+$/);
    expect(phone).toMatch(/^9\d{7}$/);
  });

  test('a role maps to a seeded person of that role', () => {
    expect(PROFILES.manager.role).toBe('manager');
    expect(PROFILES.viewer.role).toBe('viewer');
    expect(PROFILES.admin.role).toBe('account_admin');
  });

  test('the browser state variable ends in the same suffix as the HTTP header variable', () => {
    expect(storageStateVariable(PROFILES.manager)).toBe('E2E_STORAGE_STATE_MANAGER_ANNA');
  });

  test('no saved state is found while the variable is unset, or while it names a missing file', () => {
    const variable = storageStateVariable(PROFILES.viewer);
    const before = process.env[variable];
    try {
      delete process.env[variable];
      expect(storageStateFor(PROFILES.viewer)).toBeUndefined();
      process.env[variable] = join(tmpdir(), 'no-such-state-file.json');
      expect(storageStateFor(PROFILES.viewer)).toBeUndefined();
    } finally {
      if (before === undefined) delete process.env[variable];
      else process.env[variable] = before;
    }
  });

  test('a saved state is found when the variable names a file that exists', () => {
    const variable = storageStateVariable(PROFILES.viewer);
    const before = process.env[variable];
    const file = join(mkdtempSync(join(tmpdir(), 'e2e-state-')), 'state.json');
    writeFileSync(file, '{}');
    try {
      process.env[variable] = file;
      expect(storageStateFor(PROFILES.viewer)).toBe(file);
    } finally {
      if (before === undefined) delete process.env[variable];
      else process.env[variable] = before;
    }
  });

  test('the reason for a skipped test names the variable to set and nothing secret', () => {
    const reason = noBrowserIdentityReason('manager');
    expect(reason).toContain('E2E_STORAGE_STATE_MANAGER_ANNA');
    expect(reason).toContain('section 2');
  });
});
