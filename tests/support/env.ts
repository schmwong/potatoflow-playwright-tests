/** Variables set by the run harness (contract section 1). Read them; never default or invent them. */

export function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `${name} is not set. Start a run with "npm run e2e:serve -- <test command>" in the application ` +
        'repository (see docs/contract/e2e-contract.md, section 1).',
    );
  }
  return value;
}

export const baseUrl = (): string => requireEnv('E2E_BASE_URL').replace(/\/+$/, '');
export const appRelease = (): string => requireEnv('E2E_APP_RELEASE');
export const schemaVersion = (): string => requireEnv('E2E_SCHEMA_VERSION');

/** The enrolment helper (contract section 3, "Signing a browser in"). Its own loopback port; never opened in a page. */
export const controlUrl = (): string => requireEnv('E2E_CONTROL_URL').replace(/\/+$/, '');

/** Which seeded world this run started on: `e2e` (the small fixed one, the default) or `uat` (the seven-year one). */
export const seedWorld = (): 'e2e' | 'uat' => (process.env.E2E_SEED_WORLD === 'uat' ? 'uat' : 'e2e');
