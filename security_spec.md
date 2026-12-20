# CloudKitchens Security Specification (Phase 0 TDD)

## Data Invariants
1. **Default Deny**: All paths not explicitly matched are denied for reads and writes.
2. **Verified Identity**: All writes and private reads require `request.auth != null && request.auth.token.email_verified == true`.
3. **Owner Isolation & PII Protection**: `/users/{userId}` contains PII (`email`). Only the authenticated owner (`request.auth.uid == userId`) can `get`, `create`, `update`, or `delete` their profile. Collection `list` on `/users` is strictly forbidden.
4. **Master Gate (Relational Sync)**: Subcollections `/users/{userId}/savedCities/{cityId}` and `/users/{userId}/inquiries/{inquiryId}` verify that the parent `/users/{userId}` document exists via `exists(...)` and belongs to `request.auth.uid`.
5. **Path & Field ID Hardening**: All path parameters (`userId`, `cityId`, `inquiryId`, `requestId`) and ID fields (`uid`, `ownerId`, `cityId`) must match `^[a-zA-Z0-9_\-]+$` and be `<= 128` chars (`cityId <= 64`).
6. **Strict Schema & No Shadow Fields**: Every `create` checks `keys().hasAll(...)` and `keys().hasOnly(...)`. Every `update` validates the full incoming document via `isValid[Entity]()` AND restricts mutations via `affectedKeys().hasOnly(...)`.
7. **Temporal Integrity & Immutability**: `createdAt` must equal `request.time` on create and remain unchanged on update. `updatedAt` must equal `request.time` on create and update. `uid`, `ownerId`, and `email` on chef requests are immutable.
8. **Terminal State Locking & Admin Separation**: Once a `KitchenInquiry.status` becomes `'withdrawn'`, no further updates are permitted. On `/chefRequests/{requestId}`, only verified admin `ishimwekevin199@gmail.com` can change `status` to `'approved'` or `'declined'`. Requesting chefs may only create with `status: 'pending'` and `notificationSent: false`, and may only flip `notificationSent` from `false` to `true` after a confirmed Gmail send.
9. **Secure List Queries**: `allow list` on subcollections explicitly requires `resource.data.ownerId == request.auth.uid` and `request.auth.uid == userId`. On `/chefRequests`, non-admin list requires `resource.data.ownerId == request.auth.uid`.

## Relationship Mapping (Master Source of Truth)
- `UserProfile` (`/users/{userId}`) is the root source of truth for each operator.
- `SavedCity` (`/users/{userId}/savedCities/{cityId}`) belongs to `UserProfile`. Access requires `userId == request.auth.uid`, `resource.data.ownerId == request.auth.uid`, and parent `exists(/databases/$(database)/documents/users/$(userId))`.
- `KitchenInquiry` (`/users/{userId}/inquiries/{inquiryId}`) belongs to `UserProfile`. Access requires `userId == request.auth.uid`, `resource.data.ownerId == request.auth.uid`, and parent `exists(/databases/$(database)/documents/users/$(userId))`.
- `ChefAccountRequest` (`/chefRequests/{requestId}`) is readable by its creator (`ownerId == request.auth.uid`) or verified admin (`ishimwekevin199@gmail.com`).

## The "Dirty Dozen" Attack Payloads (All Must Be Denied)
1. **Cross-User Profile Read**: User B calls `get /users/userA`. (Denied: `isOwner(userA)` fails.)
2. **User Collection Scraping**: Any signed-in user calls `list /users`. (Denied: no `allow list` rule.)
3. **Unverified Email Spoof**: User with `email_verified: false` attempts `create /users/userA` with `{ uid: 'userA', email: 'ishimwekevin199@gmail.com', ... }`. (Denied: `isVerifiedUser()` fails.)
4. **Shadow Field Injection on Profile**: User A creates `/users/userA` with extra `{ isAdmin: true, role: 'superadmin' }`. (Denied: `keys().hasOnly(...)` fails.)
5. **Identity Spoofing on Inquiry**: User A creates `/users/userA/inquiries/inq1` with `{ ownerId: 'userB', ... }`. (Denied: `incoming().ownerId == request.auth.uid` fails.)
6. **Orphaned Subcollection Write**: User A attempts `create /users/userA/savedCities/nyc` before `/users/userA` exists. (Denied: `exists(parent)` fails.)
7. **ID Poisoning**: User A attempts `create /users/userA/savedCities/<150-char string with spaces>`. (Denied: `isValidId(cityId)` fails.)
8. **Client Timestamp Forgery**: User A creates `/users/userA/inquiries/inq2` with `createdAt: "2020-01-01T00:00:00Z"`. (Denied: `incoming().createdAt == request.time` fails.)
9. **Immutable Owner Mutation**: User A updates `/users/userA/inquiries/inq1` changing `ownerId` to `'userB'`. (Denied: `affectedKeys().hasOnly(...)` and immutability check fail.)
10. **Value Poisoning on Update**: User A updates `/users/userA/inquiries/inq1` setting `notes` to a 600-character string or integer `12345`. (Denied: `isValidKitchenInquiry()` fails.)
11. **Terminal State Bypass**: User A updates `/users/userA/inquiries/inq1` whose existing `status == 'withdrawn'` back to `status: 'submitted'`. (Denied: `existing().status != 'withdrawn'` fails.)
12. **Cross-Tenant List Query**: User B calls `list /users/userA/inquiries`. (Denied: `isOwner(userA)` and `resource.data.ownerId == request.auth.uid` fail.)
