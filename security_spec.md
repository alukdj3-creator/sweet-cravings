# Sweet Cravings Security Specification (Phase 0)

## 1. Data Invariants
1. **Strict Owner-Only Writes**: Only an authenticated Google user whose verified email equals `alukdj3@gmail.com` (`request.auth.token.email_verified == true`) can create, update, or delete any document across `/siteConfig`, `/cakes`, `/gallery`, `/reviews`, or `/admins`.
2. **Public Catalog Scoping**: Unauthenticated storefront visitors can only read (`get`/`list`) `/siteConfig/main`, active `/cakes` (`active == true`), published `/gallery` (`published == true`), and published `/reviews` (`published == true`). Unpublished items and `/admins` documents remain invisible to non-owner users.
3. **Path ID & Payload Integrity**: Document IDs must match `^[a-zA-Z0-9_-]+$` (`<= 128` chars). Every string and array is strictly size-bounded, timestamps (`updatedAt`) must equal `request.time`, and `updatedBy` must match `request.auth.uid`.
4. **No Shadow Fields**: Strict `keys().hasAll(...) && keys().hasOnly(...)` on create and `diff(existing()).affectedKeys().hasOnly(...)` on update block ghost or privilege-escalation fields.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Cake Create**: Anonymous request writing `/cakes/hacked-cake` -> MUST return `PERMISSION_DENIED`.
2. **Non-Owner Google Account Update**: Authenticated user (`intruder@gmail.com`, `email_verified: true`) attempting to update `/siteConfig/main` theme colors -> MUST return `PERMISSION_DENIED`.
3. **Unverified Admin Email Spoof**: User with `email: "alukdj3@gmail.com"` and `email_verified: false` writing `/cakes/chocolate-truffle` -> MUST return `PERMISSION_DENIED`.
4. **Ghost / Shadow Field Injection**: Owner writing `/cakes/new-cake` with extra `{ isVerified: true, role: "superadmin" }` -> MUST return `PERMISSION_DENIED`.
5. **Identity Spoofing on `updatedBy`**: Owner writing `/cakes/new-cake` with `updatedBy: "other-uid"` -> MUST return `PERMISSION_DENIED`.
6. **Client-Forged Timestamp**: Owner writing `/siteConfig/main` with `updatedAt: new Date(2020, 0, 1)` instead of `serverTimestamp()` -> MUST return `PERMISSION_DENIED`.
7. **Invalid Theme Color Hex**: Owner updating `theme.cream: "javascript:alert(1)"` -> MUST return `PERMISSION_DENIED`.
8. **Negative or Zero Cake Price**: Owner setting `basePrice: -50` or `basePrice: 0` -> MUST return `PERMISSION_DENIED`.
9. **Oversized Document / 1MB String Poisoning**: Owner injecting a 300KB string into `heroImage` or 500-char string into `name` -> MUST return `PERMISSION_DENIED`.
10. **Path ID Poisoning**: Attempting to write `/cakes/bad id!@#` or 200-char doc ID -> MUST return `PERMISSION_DENIED`.
11. **Non-Owner Listing Unpublished Drafts**: Visitor calling `list` on `/cakes` without filtering `active == true` -> MUST return `PERMISSION_DENIED`.
12. **Privilege Self-Promotion on `/admins`**: Non-owner creating `/admins/{theirUid}` with `role: "owner"` -> MUST return `PERMISSION_DENIED`.
