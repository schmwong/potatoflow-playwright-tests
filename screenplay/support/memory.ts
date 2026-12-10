/**
 * @fileoverview The keys an actor remembers things under, in one place so a typo cannot hide.
 * @module support/memory
 */
export const MEMORY = {
  lastOrderNumber: 'the number of the last order made',
  cardOrder: 'the order of the cards',
  glidesSoFar: 'how many cards had glided',
  density: 'the density of the order list',
  invoiceNumber: 'the number of an invoice',
  invoiceTotal: 'the sum the total of an invoice shows',
  theAnswer: 'the latest answer from the server',
  theFirstAnswer: 'the first answer from the server',
  everythingPulled: 'the text of every bundle pulled',
  thePersonId: 'the id of the person who was added',
  policyAtTheStart: 'the invoice policy before the test changed it',
  blockSizeAtTheStart: 'the number block size of a computer before the test changed it',
  theSeedSummary: 'the seed summary file, read',
  pairing: 'the pairing window opened for this browser',
  signedInAs: 'the id of the person this browser is signed in as',
  leftDuringTheCatchUp: 'whether the first screen was left while the first catch-up was still running',
} as const;
