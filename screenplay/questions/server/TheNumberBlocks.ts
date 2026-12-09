/**
 * @fileoverview TheNumberBlocks: self-validating Questions about each computer's invoice number block, either as
 * the latest answer carried it (`inTheAnswer`) or as the server says now (`onTheServer`, read as the account
 * admin).
 * @module questions/server/TheNumberBlocks
 * @category Questions
 */
import { expect } from '@playwright/test';
import { CallAPI, type ServerAnswer } from '../../abilities/CallAPI';
import type { Actor } from '../../core/Actor';
import type { Question } from '../../core/Question';
import { MEMORY } from '../../support/memory';
import type { NotedBlocks } from '../../tasks/server/issuer/NoteTheNumberBlock';
import { PEOPLE, type Person } from '../../../tests/support/people';
import { ROUTES } from '../../../tests/support/routes';

type Json = Record<string, any>;

export class TheNumberBlocks {
  private constructor(private readonly source: 'answer' | 'server') {}

  /** The blocks in the answer the actor got last. */
  static inTheAnswer(): TheNumberBlocks {
    return new TheNumberBlocks('answer');
  }

  /** The blocks the server reports now. */
  static onTheServer(): TheNumberBlocks {
    return new TheNumberBlocks('server');
  }

  private async rows(actor: Actor): Promise<Json[]> {
    const answer =
      this.source === 'answer'
        ? actor.mustRecall<ServerAnswer>(MEMORY.theAnswer)
        : await actor.abilityTo(CallAPI).send({ method: 'GET', route: ROUTES.tiers, as: PEOPLE.admin });
    expect(answer.status, 'tiers read status').toBe(200);
    expect(Array.isArray(answer.body.devices), 'devices is a list').toBe(true);
    return answer.body.devices as Json[];
  }

  private ask(name: string, verify: (rows: Json[], actor: Actor) => void): Question<void> {
    return {
      getStepName: () => `${name} (${this.source === 'answer' ? 'in the answer' : 'on the server'})`,
      answeredBy: async (actor: Actor) => verify(await this.rows(actor), actor),
    };
  }

  /** Every manager's computer has a block size and a count of numbers left. */
  listEveryManagersComputer(): Question<void> {
    return this.ask('Every manager computer has a block size and a count left', (rows) => {
      for (const manager of [PEOPLE.anna, PEOPLE.ben]) {
        const row = rows.find((r) => r.deviceId === manager.deviceId);
        expect(row, `${manager.deviceId} is listed`).toBeDefined();
        expect(Number.isInteger(row?.blockSize), 'blockSize is a whole number').toBe(true);
        expect(Number.isInteger(row?.unused), 'unused is a whole number').toBe(true);
        expect(row && 'lastGrantedAt' in row, 'lastGrantedAt is there').toBe(true);
        expect(row?.lastGrantedAt === null || typeof row?.lastGrantedAt === 'string', 'lastGrantedAt is null or text').toBe(true);
      }
    });
  }

  /** This person's computer has this block size. */
  showsTheComputerOf(person: Person) {
    return {
      atSize: (blockSize: number): Question<void> =>
        this.ask(`${person.personId} computer has a block of ${blockSize}`, (rows) =>
          expect(rows.find((r) => r.deviceId === person.deviceId)?.blockSize, 'block size').toBe(blockSize),
        ),
      atTheSizeNoted: (): Question<void> =>
        this.ask(`${person.personId} computer has the block noted`, (rows, actor) =>
          expect(rows.find((r) => r.deviceId === person.deviceId)?.blockSize, 'block size').toBe(
            actor.mustRecall<NotedBlocks>(MEMORY.blockSizeAtTheStart)[person.deviceId],
          ),
        ),
    };
  }
}
