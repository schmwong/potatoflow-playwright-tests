/**
 * The HTTP routes the screens call (contract section 4, "Routes the screens call"). The contract says a
 * test may call them directly only to set a state up or to check a refusal; the real behaviour is driven
 * through the screens, which a contract run cannot reach yet (section 2, "Missing").
 */
export const ROUTES = {
  pull: '/api/sync/pull',
  claim: '/api/issuer/claim',
  issuer: '/api/admin/issuer',
  assign: '/api/admin/issuer/assign',
  revoke: '/api/admin/issuer/revoke',
  decide: '/api/admin/issuer/decide',
  policy: '/api/admin/invoice-policy',
  tiers: '/api/admin/numbers/tiers',
  tiersSet: '/api/admin/numbers/tiers/set',
  reviewOpen: '/api/review/open',
  alreadyPaid: '/api/commands/already-paid',
} as const;
