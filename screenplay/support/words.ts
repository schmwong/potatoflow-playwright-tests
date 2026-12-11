/**
 * @fileoverview Small helpers for matching the words a screen shows.
 * @module support/words
 */

/** A pattern that matches the whole text of an element, ignoring the spaces around it. The words are taken literally. */
export const exactly = (words: string): RegExp => new RegExp(`^\\s*${words.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`);
