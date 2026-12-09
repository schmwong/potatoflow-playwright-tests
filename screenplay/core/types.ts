/**
 * @fileoverview The four small contracts the Screenplay layers are built on.
 * @module core/types
 *
 * - An **Ability** is something an actor can do (browse, call the API).
 * - A **Task** is something an actor does. A task is made of smaller tasks and, at the bottom, interactions.
 * - A **Question** is something an actor reads. It returns a value and asserts nothing.
 * - A **Check** is something an actor verifies. It retries until the page agrees or the time is up.
 *
 * Layers only depend downwards: steps -> business tasks -> technical tasks -> interactions -> abilities and targets.
 */
import type { Locator, Page } from '@playwright/test';
import type { Actor } from './Actor';

/** A capability. Any object can be one; abilities are looked up by their class, never by a name string. */
export type Ability = object;

/** The class of an ability, as written in `actor.abilityTo(BrowseTheWeb)`. A private constructor is fine. */
export interface AbilityType<T extends Ability> {
  readonly prototype: T;
}

export interface Task {
  performAs(actor: Actor): Promise<void>;
  /** A short sentence for the report, in the third person without the actor ("opens the orders list"). */
  describe(): string;
}

export interface Question<T> {
  answeredBy(actor: Actor): Promise<T>;
}

export interface Check {
  performedBy(actor: Actor): Promise<void>;
  describe(): string;
}

/**
 * Where something is on the page. Every locator in the project is a Target built in `screenplay/ui/`:
 * a function of the page, so it is never created before the page exists and never holds a stale handle.
 */
export type Target = (page: Page) => Locator;
