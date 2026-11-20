# Security Specification: Prisma Quiz 3D Firestore Rules

## 1. Data Invariants
1. **Identity & PII Isolation**: `/users/{userId}` stores player email (PII) and private inventory/stats. Only the verified authenticated owner (`request.auth.uid == userId` and `email_verified == true`) may `get`, `create`, `update`, or `delete` their document. Collection listing (`allow list`) on `/users` is strictly disabled (`false`).
2. **Master Gate on Subcollections**: `/users/{userId}/dailyMissions/{dateKey}` can only be read or written by the verified owner when their parent `/users/{userId}` document exists (`exists(...)` or `existsAfter(...)`). Each `dateKey` must match `^[0-9]{4}-[0-9]{2}-[0-9]{2}$` and match `data.dateKey`.
3. **Public PII-Free Leaderboard**: `/leaderboard/{userId}` never stores `email`, `provider`, or private fields. Listing requires `isSignedIn() && existing().isPublic == true`. Writes are restricted to the verified owner, require `existsAfter(/databases/$(database)/documents/users/$(userId))`, and lock `isPublic == true`.
4. **Immutable Fields & Temporal Integrity**: `uid`, `email`, `username`, `provider`, and `createdAt` cannot be modified after creation. Both `createdAt` (on create) and `updatedAt` (on create/update) must equal `request.time`.
5. **Bounded Types & Strict Keys**: Every creation requires exact key membership (`hasAll` + `hasOnly`), and every update uses action-scoped `affectedKeys().hasOnly(...)` combined with full `isValid[Entity](incoming())` validation.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated Read on Private Profile**: `get(/users/alice)` with `auth = null`.
2. **Cross-User Read (PII Leak)**: `get(/users/alice)` signed in as `bob`.
3. **Blanket User List Scrape**: `list(/users)` signed in as `alice`.
4. **Unverified Email Write**: `create(/users/alice)` where `auth.token.email_verified == false`.
5. **UID Spoofing on Create**: `create(/users/alice)` signed in as `bob` with `uid: "bob"`.
6. **Ghost / Shadow Field Injection**: `create(/users/alice)` including extra field `isAdmin: true` or `role: "admin"`.
7. **Resource / ID Poisoning**: `create(/users/alice_..._200chars)` exceeding 128-char ID limit or invalid characters.
8. **Immutable Field Mutation**: `update(/users/alice)` attempting to change `email`, `uid`, or `createdAt`.
9. **Client-Forged Timestamp**: `update(/users/alice)` setting `updatedAt` to a past timestamp instead of `request.time`.
10. **Negative / Overflow Stats Poisoning**: `update(/users/alice)` setting `stats.totalPoints = -500` or `lifelines.double_points = 999999`.
11. **Unsafe Photo URL Scheme**: `update(/users/alice)` setting `photoUrl = "javascript:alert(1)"`.
12. **Orphaned Subcollection / Forged DateKey**: `create(/users/alice/dailyMissions/invalid_key)` when parent `/users/alice` does not exist or `dateKey` does not match `^[0-9]{4}-[0-9]{2}-[0-9]{2}$`.
