/**
 * @fileoverview The one place the Screenplay layer touches the test runner's step reporting.
 * @module core/step
 *
 * Step titles are what shows in the report, and this repository is public: a title says what an actor
 * does in words, never a value read from a response or from the page.
 */
import { test } from '@playwright/test';

export function step<T>(title: string, body: () => Promise<T>): Promise<T> {
  return test.step(title, body);
}
