/**
 * @fileoverview CallApi: the ability to call the HTTP routes as one seeded person.
 * @module abilities/CallApi
 *
 * In a contract run a person is a ready-made Authorization header for one device (contract section 3).
 * That works for HTTP only; a browser cannot use it (contract section 2, "Missing"). Responses are never
 * printed: callers compare statuses, codes and booleans.
 */
import type { APIRequestContext, APIResponse } from '@playwright/test';
import { apiGet, apiPost } from '../../tests/support/api';
import type { Person } from '../../tests/support/people';

export class CallApi {
  private constructor(
    readonly person: Person,
    private readonly request: APIRequestContext,
  ) {}

  static as(person: Person, request: APIRequestContext): CallApi {
    return new CallApi(person, request);
  }

  get(route: string, params?: Record<string, string | number>): Promise<APIResponse> {
    return apiGet(this.request, route, { as: this.person, ...(params ? { params } : {}) });
  }

  post(route: string, body: Record<string, unknown> = {}): Promise<APIResponse> {
    return apiPost(this.request, route, body, { as: this.person });
  }
}
