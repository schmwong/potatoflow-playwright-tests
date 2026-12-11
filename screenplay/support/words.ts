/**
 * @fileoverview Small helpers for matching the words a screen shows.
 * @module support/words
 */

/** A pattern that matches the whole text of an element, ignoring the spaces around it. The words are taken literally. */
export const exactly = (words: string): RegExp => new RegExp(`^\\s*${words.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`);

/** A pattern that matches these words anywhere in a text. The words are taken literally. */
export const anywhere = (words: string): RegExp => new RegExp(words.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
