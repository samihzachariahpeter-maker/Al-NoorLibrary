# Security Specification — Al-Noor Study Library

## 1. Data Invariants
1. **Strict Owner Isolation (PII Protection)**: `libraries/{ownerId}`, `libraries/{ownerId}/sessions/{sessionId}`, and `libraries/{ownerId}/archives/{archiveId}` may only be read or written by the verified authenticated owner (`request.auth.uid == ownerId && request.auth.token.email_verified == true`). Student phone numbers and financial logs are never readable by other accounts.
2. **Master Gate**: Subcollection documents (`sessions` and `archives`) require the parent `libraries/{ownerId}` document to exist and belong to `request.auth.uid`.
3. **Immutable Audit Fields**: `ownerId`, `createdAt`, and `closedAt` cannot be modified after creation. `DailyArchive` documents are append-only (no client updates).
4. **Server Timestamp Enforcement**: `createdAt`, `updatedAt`, and `closedAt` must strictly equal `request.time`.
5. **Volumetric & Type Safety**: Every string field has strict `.size()` caps, IDs match `^[a-zA-Z0-9_\-]+$`, `universities` list is capped at `<= 20` entries, and `hasAll` / `hasOnly` / `affectedKeys().hasOnly(...)` block shadow fields.

## 2. The "Dirty Dozen" Adversarial Payloads (Must All Return PERMISSION_DENIED)
1. **Unauthenticated Read**: `GET /libraries/uid_1/sessions/sess_1` with `auth == null`.
2. **Unverified Email Write**: `CREATE /libraries/uid_1` with `auth.uid == 'uid_1'` and `auth.token.email_verified == false`.
3. **Cross-Tenant PII Read**: `GET /libraries/uid_victim/sessions/sess_1` as `auth.uid == 'uid_attacker'`.
4. **Cross-Tenant List Scrape**: `LIST /libraries/uid_victim/sessions` as `auth.uid == 'uid_attacker'`.
5. **Identity Spoofing on Create**: `CREATE /libraries/uid_1/sessions/sess_1` with `{ ownerId: "uid_other", ... }`.
6. **Shadow Field Injection**: `CREATE /libraries/uid_1/sessions/sess_1` with extra ghost field `{ isVerifiedAdmin: true }`.
7. **ID Poisoning**: `CREATE /libraries/uid_1/sessions/bad$id!with*spaces` or a 200-char ID.
8. **Resource Exhaustion (1MB String)**: `CREATE /libraries/uid_1/sessions/sess_1` with `studentName` > 120 chars.
9. **Unbounded Array Attack**: `UPDATE /libraries/uid_1` with `universities` containing 25 elements (> 20 max).
10. **Forged Timestamp**: `CREATE /libraries/uid_1/sessions/sess_1` with client-supplied `createdAt` != `request.time`.
11. **Immutable Field Tampering**: `UPDATE /libraries/uid_1/sessions/sess_1` attempting to mutate `ownerId` or `createdAt`.
12. **Archive Mutation Attack**: `UPDATE /libraries/uid_1/archives/arch_1` attempting to alter `totalCash` or `grandTotal` after day close.
