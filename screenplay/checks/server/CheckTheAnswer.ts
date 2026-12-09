/**
 * @fileoverview CheckTheAnswer: atomic checks of what kind of answer the server gave (success, a refusal with a
 * documented code, a request turned away). Statuses, codes and booleans only: a response body is never shown.
 * @module checks/server/CheckTheAnswer
 * @category Checks
 */
import { expect } from '@playwright/test';
import type { ServerAnswer } from '../../abilities/CallAPI';
import type { Check } from '../../core/Check';
import { ERRORS, errorCodeOf, looksTechnical, type ErrorCode } from '../../../tests/support/api';

/** The HTTP status the contract lists for each business refusal (section 4, "Routes the screens call"). */
const REFUSAL_STATUS = { NOT_ALLOWED: 403, NOT_FOUND: 404, STALE_VIEW: 409, INVALID: 422 } as const;

export type RefusalCode = keyof typeof REFUSAL_STATUS;

export class CheckTheAnswer implements Check {
  private constructor(
    private readonly name: string,
    private readonly verify: () => void,
  ) {}

  getStepName(): string {
    return this.name;
  }

  async performedBy(): Promise<void> {
    this.verify();
  }

  /** The answer has this status. */
  static hasStatus(answer: ServerAnswer, status: number): CheckTheAnswer {
    return new CheckTheAnswer(`The status is ${status}`, () => expect(answer.status, 'status').toBe(status));
  }

  /** Status 200 and `ok: true`. */
  static isOk(answer: ServerAnswer): CheckTheAnswer {
    return new CheckTheAnswer('The server said yes', () => {
      expect(answer.status, 'status').toBe(200);
      expect(answer.body.ok, 'ok').toBe(true);
    });
  }

  /** A refusal with a documented code, its status and its fixed message (section 4, error vocabulary). */
  static isError(answer: ServerAnswer, code: ErrorCode): CheckTheAnswer {
    return new CheckTheAnswer(`The server refused with ${code}`, () => {
      expect(answer.status, `status for ${code}`).toBe(ERRORS[code].status);
      expect(errorCodeOf(answer.body), 'error code').toBe(code);
      const message = answer.body?.error?.message;
      if (message !== undefined) expect(message, 'fixed message').toBe(ERRORS[code].message);
      expect(looksTechnical(JSON.stringify(answer.body)), 'no technical wording in the answer').toBe(false);
    });
  }

  /** A business refusal: `{ ok: false, code }` with the status listed for that code. */
  static isRefusal(answer: ServerAnswer, code: RefusalCode): CheckTheAnswer {
    return new CheckTheAnswer(`The server refused with ${code}`, () => {
      expect(answer.status, `status for ${code}`).toBe(REFUSAL_STATUS[code]);
      expect(answer.body.ok, 'a refusal says ok is false').toBe(false);
      expect(errorCodeOf(answer.body), 'refusal code').toBe(code);
      expect(looksTechnical(JSON.stringify(answer.body)), 'no technical wording in the answer').toBe(false);
    });
  }

  /**
   * A request that was refused and did nothing, where the contract does not say which of its two codes
   * applies: BAD_REQUEST (400, an unreadable value) or INVALID (422, a readable value that is not allowed).
   */
  static isRefused(answer: ServerAnswer): CheckTheAnswer {
    return new CheckTheAnswer('The server refused the request', () => {
      expect([400, 422], 'status of a refused request').toContain(answer.status);
      expect(['BAD_REQUEST', 'INVALID'], 'code of a refused request').toContain(errorCodeOf(answer.body));
      expect(answer.body.ok === true, 'a refused request does not say ok').toBe(false);
      expect(looksTechnical(JSON.stringify(answer.body)), 'no technical wording in the answer').toBe(false);
    });
  }

  /**
   * UNAUTHENTICATED and DEVICE_UNKNOWN are deliberately vague: assert only that the person was turned away by
   * one of them (contract section 4).
   */
  static isTurnedAway(answer: ServerAnswer): CheckTheAnswer {
    return new CheckTheAnswer('The server turned the caller away', () => {
      const code = errorCodeOf(answer.body);
      expect(['UNAUTHENTICATED', 'DEVICE_UNKNOWN'], 'turned-away code').toContain(code);
      expect(answer.status, 'status').toBe(ERRORS[code as 'UNAUTHENTICATED' | 'DEVICE_UNKNOWN'].status);
    });
  }

  /** Not done (`ok: false`), with one of these statuses and one of these codes. */
  static isNotDoneBecause(answer: ServerAnswer, statuses: number[], codes: string[]): CheckTheAnswer {
    return new CheckTheAnswer('The server did not do it', () => {
      expect(answer.body.ok, 'ok').toBe(false);
      expect(statuses, 'status').toContain(answer.status);
      expect(codes, 'code').toContain(errorCodeOf(answer.body));
    });
  }
}
