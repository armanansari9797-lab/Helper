# Firestore Security Specification - CivicAssist AI

## 1. Data Invariants
1. **User Identity Isolation**: A citizen can only read, create, update, and delete their own user profile, service cases, saved offices, and document checklists.
2. **Path Hardening**: All document IDs must be valid alphanumeric IDs with max length 128 characters matching `^[a-zA-Z0-9_\-]+$`.
3. **Data Integrity**: Service case documents must include matching `userId == request.auth.uid`.
4. **No Blanket Reads**: All list queries must enforce `resource.data.userId == request.auth.uid` or `resource.data.id == request.auth.uid`.
5. **Zero Trust**: Unauthenticated requests are completely denied.

## 2. The Dirty Dozen Payloads (Strict Rejection Tests)
1. **Unauthenticated Read on Service Cases**: Attempt to list service cases without auth token -> REJECTED (Permission Denied).
2. **Cross-User Case Read**: Authenticated User A attempting to read User B's `/service_cases/case_b1` -> REJECTED.
3. **User Profile Spoofing**: Authenticated User A trying to write `/users/user_b` with `id: "user_b"` -> REJECTED.
4. **Cross-User Case Modification**: Authenticated User A attempting to update User B's case status -> REJECTED.
5. **Shadow Field Injection**: Attempt to write a service case with unexpected ghost fields or giant payload -> REJECTED.
6. **Path Traversal / ID Injection**: Attempt to write to a doc with ID `../../etc/passwd` or junk 2KB ID -> REJECTED.
7. **Cross-User Office Deletion**: Authenticated User A attempting to delete User B's saved office in `/saved_offices/office_b` -> REJECTED.
8. **Invalid Status State Attack**: Updating case status to an illegal value like `status: "hacked"` -> REJECTED.
9. **Fake User ID Creation**: Creating a service case where `incoming().userId != request.auth.uid` -> REJECTED.
10. **Blanket Collection Scrape**: Querying `/users` or `/service_cases` without `where("userId", "==", auth.uid)` filter -> REJECTED.
11. **Unauthenticated Profile Update**: Modifying a citizen's profile info when logged out -> REJECTED.
12. **Array / String Overflow Attack**: Inserting a 500KB note string or unbounded array into service cases -> REJECTED.
