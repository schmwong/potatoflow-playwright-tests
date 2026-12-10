/**
 * @fileoverview CallAPI: the ability to call the app's HTTP routes as one seeded person (contract section 3:
 * identity is the `E2E_AUTH_<PERSON>` header, added on each call, never stored on the context).
 * @module abilities/CallAPI
 * @category Abilities
 *
 * An answer is a status and a parsed body. The body is for questions and checks to read; it is never printed,
 * because this repository is public.
 */
import type { APIRequestContext } from '@playwright/test';
import { apiGet, apiPost, apiPostRaw, readJson } from '../../tests/support/api';
import type { Person } from '../../tests/support/people';

/** One request to the server. Everything but `method` and `route` is optional. */
export interface ServerCall {
  method: 'GET' | 'POST';
  route: string;
  /** Send as this person instead of the actor's own; `null` sends no Authorization header at all. */
  as?: Person | null;
  /** Query parameters of a read, beside the four identifying fields. */
  params?: Record<string, string | number>;
  /** The route's own fields of a write, beside the four identifying fields. */
  body?: Record<string, unknown>;
  /** A write whose body is this text, not JSON the server can read. */
  rawBody?: string;
  /** The device named in the request. Defaults to the sender's own device. */
  deviceId?: string;
  requestId?: string;
  /** Send this exact Authorization value instead of the person's. */
  rawAuthorization?: string;
  /** A plain read with no identifying fields at all (the readiness probe). */
  bare?: boolean;
}

export interface ServerAnswer {
  status: number;
  /** The parsed JSON body, or an empty object when it was not JSON. Never printed. */
  body: Record<string, any>;
}

export class CallAPI {
  private constructor(
    private readonly person: Person | null,
    private readonly request: APIRequestContext,
  ) {}

  /** The ability to call the routes as `person`, or as nobody when `null`. */
  static as(person: Person | null, request: APIRequestContext): CallAPI {
    return new CallAPI(person, request);
  }

  async send(call: ServerCall): Promise<ServerAnswer> {
    const sender = call.as === undefined ? this.person : call.as;
    const options = {
      ...(sender ? { as: sender } : {}),
      ...(call.rawAuthorization !== undefined ? { rawAuthorization: call.rawAuthorization } : {}),
      ...(call.deviceId !== undefined ? { deviceId: call.deviceId } : {}),
      ...(call.requestId !== undefined ? { requestId: call.requestId } : {}),
    };
    const response =
      call.method === 'GET'
        ? call.bare
          ? await this.request.get(call.route)
          : await apiGet(this.request, call.route, { ...options, ...(call.params ? { params: call.params } : {}) })
        : call.rawBody !== undefined
          ? await apiPostRaw(this.request, call.route, call.rawBody, options)
          : await apiPost(this.request, call.route, call.body ?? {}, options);
    return { status: response.status(), body: await readJson(response) };
  }
}
