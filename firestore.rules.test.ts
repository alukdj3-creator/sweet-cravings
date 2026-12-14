/**
 * Dirty Dozen Security Rule Verification Cases (Phase 0 Reference)
 * Maps each adversarial payload from security_spec.md to expected PERMISSION_DENIED behavior.
 */
export interface RuleTestCase {
  id: string;
  description: string;
  auth: { uid?: string; email?: string; email_verified?: boolean } | null;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  payload?: Record<string, unknown>;
  expected: 'DENY' | 'ALLOW';
}

export const DIRTY_DOZEN_TESTS: RuleTestCase[] = [
  {
    id: 'DD-01',
    description: 'Unauthenticated cake create must be denied',
    auth: null,
    operation: 'create',
    path: '/cakes/hacked-cake',
    payload: { name: 'Free Cake', basePrice: 1 },
    expected: 'DENY',
  },
  {
    id: 'DD-02',
    description: 'Verified non-owner user updating siteConfig/main must be denied',
    auth: { uid: 'user-2', email: 'intruder@gmail.com', email_verified: true },
    operation: 'update',
    path: '/siteConfig/main',
    payload: { brandName: 'Hijacked Bakery' },
    expected: 'DENY',
  },
  {
    id: 'DD-03',
    description: 'Unverified email spoofing owner address must be denied',
    auth: { uid: 'spoof-1', email: 'alukdj3@gmail.com', email_verified: false },
    operation: 'create',
    path: '/cakes/spoof-cake',
    payload: { name: 'Spoof Cake', basePrice: 500 },
    expected: 'DENY',
  },
  {
    id: 'DD-04',
    description: 'Ghost field injection on cake creation must be denied',
    auth: { uid: 'owner-uid', email: 'alukdj3@gmail.com', email_verified: true },
    operation: 'create',
    path: '/cakes/ghost-cake',
    payload: { name: 'Valid Name', basePrice: 599, ghostField: true },
    expected: 'DENY',
  },
  {
    id: 'DD-05',
    description: 'Spoofed updatedBy UID must be denied even for owner',
    auth: { uid: 'owner-uid', email: 'alukdj3@gmail.com', email_verified: true },
    operation: 'update',
    path: '/cakes/chocolate-truffle',
    payload: { updatedBy: 'someone-else' },
    expected: 'DENY',
  },
  {
    id: 'DD-06',
    description: 'Client-forged updatedAt timestamp must be denied',
    auth: { uid: 'owner-uid', email: 'alukdj3@gmail.com', email_verified: true },
    operation: 'update',
    path: '/siteConfig/main',
    payload: { updatedAt: '2020-01-01T00:00:00Z' },
    expected: 'DENY',
  },
  {
    id: 'DD-07',
    description: 'Invalid hex color injection in theme must be denied',
    auth: { uid: 'owner-uid', email: 'alukdj3@gmail.com', email_verified: true },
    operation: 'update',
    path: '/siteConfig/main',
    payload: { theme: { cream: 'not-a-hex' } },
    expected: 'DENY',
  },
  {
    id: 'DD-08',
    description: 'Non-positive cake basePrice must be denied',
    auth: { uid: 'owner-uid', email: 'alukdj3@gmail.com', email_verified: true },
    operation: 'update',
    path: '/cakes/chocolate-truffle',
    payload: { basePrice: -10 },
    expected: 'DENY',
  },
  {
    id: 'DD-09',
    description: 'Oversized image payload (>160KB) must be denied',
    auth: { uid: 'owner-uid', email: 'alukdj3@gmail.com', email_verified: true },
    operation: 'update',
    path: '/siteConfig/main',
    payload: { heroImage: 'x'.repeat(250000) },
    expected: 'DENY',
  },
  {
    id: 'DD-10',
    description: 'Invalid document ID characters must be denied',
    auth: { uid: 'owner-uid', email: 'alukdj3@gmail.com', email_verified: true },
    operation: 'create',
    path: '/cakes/bad id!$%',
    payload: { name: 'Test' },
    expected: 'DENY',
  },
  {
    id: 'DD-11',
    description: 'Public visitor listing inactive cakes must be denied',
    auth: null,
    operation: 'list',
    path: '/cakes',
    expected: 'DENY',
  },
  {
    id: 'DD-12',
    description: 'Non-owner writing to /admins collection must be denied',
    auth: { uid: 'attacker', email: 'attacker@gmail.com', email_verified: true },
    operation: 'create',
    path: '/admins/attacker',
    payload: { email: 'attacker@gmail.com', role: 'owner' },
    expected: 'DENY',
  },
];
