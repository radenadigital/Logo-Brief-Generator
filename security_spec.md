# Security Specification & TDD Plan — Bentuk

## 1. Data Invariants
1. **Strict Ownership**: Every document in `/brandKits/{brandKitId}` must have `ownerId == request.auth.uid` on `create`, `get`, `list`, `update`, and `delete`. No authenticated user may read, query, modify, or delete another user's brand kit.
2. **Verified Identity**: All read/write access on `/brandKits/{brandKitId}` requires `request.auth != null && request.auth.token.email_verified == true`.
3. **Immutable Ownership & Creation Time**: On `update`, `ownerId` and `createdAt` cannot change.
4. **Temporal Integrity**: `createdAt == request.time` on `create`; `updatedAt == request.time` on `create` and `update`.
5. **Path Hardening**: `{brandKitId}` must match `^[a-zA-Z0-9_\-]+$` with length `<= 128` for `get`, `create`, `update`, and `delete`.
6. **Strict Schema & Bounds**: Exact allowlist of keys on `create` and `affectedKeys().hasOnly(...)` on `update`; all string lengths, array sizes (`concepts <= 5`, `colorPalette <= 8`), and enum values (`language` in `['id', 'en']`, `source` in `['template', 'ai']`) are strictly enforced.
7. **PII Isolation**: Because `mockupProfile` may hold contact email/phone, reads are strictly restricted to the owning user (`isOwner(resource.data.ownerId)`).
8. **Secure List Queries**: `allow list` explicitly checks `resource.data.ownerId == request.auth.uid` so queries without a matching `where('ownerId', '==', uid)` filter are rejected at the rule layer.

## 2. The "Dirty Dozen" Adversarial Payloads (All Must Fail with PERMISSION_DENIED)
1. **Unauthenticated Create**: Creating `/brandKits/kit-1` with `request.auth == null`.
2. **Unverified Email Write**: Creating `/brandKits/kit-1` when `request.auth.token.email_verified == false`.
3. **Identity Spoofing on Create**: User A creating `/brandKits/kit-1` with `ownerId: "user-b"`.
4. **Cross-Tenant Read**: User A calling `get` on `/brandKits/kit-owned-by-b`.
5. **Unscoped List Query**: User A calling `list` on `/brandKits` without `where('ownerId', '==', userA.uid)`.
6. **Shadow Field Injection on Create**: Valid payload plus `"isAdmin": true` or `"ghostField": "x"`.
7. **Owner Mutation on Update**: User A updating `ownerId` from `userA.uid` to `userB.uid`.
8. **Timestamp Forgery**: Setting `createdAt` or `updatedAt` to a client-supplied past/future timestamp instead of `request.time`.
9. **Path ID Poisoning**: Creating `/brandKits/` with an ID containing spaces/symbols or length > 128 chars.
10. **Value Poisoning (Oversized String)**: Setting `brandName` to a 500-character string or `positioningStatement` > 1500 chars.
11. **Unbounded Array Attack**: Setting `concepts` to 10 items (> 5) or `colorPalette` to 20 items (> 8).
12. **Invalid Enum Injection**: Setting `language: "fr"` or `source: "hacked"`.
