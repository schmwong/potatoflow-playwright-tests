/**
 * @fileoverview Test data builder: a masthead (a main contractor profile, contract 5.2i) nobody else in the run has, so tests never
 * meet each other's mastheads in the choice.
 * @module support/data/mastheads
 */
export interface Masthead {
  /** "Name of this masthead": only for the manager, to tell mastheads apart. */
  label: string;
  /** "Heading": the business name printed at the top. */
  heading: string;
  address: string;
}

export class MastheadBuilder {
  private static counter = 0;

  /** A masthead named `E2E <alias> <unique>` with a heading of its own. The alias may decide where it falls in the A to Z choice. */
  static named(alias: string): Masthead {
    MastheadBuilder.counter += 1;
    const unique = `${Date.now().toString(36)}${MastheadBuilder.counter.toString(36)}`.toUpperCase();
    return { label: `E2E ${alias} ${unique}`, heading: `${alias} Heading ${unique} Pte Ltd`, address: `${MastheadBuilder.counter} Masthead Road` };
  }
}
