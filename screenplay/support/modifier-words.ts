/**
 * @fileoverview The words of the discounts and surcharges (contract 5.2k, 2026-12-14 (a)), written once.
 * @module support/modifier-words
 *
 * The minus on a discount is the real minus sign U+2212, never a hyphen.
 */
export const MINUS = '−';

export const MODIFIER_WORDS = {
  none: 'No discounts or surcharges.',
  full: 'An order can have at most 10 discounts and surcharges.',
  kept: 'Everything you typed is kept.',
  amountMode: 'Amount ($)',
  percentMode: 'Percent (%)',
  discount: 'Discount',
  surcharge: 'Surcharge',
  discountsMoreThanItems: 'The discounts are more than the items. Please lower them.',
  percentProblem: 'Please check the percent of the discount. Type a number like 7.5, up to one hundred.',
  amountProblem: 'Please check the amount of the discount. Type it like 5 or 5.50.',
  surchargeAmountProblem: 'Please check the amount of the surcharge. Type it like 5 or 5.50.',
  discountNeedsAName: 'Give the discount a name.',
  surchargeNeedsAName: 'Give the surcharge a name.',
} as const;

/** What a discount of this much comes to on screen: `discountOf('1.80')` is "−$1.80". */
export const discountOf = (dollars: string): string => `${MINUS}$${dollars}`;

/** What a surcharge of this much comes to on screen: `surchargeOf('2.50')` is "$2.50". */
export const surchargeOf = (dollars: string): string => `$${dollars}`;
