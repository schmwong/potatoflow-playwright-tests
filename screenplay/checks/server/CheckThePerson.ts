/**
 * @fileoverview CheckThePerson: atomic checks of a person as the people routes return them.
 * @module checks/server/CheckThePerson
 * @category Checks
 */
import { expect } from '@playwright/test';
import type { Check } from '../../core/Check';

type Json = Record<string, any>;

export class CheckThePerson implements Check {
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

  /** The id field of a person is `userId`, never `id` (section 4). */
  static hasTheUsualShape(person: Json | undefined): CheckThePerson {
    return new CheckThePerson('The person has the usual shape', () => {
      expect(person, 'a person comes back').toBeDefined();
      expect(typeof person?.userId, 'person.userId is text').toBe('string');
      expect(person?.userId, 'person.userId is not empty').toBeTruthy();
      expect(person && 'id' in person, 'person has no id field').toBe(false);
    });
  }

  /** Nothing in the answer is named like a secret (token, secret, hash, key), at any depth. */
  static leaksNoSecretFieldNames(body: Json): CheckThePerson {
    return new CheckThePerson('No field is named like a secret', () => {
      const names: string[] = [];
      const walk = (value: unknown): void => {
        if (Array.isArray(value)) value.forEach(walk);
        else if (value && typeof value === 'object') {
          for (const [k, v] of Object.entries(value)) {
            names.push(k);
            walk(v);
          }
        }
      };
      walk(body);
      expect(names.filter((n) => /token|secret|hash|key/i.test(n)).length, 'secret-looking field names').toBe(0);
    });
  }
}
