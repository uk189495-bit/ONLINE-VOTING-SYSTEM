# Security Specification — Online Voting System

## 1. Data Invariants
1. **Single-Vote Guarantee**: Each verified voter (`request.auth.uid`) may create at most one `ballots/{voterUid}` document, and only while the referenced election (`elections/{electionId}`) has `status == 'Active'`.
2. **Atomic Vote Tallying**: Incrementing `elections/{electionId}.totalVotes` or `candidates/{candidateId}.votes` by a non-admin requires `existsAfter(/databases/$(database)/documents/ballots/$(request.auth.uid))` and `!exists(/databases/$(database)/documents/ballots/$(request.auth.uid))` in the same atomic batch, incrementing by exactly `1`.
3. **Immutable Ballots**: Once written, `ballots/{voterUid}` documents cannot be updated or deleted by any client.
4. **PII Isolation**: Voter records in `voters/{voterUid}` contain email and mobile numbers and are strictly readable only by the owning voter (`request.auth.uid == voterUid`) or an election admin (`isAdmin()`).
5. **Admin Role Integrity**: Only verified admins (`admins/{uid}` or bootstrapped verified email `uk189495@gmail.com`) can create/delete candidates, toggle election status (`Active` / `Closed`), or list all registered voters.
6. **Verified Identity & Temporal Integrity**: All writes require `request.auth != null && request.auth.token.email_verified == true` and server timestamps (`request.time`) on `createdAt`, `updatedAt`, and `castAt`.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Candidate Creation**: Anonymous request creating `/candidates/cand-evil` -> `PERMISSION_DENIED`.
2. **Non-Admin Election Closure**: Authenticated student voter updating `/elections/campus-2026` `status` to `'Closed'` -> `PERMISSION_DENIED`.
3. **Self-Assigned Admin Escalation**: Voter writing `/admins/{uid}` with `{ role: 'admin' }` -> `PERMISSION_DENIED`.
4. **Duplicate Ballot Cast**: Voter attempting to overwrite existing `/ballots/{uid}` or create a second ballot -> `PERMISSION_DENIED`.
5. **Unbacked Vote Inflation**: Voter incrementing `/candidates/priya-nair` `votes` by `+100` without a new ballot -> `PERMISSION_DENIED`.
6. **Voting While Election Closed**: Voter creating `/ballots/{uid}` when `/elections/campus-2026` has `status: 'Closed'` -> `PERMISSION_DENIED`.
7. **Shadow Field Injection on Voter Registration**: Creating `/voters/{uid}` with extra field `isAdmin: true` -> `PERMISSION_DENIED`.
8. **Pre-Voted Flag Forgery**: Creating `/voters/{uid}` with `hasVoted: true` on registration -> `PERMISSION_DENIED`.
9. **Cross-User PII Read**: Voter A reading `/voters/{voterB_uid}` -> `PERMISSION_DENIED`.
10. **Blanket Voter List Scrape**: Non-admin voter listing `/voters` without scoping to own `uid` -> `PERMISSION_DENIED`.
11. **Timestamp Forgery**: Creating `/voters/{uid}` with client-supplied past `createdAt` instead of `request.time` -> `PERMISSION_DENIED`.
12. **Path Variable ID Poisoning**: Creating `/candidates/{200-char-invalid-id}` -> `PERMISSION_DENIED`.
