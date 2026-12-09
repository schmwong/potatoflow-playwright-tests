/**
 * @fileoverview TryARoute: try a route the way a caller might get it wrong, to see how it is refused: with a
 * well-formed request, from another person's device, with a body that is not JSON, or with the wrong method.
 * @module tasks/server/access/TryARoute
 * @category Tasks
 */
import type { Actor } from '../../../core/Actor';
import type { Task } from '../../../core/Task';
import { CallTheServer } from '../CallTheServer';

export class TryARoute implements Task {
  private constructor(
    private readonly call: CallTheServer,
    private readonly what: string,
  ) {}

  /** Read a route. */
  static toRead(route: string): TryARoute {
    return new TryARoute(CallTheServer.get(route), `Read ${route}`);
  }

  /** Write to a route, with a well-formed body. */
  static toWrite(route: string, body: Record<string, unknown> = {}): TryARoute {
    return new TryARoute(CallTheServer.post(route, body), `Write to ${route}`);
  }

  /** Write to a route with a body that is not JSON. */
  static toWriteUnreadably(route: string): TryARoute {
    return new TryARoute(CallTheServer.postUnreadable(route), `Write unreadably to ${route}`);
  }

  /** Name this device in the request instead of the sender's own. */
  fromDevice(deviceId: string): TryARoute {
    return new TryARoute(this.call.onDevice(deviceId), `${this.what}, from another device`);
  }

  getStepName(): string {
    return this.what;
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(this.call);
  }
}
