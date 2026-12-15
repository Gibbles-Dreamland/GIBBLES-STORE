# Gibbles Firestore Security Specification

## 1. Data Invariants
1. **Strict Ownership & PII Isolation**: A `users/{userId}` document contains PII (`email`, `shippingName`, `shippingAddress`) and may only be read, created, or updated by `request.auth.uid == userId` (with verified email) or a verified store admin. List queries on `/users` are completely denied to non-admins.
2. **Master Gate for Bag Subcollection**: Documents under `/users/{userId}/bag/{itemKey}` require the parent `/users/{userId}` document to exist and belong to `request.auth.uid`, and `userId` in the payload must match `request.auth.uid`.
3. **Order Integrity & Terminal State Locking**: Every `/orders/{orderId}` document must have `userId == request.auth.uid` on creation, `status == 'placed'`, valid numeric totals (`>= 0`), bounded `itemsSummary` (`1..30` items), and server timestamps (`request.time`). Once an order reaches a terminal status (`delivered` or `cancelled`), non-admins cannot update it; non-admins can only transition an order from `placed` to `cancelled`.
4. **Admin Verification**: Store admin privileges (`mygibbles@gmail.com` or `/admins/{uid}`) strictly require `request.auth.token.email_verified == true`.

## 2. Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Profile Read**: Anonymous `get` on `/users/u123`.
2. **Cross-User PII Snooping**: User `u456` reading `/users/u123`.
3. **Identity Spoofing on Order Create**: User `u456` creating `/orders/o1` with `userId: "u123"`.
4. **Shadow Field Injection on Profile**: User `u123` creating `/users/u123` with extra field `isAdmin: true`.
5. **Unverified Admin Email Spoof**: Token with `email: "mygibbles@gmail.com"` and `email_verified: false` listing `/orders`.
6. **Direct Status Skip on Order Create**: User `u123` creating `/orders/o2` with `status: "delivered"`.
7. **Terminal State Tampering**: User `u123` updating `/orders/o3` from `status: "delivered"` back to `status: "placed"`.
8. **Client Timestamp Forgery**: User `u123` creating `/orders/o4` with `createdAt` set to a past timestamp instead of `request.time`.
9. **Immutable Field Overwrite**: User `u123` updating `/users/u123` and altering `createdAt` or `uid`.
10. **ID Poisoning / Path Exhaustion**: Writing to `/orders/${'a'.repeat(500)}`.
11. **Array Exhaustion**: Writing `savedProductIds` with 51 elements or invalid element type `[123]`.
12. **Blanket List Query Scraping**: User `u456` querying `/orders` without `where('userId', '==', 'u456')`.
