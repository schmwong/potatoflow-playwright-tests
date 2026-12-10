/**
 * @fileoverview Unit: the Actor remembers, shares memory when told to, holds abilities by class and runs tasks in order.
 * No server and no browser.
 * @category Unit Tests
 */
import { expect, test } from '@playwright/test';
import { Actor } from '../../../screenplay/core/Actor';
import type { Task } from '../../../screenplay/core/Task';

class Spade {
  static the(): Spade {
    return new Spade();
  }
}

class Torch {
  private constructor(readonly power: number) {}
  static of(power: number): Torch {
    return new Torch(power);
  }
}

test.describe('Actor', { tag: ['@unit'] }, () => {
  test('remembers a value and recalls it', () => {
    const actor = Actor.named('Ada');
    actor.remember('the number', 42);
    expect(actor.recalls<number>('the number')).toBe(42);
  });

  test('recalls undefined for something never remembered, and mustRecall names the missing key', () => {
    const actor = Actor.named('Ada');
    expect(actor.recalls('nothing')).toBeUndefined();
    expect(() => actor.mustRecall('the number')).toThrow(/Ada does not remember "the number"/);
  });

  test('forgets everything', () => {
    const actor = Actor.named('Ada');
    actor.remember('a', 1);
    actor.forgetEverything();
    expect(actor.recalls('a')).toBeUndefined();
  });

  test('keeps private memory apart from another actor', () => {
    const ada = Actor.named('Ada');
    const bob = Actor.named('Bob');
    ada.remember('secret', 'x');
    expect(bob.recalls('secret')).toBeUndefined();
  });

  test('shares memory between actors given the same map', () => {
    const shared = new Map<string, unknown>();
    const ada = Actor.namedWithSharedMemory('Ada', shared);
    const bob = Actor.namedWithSharedMemory('Bob', shared);
    ada.remember('invoice', 'INV-1');
    expect(bob.recalls('invoice')).toBe('INV-1');
  });

  test('gives back the ability it was given, found by class', () => {
    const torch = Torch.of(5);
    const actor = Actor.named('Ada').whoCan(Spade.the(), torch);
    expect(actor.abilityTo(Torch)).toBe(torch);
    expect(actor.abilityTo(Spade)).toBeInstanceOf(Spade);
  });

  test('says what it cannot do when it lacks an ability', () => {
    const actor = Actor.named('Ada').whoCan(Spade.the());
    expect(() => actor.abilityTo(Torch)).toThrow(/Ada cannot Torch/);
  });

  test('runs its tasks one after another, in the order given', async () => {
    const seen: string[] = [];
    const say = (word: string): Task => ({ performAs: async () => void seen.push(word), getStepName: () => word });
    await Actor.named('Ada').attemptsTo(say('one'), say('two'), say('three'));
    expect(seen).toEqual(['one', 'two', 'three']);
  });

  test('prints its name', () => {
    expect(String(Actor.named('Ada'))).toBe('Ada');
  });
});
