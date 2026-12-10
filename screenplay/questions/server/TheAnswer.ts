/**
 * @fileoverview TheAnswer: self-validating Questions about an answer the server gave and the actor remembered
 * (the latest one, or one remembered under a key). Statuses, codes, booleans and field values are compared; a
 * response body is never printed.
 * @module questions/server/TheAnswer
 * @category Questions
 */
import { expect } from '@playwright/test';
import type { ServerAnswer } from '../../abilities/CallAPI';
import { CheckTheAnswer } from '../../checks/server/CheckTheAnswer';
import type { RefusalCode } from '../../checks/server/CheckTheAnswer';
import type { Actor } from '../../core/Actor';
import type { Question } from '../../core/Question';
import { MEMORY } from '../../support/memory';
import type { ErrorCode } from '../../../tests/support/api';

type Json = Record<string, any>;

/** The value at a dotted path (`person.userId`) inside a body. */
function valueAt(body: Json, path: string): unknown {
  return path.split('.').reduce<unknown>((value, part) => (value as Json | undefined)?.[part], body);
}

function question(name: string, verify: (actor: Actor) => Promise<void>): Question<void> {
  return { getStepName: () => name, answeredBy: verify };
}

export class TheAnswer {
  private constructor(private readonly key: string) {}

  /** The answer the actor got last. */
  static latest(): TheAnswer {
    return new TheAnswer(MEMORY.theAnswer);
  }

  /** An answer remembered under a key, e.g. `MEMORY.theFirstAnswer`. */
  static remembered(key: string): TheAnswer {
    return new TheAnswer(key);
  }

  private answerOf(actor: Actor): ServerAnswer {
    return actor.mustRecall<ServerAnswer>(this.key);
  }

  hasStatus(status: number): Question<void> {
    return question(`The answer has status ${status}`, async (actor) => CheckTheAnswer.hasStatus(this.answerOf(actor), status).performedBy());
  }

  /** Status 200 and `ok: true`. */
  isOk(): Question<void> {
    return question('The server said yes', async (actor) => CheckTheAnswer.isOk(this.answerOf(actor)).performedBy());
  }

  /** A refusal with a documented code in the error vocabulary. */
  isError(code: ErrorCode): Question<void> {
    return question(`The server refused with ${code}`, async (actor) => CheckTheAnswer.isError(this.answerOf(actor), code).performedBy());
  }

  /** A business refusal: `{ ok: false, code }`. */
  isRefusal(code: RefusalCode): Question<void> {
    return question(`The server refused with ${code}`, async (actor) => CheckTheAnswer.isRefusal(this.answerOf(actor), code).performedBy());
  }

  /** Refused as BAD_REQUEST or INVALID, and nothing was done. */
  isRefused(): Question<void> {
    return question('The server refused the request', async (actor) => CheckTheAnswer.isRefused(this.answerOf(actor)).performedBy());
  }

  /** Turned away as UNAUTHENTICATED or DEVICE_UNKNOWN. */
  isTurnedAway(): Question<void> {
    return question('The server turned the caller away', async (actor) => CheckTheAnswer.isTurnedAway(this.answerOf(actor)).performedBy());
  }

  /** Not done, with one of these statuses and one of these codes. */
  isNotDoneBecause(statuses: number[], codes: string[]): Question<void> {
    return question('The server did not do it', async (actor) => CheckTheAnswer.isNotDoneBecause(this.answerOf(actor), statuses, codes).performedBy());
  }

  /** One field of the body, by dotted path. */
  field(path: string): TheField {
    return new TheField(this, path);
  }

  /** @internal For TheField. */
  valueOf(actor: Actor, path: string): unknown {
    return valueAt(this.answerOf(actor).body, path);
  }
}

/** One field of an answer. Each method is a Question that fails when the field is not as said. */
export class TheField {
  constructor(
    private readonly answer: TheAnswer,
    private readonly path: string,
  ) {}

  private ask(name: string, verify: (value: unknown, actor: Actor) => void): Question<void> {
    return question(`${this.path} ${name}`, async (actor) => verify(this.answer.valueOf(actor, this.path), actor));
  }

  isEqualTo(expected: unknown): Question<void> {
    return this.ask('is as expected', (value) => expect(value, this.path).toEqual(expected));
  }

  /** The same as a value the actor remembered. */
  isEqualToWhatWasRemembered(key: string): Question<void> {
    return this.ask('is what was remembered', (value, actor) => expect(value, this.path).toEqual(actor.mustRecall(key)));
  }

  /** The same as the same field of another remembered answer. */
  isTheSameAsInTheAnswer(key: string): Question<void> {
    return this.ask('is the same as before', (value, actor) => expect(value, this.path).toEqual(TheAnswer.remembered(key).valueOf(actor, this.path)));
  }

  isPresent(): Question<void> {
    return this.ask('is there', (value) => expect(value, this.path).toBeDefined());
  }

  isAList(): Question<void> {
    return this.ask('is a list', (value) => expect(Array.isArray(value), `${this.path} is a list`).toBe(true));
  }

  isAnEmptyList(): Question<void> {
    return this.ask('is an empty list', (value) => {
      expect(Array.isArray(value), `${this.path} is a list`).toBe(true);
      expect((value as unknown[]).length, `items in ${this.path}`).toBe(0);
    });
  }

  isAListOfAtMost(n: number): Question<void> {
    return this.ask(`is a list of at most ${n}`, (value) => {
      expect(Array.isArray(value), `${this.path} is a list`).toBe(true);
      expect((value as unknown[]).length).toBeLessThanOrEqual(n);
    });
  }

  isAWholeNumber(): Question<void> {
    return this.ask('is a whole number', (value) => expect(Number.isInteger(value), `${this.path} is a whole number`).toBe(true));
  }

  isAFlag(): Question<void> {
    return this.ask('is true or false', (value) => expect(typeof value, `${this.path} is a flag`).toBe('boolean'));
  }

  isNullOrAnObject(): Question<void> {
    return this.ask('is null or an object', (value) => expect(value === null || typeof value === 'object', `${this.path} is null or an object`).toBe(true));
  }
}
