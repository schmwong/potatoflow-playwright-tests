/**
 * @fileoverview Unit: given / when / then run their tasks and questions in the order a spec reads them, and a
 * failing question fails the test. No server and no browser.
 * @category Unit Tests
 */
import { expect, test } from '@playwright/test';
import { given, then, when } from '../../../screenplay/bdd/BddHelpers';
import { Actor } from '../../../screenplay/core/Actor';
import type { Question } from '../../../screenplay/core/Question';
import type { Task } from '../../../screenplay/core/Task';

const recording = () => {
  const seen: string[] = [];
  const task = (word: string): Task => ({ performAs: async () => void seen.push(word), getStepName: () => word });
  const question = (word: string, passes = true): Question<void> => ({
    getStepName: () => word,
    answeredBy: async () => {
      seen.push(word);
      if (!passes) throw new Error(`${word} did not hold`);
    },
  });
  return { seen, task, question };
};

test.describe('given / when / then', { tag: ['@unit'] }, () => {
  test('run a Given with several ANDs, then one When, then one Then with ANDs, in reading order', async () => {
    const { seen, task, question } = recording();
    const ada = Actor.named('Ada');

    await given(ada).wasAbleTo(task('open')).and(task('sign in'), task('make an order'));
    await when(ada).performs(task('tick'));
    await then(ada).shouldSee(question('greyed')).and(question('gathered'));

    expect(seen).toEqual(['open', 'sign in', 'make an order', 'tick', 'greyed', 'gathered']);
  });

  test('do nothing until awaited', async () => {
    const { seen, task } = recording();
    given(Actor.named('Ada')).wasAbleTo(task('never awaited'));
    await Promise.resolve();
    expect(seen).toEqual([]);
  });

  test('fail the test when a Then question does not hold', async () => {
    const { question } = recording();
    await expect(then(Actor.named('Ada')).shouldSee(question('a'), question('b', false), question('c'))).rejects.toThrow('b did not hold');
  });

  test('stop at the first Then question that fails', async () => {
    const { seen, question } = recording();
    await expect(then(Actor.named('Ada')).shouldSee(question('a', false), question('b'))).rejects.toThrow();
    expect(seen).toEqual(['a']);
  });
});
