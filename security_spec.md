# Qafila Security Specification (Phase 0 TDD)

## 1. Core Data Invariants
1. **Single Point of Responsibility & PII Isolation**: Customer contact info (`email`, `phone`, `nationality`, `emergencyContact*`) lives exclusively under `/users/{userId}/private/info` and is never stored on `/partnerDispatches` or readable by partners or other visitors.
2. **No Self-Assigned RBAC Roles**: Users cannot grant themselves `admin` or `staff` privileges. Only trusted `/admins/{uid}` / `/staff/{uid}` records (or verified bootstrapped admin email `moaz.mahmoud.15.8.2007@gmail.com` with `email_verified == true`) confer elevated access.
3. **Human-Approved Backup Replacements**: A customer can register an incident (`status: 'registered'`), never self-approve a replacement (`approved_replacement`, `resolved`, or `approvedByUid`).
4. **No Fake Direct Booking Confirmation**: Customers create bookings strictly with `status: 'pending_review'` and `paymentMode: 'sandbox_pending' | 'sandbox_authorized'`. Only authorized staff/admins may transition bookings to `confirmed`, `reassigned`, or `cancelled`.
5. **Immutable Ownership & Timestamps**: `userId` and `createdAt` cannot change on updates. All `createdAt`/`updatedAt` fields must match server `request.time`.
6. **Zero Blanket List Queries**: Every `allow list` rule enforces `resource.data.userId == request.auth.uid || isStaff()`.

## 2. The "Dirty Dozen" Attack Payloads
1. **Role Escalation**: Customer writes `{ role: "admin" }` to `/users/{uid}` -> Rejected (`hasOnly` + Blueprint).
2. **Spoofed Booking Owner**: User A creates `/bookings/b1` with `userId: "userB"` -> Rejected (`incoming().userId == request.auth.uid`).
3. **Self-Confirmed Booking**: Customer creates booking with `status: "confirmed"` -> Rejected (`status == 'pending_review'`).
4. **Self-Approved Incident Replacement**: Customer updates `/incidents/i1` with `status: "approved_replacement"` and `approvedByUid: uid` -> Rejected (staff/admin only).
5. **PII Cross-Read**: User A reads `/users/userB/private/info` -> Rejected (`isOwner(userId) || isAdmin()`).
6. **Unverified Admin Email Spoof**: Token with `email: "moaz.mahmoud.15.8.2007@gmail.com"`, `email_verified: false` -> Rejected.
7. **Shadow Ghost Field**: Update `/bookings/b1` with extra key `{ isPaidReal: true }` -> Rejected (`hasOnly`).
8. **ID Poisoning**: Document ID > 128 chars or containing spaces/slashes -> Rejected (`isValidId`).
9. **String Exhaustion**: Support message `body` > 1500 chars -> Rejected (`.size()` limit).
10. **Blanket Booking Scrape**: User A lists `/bookings` without `where('userId', '==', uid)` -> Rejected (`resource.data.userId == request.auth.uid || isStaff()`).
11. **Partner PII Leak**: Non-staff reads `/partners/{id}` -> Rejected (`isStaff()`).
12. **Client Timestamp Forgery**: Create booking with `createdAt` set to past/future client date -> Rejected (`incoming().createdAt == request.time`).
