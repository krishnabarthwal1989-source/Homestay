# Harish Ji Homestay — Firestore Security Specification

## Data Invariants
1. **Default Deny**: All unmatched collections/documents deny all reads and writes.
2. **Owner-Only Content Mutations**: `/siteContent/{docId}` is publicly readable (`get`) for guests, while `create`, `update`, `delete`, and `list` require a verified owner (`isOwner()`).
3. **PII Isolation on Guest Questions**: `/questions/{questionId}` stores guest `name` and `email`. Guests may `create` validated questions, but `get`, `list`, `update`, and `delete` are strictly restricted to `isOwner()`.
4. **Strict Validation Blueprints**: Every write validates keys (`hasAll` / `hasOnly`), types, string/list size bounds, and server timestamps (`request.time`).
5. **Path Hardening**: All single-document operations enforce `isValidId()` (`^[a-zA-Z0-9_\-]+$`, max 128 chars).

## Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. Unauthenticated write to `/siteContent/main`.
2. Authenticated non-owner write to `/siteContent/main`.
3. Owner email spoof where `request.auth.token.email_verified == false`.
4. Shadow field injection on `/siteContent/main` (e.g., `{ updatedAt: serverTimestamp(), isAdmin: true }`).
5. Oversized string DoW payload (`tariffNote` > 500 chars) on `/siteContent/main`.
6. Client-forged `updatedAt` timestamp (not `request.time`) on `/siteContent/main`.
7. Unauthenticated or non-owner `get` or `list` on `/questions` (PII scraping).
8. Shadow field injection on `/questions/{id}` create (`{ name, email, message, createdAt, role: 'admin' }`).
9. Oversized message (> 1500 chars) or empty name on `/questions/{id}` create.
10. Client-forged `createdAt` timestamp on `/questions/{id}` create.
11. Self-promotion write to `/admins/{attackerUid}` by non-owner.
12. Poisoned 200-char document ID with invalid characters on `/questions/{poisonedId}` or `/siteContent/{poisonedId}`.
