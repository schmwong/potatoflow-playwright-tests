/**
 * @fileoverview UseControlApi: the ability to play the person who approves a new browser, through the run's enrolment
 * helper at `E2E_CONTROL_URL` (contract section 3, "Signing a browser in").
 * @module abilities/UseControlApi
 * @category Abilities
 *
 * The helper is part of the run, on its own loopback port, not the app's origin: it is called here and never opened in
 * a page. It plays the approving person only; the browser still signs in the real way (its own key, signed requests).
 *
 * Errors carry the call, the status and the helper's `code` only. The pairing id and the answer bodies are never printed.
 */
import type { APIRequestContext, APIResponse } from '@playwright/test';

/** What `POST /enrol` answers: a pairing window is open for that person. */
export interface Pairing {
  pairingId: string;
  expiresAt: string;
  userId: string;
  role: string;
}

/** The helper refused a call. `code` is the helper's own (`UNKNOWN_PERSON`, `ADMIN_EXISTS`, `REFUSED`, `NOT_FOUND`, ...). */
export class ControlApiRefusal extends Error {
  constructor(
    readonly call: string,
    readonly status: number,
    readonly code: string | undefined,
  ) {
    super(`The enrolment helper refused ${call}: ${status}${code ? ` ${code}` : ''}.`);
    this.name = 'ControlApiRefusal';
  }
}

/** A second `/enrol` waits in the helper's queue until the window before it is approved, abandoned or runs out (2 minutes). */
const ENROL_TIMEOUT_MS = 150_000;
/** `/approve` before the browser has asked answers `409 NOT_FOUND`: ask again for this long. */
const APPROVE_PATIENCE_MS = 10_000;

export class UseControlApi {
  private constructor(private readonly request: APIRequestContext) {}

  /** The ability to call the helper with a request context whose base URL is `E2E_CONTROL_URL`. */
  static at(request: APIRequestContext): UseControlApi {
    return new UseControlApi(request);
  }

  /** `POST /enrol`: open a pairing window for a person named in the seed summary (`MANAGER_ANNA`, `VIEWER_VIC`, ...). */
  async enrol(person: string): Promise<Pairing> {
    const response = await this.request.post('/enrol', { data: { person }, timeout: ENROL_TIMEOUT_MS });
    if (response.status() !== 200) throw await refusal(`POST /enrol for ${person}`, response);
    return (await response.json()) as Pairing;
  }

  /** `POST /approve`: approve the open window with the number the page shows in `setup-code`. */
  async approve(pairing: Pairing, code: string): Promise<void> {
    const until = Date.now() + APPROVE_PATIENCE_MS;
    for (;;) {
      const response = await this.request.post('/approve', { data: { pairingId: pairing.pairingId, code } });
      if (response.status() === 200) return;
      const failure = await refusal('POST /approve', response);
      if (failure.code !== 'NOT_FOUND' || Date.now() > until) throw failure;
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }

  /** `POST /abandon`: give the turn back without approving. For clean-up after a failed enrolment; never throws. */
  async abandon(pairing: Pairing): Promise<void> {
    await this.request.post('/abandon', { data: { pairingId: pairing.pairingId } }).catch(() => undefined);
  }
}

async function refusal(call: string, response: APIResponse): Promise<ControlApiRefusal> {
  const body = (await response.json().catch(() => ({}))) as { code?: unknown };
  return new ControlApiRefusal(call, response.status(), typeof body.code === 'string' ? body.code : undefined);
}
