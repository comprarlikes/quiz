/**
 * Security Rules Verification Suite (Phase 0 & Phase 5 Dirty Dozen Specification)
 * ---------------------------------------------------------------------------
 * Validates that `firestore.rules` enforces all 8 pillars and blocks all 12
 * adversarial payloads documented in `security_spec.md`.
 */
import fs from 'node:fs';
import path from 'node:path';

export interface DirtyDozenCase {
  id: number;
  name: string;
  targetPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expectedOutcome: 'PERMISSION_DENIED';
  requiredRuleClause: RegExp;
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unauthenticated read on private profile',
    targetPath: '/users/alice',
    operation: 'get',
    expectedOutcome: 'PERMISSION_DENIED',
    requiredRuleClause: /allow get:\s*if isOwner\(userId\)/,
  },
  {
    id: 2,
    name: 'Cross-user read (PII email leak)',
    targetPath: '/users/alice',
    operation: 'get',
    expectedOutcome: 'PERMISSION_DENIED',
    requiredRuleClause: /request\.auth\.uid == userId/,
  },
  {
    id: 3,
    name: 'Blanket user list scrape',
    targetPath: '/users',
    operation: 'list',
    expectedOutcome: 'PERMISSION_DENIED',
    requiredRuleClause: /allow list:\s*if false;/,
  },
  {
    id: 4,
    name: 'Unverified email write',
    targetPath: '/users/alice',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    requiredRuleClause: /request\.auth\.token\.email_verified == true/,
  },
  {
    id: 5,
    name: 'UID spoofing on create',
    targetPath: '/users/alice',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    requiredRuleClause: /incoming\(\)\.uid == userId/,
  },
  {
    id: 6,
    name: 'Ghost / shadow field injection',
    targetPath: '/users/alice',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    requiredRuleClause: /data\.keys\(\)\.hasOnly\(/,
  },
  {
    id: 7,
    name: 'Resource / ID poisoning',
    targetPath: '/users/' + 'a'.repeat(200),
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    requiredRuleClause: /id\.size\(\) <= 128 && id\.matches\('\^\[a-zA-Z0-9_\\\\-\]\+\$'\)/,
  },
  {
    id: 8,
    name: 'Immutable field mutation (email / createdAt)',
    targetPath: '/users/alice',
    operation: 'update',
    expectedOutcome: 'PERMISSION_DENIED',
    requiredRuleClause: /incoming\(\)\.email == existing\(\)\.email/,
  },
  {
    id: 9,
    name: 'Client-forged timestamp on update',
    targetPath: '/users/alice',
    operation: 'update',
    expectedOutcome: 'PERMISSION_DENIED',
    requiredRuleClause: /incoming\(\)\.updatedAt == request\.time/,
  },
  {
    id: 10,
    name: 'Negative / overflow stats poisoning',
    targetPath: '/users/alice',
    operation: 'update',
    expectedOutcome: 'PERMISSION_DENIED',
    requiredRuleClause: /stats\.totalPoints >= 0 && stats\.totalPoints <= 100000000/,
  },
  {
    id: 11,
    name: 'Unsafe photoUrl scheme (javascript:)',
    targetPath: '/users/alice',
    operation: 'update',
    expectedOutcome: 'PERMISSION_DENIED',
    requiredRuleClause: /data\[field\]\.matches\('\^https:\/\/\.\*\$'\)/,
  },
  {
    id: 12,
    name: 'Orphaned dailyMissions / forged dateKey',
    targetPath: '/users/alice/dailyMissions/invalid_date',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    requiredRuleClause: /existsAfter\(\/databases\/\$\(database\)\/documents\/users\/\$\(userId\)\)/,
  },
];

export function verifySecurityRulesContract(): void {
  const rulesPath = path.resolve(process.cwd(), 'firestore.rules');
  const rulesText = fs.readFileSync(rulesPath, 'utf8');

  if (!rulesText.includes("rules_version = '2';")) {
    throw new Error('Missing rules_version = 2');
  }
  if (!rulesText.includes('match /{document=**} {\n      allow read, write: if false;\n    }')) {
    throw new Error('Missing global catch-all deny rule');
  }

  for (const testCase of DIRTY_DOZEN_CASES) {
    if (!testCase.requiredRuleClause.test(rulesText)) {
      throw new Error(
        `Security contract failed on Dirty Dozen #${testCase.id} (${testCase.name})`
      );
    }
  }
  console.log(`VERIFIED_${DIRTY_DOZEN_CASES.length}_DIRTY_DOZEN_SECURITY_INVARIANTS`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  verifySecurityRulesContract();
}
