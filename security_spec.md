# KRD Menu Studio — Security Spec

## Data Invariants
1. A user profile at `/users/{userId}` can only be read or modified by its authenticated owner (`request.auth.uid == userId`).
2. A menu at `/menus/{menuId}` must contain an `ownerId` matching `request.auth.uid` on create and cannot change `ownerId` or `createdAt` on update.
3. Draft menus are private to their owner. Only `status == 'published'` menus can be publicly read for QR menu guests.
4. Categories and items under `/menus/{menuId}/...` inherit ownership from the parent menu via `get()`. Only the parent menu owner with a verified email can create, update, or delete them.
5. All strings have explicit `.size()` bounds, all document IDs match `^[a-zA-Z0-9_\-]+$`, and all timestamps must equal `request.time`.

## Dirty Dozen Adversarial Payloads
1. Create `/users/other` with `{ uid: "other", plan: "business" }` as `userA` -> PERMISSION_DENIED.
2. Create `/menus/m1` with `ownerId: "victim"` as `attacker` -> PERMISSION_DENIED.
3. Update `/menus/m1` adding shadow field `{ isAdmin: true }` -> PERMISSION_DENIED.
4. Read draft `/menus/draft1` as unauthenticated guest -> PERMISSION_DENIED.
5. List `/menus` without restricting to owned or published records -> PERMISSION_DENIED.
6. Create `/menus/m1/items/i1` under someone else's menu -> PERMISSION_DENIED.
7. Update `/menus/m1` modifying `ownerId` -> PERMISSION_DENIED.
8. Update `/menus/m1` setting `updatedAt` to a client-forged timestamp -> PERMISSION_DENIED.
9. Create `/menus/bad!id` containing invalid characters or >128 chars -> PERMISSION_DENIED.
10. Update `/menus/m1` setting `name` to a 500-char string -> PERMISSION_DENIED.
11. Write `/menus/m1` with `email_verified: false` -> PERMISSION_DENIED.
12. Create `/menus/m1/items/i1` with negative `price: -500` or string `price: "free"` -> PERMISSION_DENIED.
