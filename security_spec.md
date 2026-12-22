# Gibbles Firestore Security Specification

## 1. Data Invariants
1. **Strict Ownership & PII Isolation**: A `users/{userId}` document contains PII (`email`, `shippingName`, `shippingAddress`) and may only be read, created, or updated by `request.auth.uid == userId` (with verified email) or a verified store admin. List queries on `/users` are completely denied to non-admins.
2. **Master Gate for Bag Subcollection**: Documents under `/users/{userId}/bag/{itemKey}` require the parent `/users/{userId}` document to exist and belong to `request.auth.uid`, and `userId` in the payload must match `request.auth.uid`.
3. **Order Integrity & Terminal State Locking**: Every `/orders/{orderId}` document must have `userId == request.auth.uid` on creation, `status == 'placed'`, valid numeric totals (`>= 0`), bounded `itemsSummary` (`1..30` items), and server timestamps (`request.time`). Once an order reaches a terminal status (`delivered` or `cancelled`), non-admins cannot update it; non-admins can only transition an order from `placed` to `cancelled`.
4. **Catalog Admin Control & Visibility**: `/products/{productId}` allows public `get`/`list` **only** when `resource.data.active == true` (hidden/draft items are restricted to verified `isAdmin()`). All `create`, `update`, and `delete` writes require verified `isAdmin()`, strict `isValidCatalogProduct`, bounded arrays, and server timestamps.
5. **Store Settings & Policies Protection**: `/settings/{settingId}` allows public read only for the `store` and `policies` documents (`settingId in ['store', 'policies']`); all writes require verified `isAdmin()`, strict `isValidStoreSettings` / `isValidStorePolicies`, and `updatedAt == request.time`.
6. **Admin Verification**: Store admin privileges (`mygibbles@gmail.com` or `/admins/{uid}`) strictly require `request.auth.token.email_verified == true`.

## 2. Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Profile Read**: Anonymous `get` on `/users/u123`.
2. **Cross-User PII Snooping**: User `u456` reading `/users/u123`.
3. **Identity Spoofing on Order Create**: User `u456` creating `/orders/o1` with `userId: "u123"`.
4. **Shadow Field Injection on Profile**: User `u123` creating `/users/u123` with extra field `isAdmin: true`.
5. **Unverified Admin Email Spoof**: Token with `email: "mygibbles@gmail.com"` and `email_verified: false` listing `/orders` or editing `/products`.
6. **Customer Product Tampering**: Verified non-admin user `u123` updating `/products/cloud-knit-blanket` price to `0`.
7. **Hidden Product Enumeration**: Anonymous user querying `/products` without `where('active', '==', true)`.
8. **Shadow Field Injection on Product**: Admin creating `/products/p1` with an extra unlisted field `discountSecret: 99`.
9. **Product Price / Array Poisoning**: Setting `price: -5` or `colors: []` or `colors` with > 12 entries.
10. **Settings / Policies Tampering by Customer**: Non-admin updating `/settings/store` or `/settings/policies`.
11. **ID Poisoning / Path Exhaustion**: Writing to `/products/${'a'.repeat(500)}`.
12. **Client Timestamp Forgery**: Creating/updating a product, policy, or order with a past client timestamp instead of `request.time`.
