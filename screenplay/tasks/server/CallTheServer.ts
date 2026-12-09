/**
 * @fileoverview CallTheServer: the one technical task that sends a request over HTTP and remembers the answer.
 * @module tasks/server/CallTheServer
 * @category Tasks
 *
 * Every business task of the server domain is a sentence over this one. The answer (status and parsed body) is
 * remembered under a key, `MEMORY.theAnswer` unless told otherwise, for Questions to read. It is never printed.
 */
import { CallAPI, type ServerCall } from '../../abilities/CallAPI';
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { MEMORY } from '../../support/memory';
import type { Person } from '../../../tests/support/people';

export class CallTheServer implements Task {
  private constructor(
    private readonly call: ServerCall,
    private readonly key: string,
  ) {}

  /** A read of `route`. */
  static get(route: string, params?: Record<string, string | number>): CallTheServer {
    return new CallTheServer({ method: 'GET', route, ...(params ? { params } : {}) }, MEMORY.theAnswer);
  }

  /** A read with no identifying fields at all (the readiness probe). */
  static getPlain(route: string): CallTheServer {
    return new CallTheServer({ method: 'GET', route, bare: true, as: null }, MEMORY.theAnswer);
  }

  /** A write to `route` with these fields. */
  static post(route: string, body: Record<string, unknown> = {}): CallTheServer {
    return new CallTheServer({ method: 'POST', route, body }, MEMORY.theAnswer);
  }

  /** A write whose body is not JSON, to see it refused plainly. */
  static postUnreadable(route: string): CallTheServer {
    return new CallTheServer({ method: 'POST', route, rawBody: '{ this is not json' }, MEMORY.theAnswer);
  }

  /** Send as this person (or as nobody, with `null`) instead of as the actor. */
  as(person: Person | null): CallTheServer {
    return new CallTheServer({ ...this.call, as: person }, this.key);
  }

  /** Name this device in the request instead of the sender's own. */
  onDevice(deviceId: string): CallTheServer {
    return new CallTheServer({ ...this.call, deviceId }, this.key);
  }

  /** Send this exact Authorization value. */
  withAuthorization(value: string): CallTheServer {
    return new CallTheServer({ ...this.call, rawAuthorization: value }, this.key);
  }

  /** Use this request number, to repeat a request. */
  withRequestNumber(requestId: string): CallTheServer {
    return new CallTheServer({ ...this.call, requestId }, this.key);
  }

  /** Remember the answer under this key instead of `MEMORY.theAnswer`. */
  rememberingTheAnswerAs(key: string): CallTheServer {
    return new CallTheServer(this.call, key);
  }

  getStepName(): string {
    return `${this.call.method} ${this.call.route}`;
  }

  async performAs(actor: Actor): Promise<void> {
    actor.remember(this.key, await actor.abilityTo(CallAPI).send(this.call));
  }
}
