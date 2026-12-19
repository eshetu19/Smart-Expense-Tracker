# Backend Improvement Plan

## 1. Executive Summary

- **Overall backend assessment:** The backend is a conventional Express/Mongoose application with a reasonably consistent route -> middleware -> controller -> service -> repository structure. Authentication, Zod validation, account/category ownership checks, and pagination are present across much of the codebase.
- **Strongest engineering areas:** Most user-owned resources are queried with both resource ID and `req.user.userId`; transaction account, category, tag, attachment, and report operations generally perform ownership checks. Request bodies and many route parameters are validated. Passwords and refresh/reset/verification tokens use hashing or bcrypt.
- Weakest engineering areas: Financial transaction balances are not maintained transactionally and status changes are not included in balance update logic. Several asynchronous calls, limits, and ownership checks are incorrect or insufficiently enforced. Authentication token consumption also contains non-atomic operations.
- Most important risks: Incorrect account balances and duplicate/partial financial writes could corrupt expense-tracker records; public static serving could expose uploaded or exported financial documents; and password-reset or refresh-token consumption can be replayed under concurrent requests.
- Overall production-readiness assessment:Not ready for production. The ownership model is useful, but data-integrity, concurrency, testing, and upload-security weaknesses should be resolved first.

## 2. Backend Architecture Overview

The request flow is predominantly:

`Express route -> auth middleware -> Zod validation -> controller -> service -> repository -> Mongoose model`.

The architecture has clear module boundaries for accounts, categories, tags, transactions, budgets, savings, recurring transactions, notifications, reports, and authentication. Services contain most business rules, while repositories centralize Mongoose calls.

### Architectural strengths

- Protected resource routes consistently apply `authMiddleware`.
- Most mutating services verify resource ownership before changing data.
- Zod strict schemas reject unknown request fields in many endpoints.
- MongoDB integer-cent fields avoid floating-point currency calculations.
- Mongoose indexes exist for many common user/date/status queries.
- The application handles access, refresh, password-reset, and email-verification tokens separately.

### Architectural weaknesses

- There is no database transaction around transaction creation, balance adjustment, tag creation, attachments, savings contributions, or recurring execution.
- Repository methods sometimes omit the owner filter, and callers must remember to add ownership checks.
- The same feature is sometimes implemented in several layers (such as repeated `findByIdAndUser` and `checkOwnership`) without a consistent enforcement pattern.
- Several exported repository helpers are not used and some service/repository methods contain confirmed defects.
- There is no automated test suite or test script in the inspected backend package.

## 3. Security Findings

### Finding: Uploaded files and reports are publicly served

- **Severity:** Medium
- **Location:** `server/src/app.js`
- **Affected component:** `static/uploads` Express middleware.
- Evidence: The static middleware is registered with `express.static(...)` before protected application routes and does not use `authMiddleware`. URLs are exposed for profile images, transaction attachments, and report exports through `fileService.buildPublicUrl()`.
- Problem: A person who obtains or guesses a public URL can retrieve the file without authenticating. UUID filenames reduce the guessability of attachments, but the URLs are not authorization-controlled and static requests do not verify ownership.
- Impact: Exposure of personal expense attachments or exported financial reports if a URL is leaked, logged, cached, or shared.
- Recommendation: Serve files only through authenticated download endpoints that verify transaction/report ownership, or store them outside a public static root and use short-lived signed URLs. Set restrictive download headers for the response type.
- Priority: P1

### Finding: File type and content validation is insufficient

- Severity: Medium
- Location: `server/src/middlewares/upload.middleware.js`, `server/src/services/file.service.js`
- **Affected component:** Multer file filter and file storage.
- **Evidence:** Upload validation trusts the multipart `file.mimetype` and file extension. Stored filenames are UUIDs, but file contents are not inspected and there is no malware scan or content-sniffing validation.
- **Problem:** MIME types can be spoofed by a client. A mismatched file can be persisted under an allowed name category.
- **Impact:** Stored malicious or misleading documents may be opened by users or downstream integrations.
- **Recommendation:** Verify file signatures against declared types, validate decoded image/PDF content where supported, use a controlled `Content-Disposition` response, and add malware scanning before exposing user uploads.
- Priority: P1

### Finding: Password-reset and email-verification token consumption is not atomic

- **Severity:** Medium
- **Location:** `server/src/services/token.service.js`
- **Affected component:** `consumePasswordResetToken`, `consumeEmailVerificationToken`.
- **Evidence:** Each method performs a `findOne`, checks `usedAt`, checks expiry, and only afterward calls `mark...TokenUsed`. Two concurrent requests can both observe `usedAt: null` before either update completes.
- **Problem:** Reset and verification tokens may be replayed in parallel.
- **Impact:** A password reset token could be used concurrently with different password values, and the final password would depend on request timing. Email verification has lower impact but may consume/replay in duplicate.
- **Recommendation:** Atomically claim a token with `findOneAndUpdate({ _id, usedAt: null, expiresAt: { $gt: now } }, { usedAt: now }, { new: true })`. Only continue if the update succeeds.
- **Priority:** P1

### Finding: Refresh-token rotation is not atomic

- **Severity:** Medium
- **Location:** `server/src/services/token.service.js`
- **Affected component:** `rotateRefreshToken`.
- **Evidence:** The old token is found and checked, then revoked with a separate `findByIdAndUpdate`, and a new token is created in a separate operation.
- **Problem:** Concurrent refresh requests using the same refresh token can both pass verification before revocation completes.
- **Impact:** A stolen refresh token could produce multiple access/refresh token pairs during a replay race.
- **Recommendation:** Atomically consume/revoke the old token and create the replacement. If MongoDB transactions are unavailable, use an atomic `findOneAndUpdate` that requires `revokedAt: null` and a future expiry.
- **Priority:** P1

### Finding: Password-reset rate limiting is ineffective

- **Severity:** Medium
- **Location:** `server/src/middlewares/rateLimiter.middleware.js`, `server/src/routes/auth.routes.js`
- **Affected component:** `passwordResetLimiter`.
- **Evidence:** `passwordResetLimiter` sets `skipSuccessfulRequests: true`, and the forgot-password endpoint always returns HTTP 200 with a generic response.
- **Problem:** Every forgot-password request counts as a successful request and is skipped, so the configured three-request-per-hour limit does not throttle this endpoint.
- **Impact:** Attackers can repeatedly trigger password-reset email operations and perform email-dispatch abuse.
- **Recommendation:** Remove `skipSuccessfulRequests` from the forgot-password limiter or use an independent account/IP limiter that counts every request. Keep the generic response so account existence is not disclosed.
- **Priority:** P1

### Finding: No role-based authorization is implemented

- **Severity:** Informational
- **Location:** `server/src/middlewares/auth.middleware.js`
- **Affected component:** Authenticated user object.
- **Evidence:** `req.user.role` is explicitly set to `null`, and no role model or role-specific middleware is present.
- **Problem:** If the application is intended to have only one user role, this is not a defect. It does create a maintainability gap if administration or privileged operations are added.
- **Impact:** There are no privileged route boundaries to audit; this should not be interpreted as a present data-access vulnerability.
- **Recommendation:** Add RBAC only when the product has an actual privileged role, and enforce it server-side rather than in client code.
- **Priority:** P3

### Finding: BCrypt configuration is not used consistently

- **Severity:** Low
- **Location:** `server/src/models/User.js`, `server/src/config/index.js`
- **Affected component:** Password pre-save hook.
- **Evidence:** `BCRYPT_SALT_ROUNDS` is parsed into `config.security.bcryptSaltRounds`, but `User.js` hardcodes `bcrypt.genSalt(10)`.
- **Problem:** Changing the environment setting does not affect password hashing cost.
- **Impact:** Operational tuning is ineffective and future environment-specific security policies may be silently ignored.
- **Recommendation:** Pass the configured bcrypt rounds into the model hook or remove the unused configuration and document the fixed cost.
- **Priority:** P2

## 4. Code Quality Findings

### Finding: Transaction updates do not maintain balances safely

- **Severity:** High
- **Location:** `server/src/services/transaction.service.js`
- **Affected component:** `create`, `update`, `remove`.
- **Evidence:** `create` calls `applyBalanceForTransaction(transaction, 1)` even when status is `PENDING`, `FAILED`, or `CANCELLED`. `update` calculates `balanceChanged` only from type, amount, and account fields; changing `status` does not adjust account balances. A non-atomic sequence creates a transaction, updates a balance, updates tags, and checks budgets.
- **Problem:** Pending or cancelled transactions affect balances immediately, and changing status back and forth does not reverse or apply balances. If a later write fails, account/transaction state is left partially updated.
- **Impact:** Account balances and financial summaries can become permanently incorrect.
- **Recommendation:** Define that only `COMPLETED` transactions affect balances. Derive and adjust balances by comparing both old and new completed states in one MongoDB transaction. Reconcile account balances and transaction records atomically.
- **Priority:** P0

### Finding: Account and limit operations contain awaited-call defects

- **Severity:** Medium
- **Location:** `server/src/services/account.service.js`
- **Affected component:** `create`, `remove`.
- **Evidence:** `create` assigns `const count = accountRepository.countByUser(userId)` without `await`. `remove` assigns `const account = accountRepository.findByIdAndUser(...)` without `await`.
- **Problem:** The account limit count is a Promise rather than a number and cannot enforce `MAX_ACCOUNTS_PER_USER`. The removal ownership check tests a Promise truthiness instead of the resolved account.
- **Impact:** Users can exceed the account limit; nonexistent account deletion can produce confusing behavior and later operations may run against an invalid ID.
- **Recommendation:** Add the missing awaits. Add a database-level or atomic application check for account limits, because a count-plus-create sequence can still race between concurrent requests.
- **Priority:** P1

### Finding: Duplicate user-settings initialization and resend routes

- **Severity:** Low
- **Location:** `server/src/services/auth.service.js`, `server/src/routes/auth.routes.js`
- **Affected component:** User registration and email verification resend.
- **Evidence:** Registration calls `userSettingsService.getByUser(user._id)` twice. The resend-verification route is declared twice on the same path; the first declaration omits the auth limiter and will handle the request before Express reaches the second declaration.
- **Problem:** Duplicate operations add unnecessary database work; only the first resend route is effective.
- **Impact:** Extra settings query on registration. Duplicate verification requests are not rate-limited as intended.
- **Recommendation:** Remove the duplicate settings call and keep one resend route with authentication and the auth limiter.
- **Priority:** P2

### Finding: Error handling can leak implementation details

- **Severity:** Medium
- **Location:** `server/src/middlewares/error.middleware.js`
- **Affected component:** Unknown-error fallback.
- **Evidence:** Unknown non-`ApiError` exceptions are converted with `error.message || 'internal server error'`; in production the JSON response still uses `error.message`.
- **Problem:** Unexpected internal or library errors can expose database or implementation text to API callers.
- **Impact:** Information disclosure may reveal internal behavior useful for further attacks.
- **Recommendation:** Return a generic production message for unexpected errors, log sanitized server-side details, and keep detailed validation/cast messages only where they are intentionally actionable.
- **Priority:** P1

### Finding: Logging is a temporary console shim

- **Severity:** Low
- **Location:** `server/src/utils/logger.js`, `server/src/config/database.js`
- **Affected component:** Application logging.
- **Evidence:** The logger serializes metadata to console methods and is labeled as a temporary shim. Database startup/disconnect code also writes directly to `console`.
- **Problem:** There is no structured log level, context, redaction, log rotation, or centralized log aggregation.
- **Impact:** Sensitive metadata or operational errors may be harder to diagnose and can be logged inconsistently.
- **Recommendation:** Replace it with a maintained structured logger when production logging requirements are established, centralize database logging through it, and add redaction for tokens and password fields.
- **Priority:** P2

## 5. Performance Findings

### Finding: Repeated report budget calculations can issue many database operations

- **Severity:** Medium
- **Location:** `server/src/services/report.service.js`, `server/src/services/budget.service.js`
- **Affected component:** Budget-performance and alert calculations.
- **Evidence:** Budget-performance maps every active budget and calls `getSpend` independently. Category budgets call category aggregation for each budget. Budget alert checks similarly retrieve active budgets and aggregate spend for each matching budget.
- **Problem:** This is an N+1-style pattern over active budgets and potentially repeated transaction aggregation pipelines.
- **Impact:** API latency increases approximately with the number of active budgets and grows as transaction history grows.
- **Recommendation:** Aggregate transaction spending once per relevant category/range and merge the results with budgets, or cache only a short-lived completed report. No cache is justified until measured usage warrants it.
- **Priority:** P2

### Finding: Transaction search uses unbounded regular expressions

- **Severity:** Medium
- **Location:** `server/src/repositories/transaction.repository.js`
- **Affected component:** `buildFilterQuery` search branch.
- **Evidence:** Search creates case-insensitive `$regex` conditions for title, description, and reference number. It does not escape regular-expression metacharacters and no text index is used.
- **Problem:** Searches can perform collection scans and may be expensive because MongoDB regexes with leading text search characteristics do not use normal text indexes efficiently.
- **Impact:** List endpoint latency and database CPU increase as the transaction collection grows.
- **Recommendation:** If exact substring search is required, escape input and add/benchmark appropriate indexes. For useful full-text behavior, use a MongoDB text index or a bounded prefix search that is compatible with the data model.
- **Priority:** P2

### Finding: Pagination and indexed sorting require query-specific verification

- **Severity:** Low
- **Location:** `server/src/repositories/transaction.repository.js`, `server/src/models/Transaction.js`
- **Affected component:** Paginated transaction and report queries.
- **Evidence:** Transactions have a `{ user: 1, transactionDate: -1 }` index and additional status/category indexes. Sort fields include title and createdAt, which have no matching composite indexes. Offset pagination is used for all list endpoints.
- **Problem:** Sorting title/createdAt by a user plus offset pagination may require broader scans or in-memory sorting. Offset pagination can become less efficient for deep pages.
- **Impact:** Potential latency growth for large histories or high page numbers.
- **Recommendation:** Inspect `explain()` output using representative data, add only confirmed composite indexes, and consider cursor pagination for large transaction histories.
- **Priority:** P3

### Finding: Large in-memory report and recurring loops

- **Severity:** Low
- **Location:** `server/src/services/report.service.js`, `server/src/services/recurringTransaction.service.js`
- **Evidence:** Report data is built by aggregations or returned arrays and serialized into a buffer in the application process. Recurring and report jobs iterate due work serially in memory.
- **Problem:** Large date ranges or a growing number of due templates increase memory and event-loop work.
- **Impact:** Potentially slow generation or job head-of-line blocking for large data sets.
- **Recommendation:** Add a conservative range/row limit or stream/queue generation as usage requires. This is a future scaling concern, not a confirmed current benchmark problem.
- **Priority:** P3

## 6. Over-Engineering Assessment

- The route/controller/service/repository layering is generally justified by the number of modules and the differing responsibilities. It is not a complete rewrite target.
- The repository pattern is simple but repetitive. It provides a single place for Mongoose queries, although many repository files are essentially CRUD wrappers.
- The transaction, recurring, budget, and report services contain meaningful business logic and are not merely pass-through wrappers.
- Some export and CRUD helpers add no meaningful abstraction. Confirmed unused or low-value exports include:
  - many repository `save` helpers,
  - `findByEmailOrUsername`,
  - `findActiveByNameAndUser`,
  - `existsByNameAndUser` commented-out code,
  - `sanitizeFilter` import in `auth.service.js`,
  - incomplete XLSX export behavior.
- The `db.sql` file is an SQL schema for a different database implementation while the application uses MongoDB/Mongoose. It appears redundant and potentially misleading for maintainers unless it is intentionally retained as documentation or migration design.
- **Overall:** The backend is moderately structured, not obviously over-engineered. The strongest simplification opportunities are duplicate CRUD helpers, stale SQL documentation, and genuinely unused repository exports.

## 7. Redundant and Unnecessary Code

- `server/src/services/auth.service.js`: duplicate `userSettingsService.getByUser(user._id)` call.
- `server/src/routes/auth.routes.js`: duplicate `/resend-verification-email` routes.
- `server/src/services/auth.service.js`: unused `sanitizeFilter` import.
- `server/src/services/account.service.js`: comment containing a profanity/placeholder and no technical value.
- `server/src/repositories/user.repository.js`: `save` is a broken implementation that calls `User.save()` instead of saving the passed document. It could not be confirmed as referenced; the repository export should be removed or corrected after reference search.
- Multiple repositories export `save` helpers that do not appear to be referenced. Search confirmed these exports are not called by existing service code, but no test/build tooling exists to prove no dynamic use.
- `server/src/database/db.sql`: likely stale and unnecessary for runtime in the Mongoose application.
- `server/src/services/report.service.js`: XLSX is offered as an export format but explicitly throws “requires the exceljs library — install and wire it.”
- `server/src/config/index.js`: `bcryptSaltRounds`, `rateLimitWindowMs`, and `rateLimitMax` are defined, but only bcrypt rounds and limiter env values are not actually used as their names suggest. The concrete limiter values are hardcoded in middleware.

## 8. Testing and Reliability Gaps

- No `test`, `test:*`, or test framework script was found in `server/package.json`.
- No `*.test.js` or `*.spec.js` files were found in the inspected `server/` scope.
- It was not possible to execute a test suite because none exists.

### Required test scenarios

- Registration, duplicate email/username, password pre-save hashing, login with wrong/correct password, inactive users, and JWT expiry.
- Refresh-token reuse, concurrent refresh rotation, logout, logout-all, reset-token reuse, expired reset tokens, and email-verification replay.
- Ownership checks for every account, category, tag, budget, transaction, goal, contribution, recurring transaction, notification, report, and attachment.
- ID tampering across paired resources, especially account/category/tag IDs supplied in transaction requests.
- Cross-user attachment access and public download behavior.
- Transaction create/update/delete balance transitions for income, expense, pending, completed, failed, and cancelled statuses.
- Insufficient funds, duplicate transaction updates, account deactivate/activate behavior, and delete restrictions.
- Concurrent account creation at the limit and recurring/budget renewal at the same time.
- Attachment count race, file cleanup on partial upload failure, MIME spoofing, and maximum file/attachment limits.
- Report CSV/PDF generation and removal; XLSX should either be tested or removed from accepted formats.
- Recurring execution exactly once across retries and multiple worker instances.
- Budget periods, category spend, overlap, renewal, and alert de-duplication.
- Mongoose validation, CastError, duplicate-key, unknown-error, and production error-response behavior.

## 9. Prioritized Improvement Roadmap

### Phase 1 — Critical Security and Data Integrity

- [ ] **T1 — Make transaction balance updates status-aware and atomic**
  - **Priority:** P0
  - **Affected files:** `server/src/services/transaction.service.js`, `server/src/repositories/transaction.repository.js`, `server/src/repositories/account.repository.js`
  - **Reason:** Prevent pending/cancelled transactions from changing balances and prevent partial writes.
  - **Expected outcome:** Only completed transactions affect balances; create/update/delete operations are atomic.
  - **Dependencies:** None.
  - **Verification:** Integration tests for every status transition and forced-failure rollback.

- [ ] **T2 — Atomically consume password-reset and verification tokens**
  - **Priority:** P1
  - **Affected files:** `server/src/services/token.service.js`, `server/src/repositories/token.repository.js`
  - **Reason:** Prevent concurrent token replay.
  - **Expected outcome:** Exactly one password/reset/verification operation succeeds per token.
  - **Dependencies:** T5 tests.
  - **Verification:** Two concurrent reset requests with the same token and different passwords.

- [ ] **T3 — Atomically rotate refresh tokens**
  - **Priority:** P1
  - **Affected files:** `server/src/services/token.service.js`, `server/src/repositories/token.repository.js`
  - **Reason:** Prevent concurrent refresh reuse.
  - **Expected outcome:** One refresh request claims the old token and creates the replacement.
  - **Dependencies:** T5 tests.
  - **Verification:** Concurrent refresh requests using the same token.

- [ ] **T4 — Enforce authenticated and ownership-checked file downloads**
  - **Priority:** P1
  - **Affected files:** `server/src/app.js`, `server/src/services/file.service.js`, attachment/report/user controllers
  - **Reason:** Prevent unauthorized access to uploaded attachments and exported reports.
  - **Expected outcome:** Static paths do not expose private files; download APIs verify resource ownership.
  - **Dependencies:** None.
  - **Verification:** Cross-user attachment/report download tests and direct static URL tests.

### Phase 2 — Core Reliability

- [ ] **T5 — Add an integration-test harness and authentication fixtures**
  - **Priority:** P1
  - **Affected files:** `server/package.json` and new test files; test files are permitted because this task only created `improve.md`? **No implementation is allowed in this audit.** This item is a future test recommendation.
  - **Reason:** Establish executable coverage for security and financial invariants.
  - **Expected outcome:** Critical endpoint and service behaviors run in CI.
  - **Dependencies:** None.
  - **Verification:** Test command succeeds and report coverage for critical flows.

- [ ] **T6 — Fix account service asynchronous defects**
  - **Priority:** P1
  - **Affected file:** `server/src/services/account.service.js`
  - **Reason:** The limit and remove lookup are currently not based on resolved values.
  - **Expected outcome:** Account limit and missing-account behavior are correct.
  - **Dependencies:** T5 tests.
  - **Verification:** Unit/integration tests for 20th/21st account and deleting nonexistent/foreign accounts.

- [ ] **T7 — Fix forgot-password throttling**
  - **Priority:** P1
  - **Affected files:** `server/src/middlewares/rateLimiter.middleware.js`, `server/src/routes/auth.routes.js`
  - **Reason:** The limiter currently skips successful responses.
  - **Expected outcome:** Forgot-password requests are counted by IP and account where appropriate.
  - **Dependencies:** T5 tests.
  - **Verification:** Send repeated requests and confirm the limit is reached.

- [ ] **T8 — Protect unknown-error responses**
  - **Priority:** P1
  - **Affected file:** `server/src/middlewares/error.middleware.js`
  - **Reason:** Unexpected internal errors should not expose implementation messages.
  - **Expected outcome:** Generic production response and detailed server-side logs.
  - **Dependencies:** None.
  - **Verification:** Trigger an unknown error in test and inspect response/log behavior.

- [ ] **T9 — Make recurring execution exactly-once safe**
  - **Priority:** P1
  - **Affected files:** `server/src/services/recurringTransaction.service.js`, `server/src/repositories/recurringTransaction.repository.js`, `server/src/jobs/recurringTransaction.job.js`
  - **Reason:** Existing duplicate checks are application-level and not atomic.
  - **Expected outcome:** Multiple workers cannot execute the same occurrence twice.
  - **Dependencies:** T5 tests.
  - **Verification:** Run concurrent job executions for the same due template.

### Phase 3 — Performance

- [ ] **T10 — Optimize budget spending calculations**
  - **Priority:** P2
  - **Affected files:** `server/src/services/budget.service.js`, `server/src/services/report.service.js`, `server/src/repositories/transaction.repository.js`
  - **Reason:** Avoid one aggregation per active budget.
  - **Expected outcome:** Fewer database round trips and predictable report latency.
  - **Dependencies:** Baseline representative data and `explain()` measurements.
  - **Verification:** Compare query counts and response time before/after.

- [ ] **T11 — Benchmark transaction search and sorting**
  - **Priority:** P2
  - **Affected files:** `server/src/repositories/transaction.repository.js`, `server/src/models/Transaction.js`
  - **Reason:** Regex search and title/createdAt sorting can become expensive.
  - **Expected outcome:** Query plans use appropriate indexes and deep pagination is bounded.
  - **Dependencies:** Representative test data.
  - **Verification:** MongoDB `explain()` and load test for 100K+ transaction records.

- [ ] **T12 — Bound ranges and payloads**
  - **Priority:** P3
  - **Affected files:** Report and monthly-summary validation/repository/service files.
  - **Reason:** Very large ranges can increase memory and aggregation cost.
  - **Expected outcome:** Requests outside a documented range are rejected or chunked.
  - **Dependencies:** Product requirement for maximum report range.
  - **Verification:** Boundary tests and memory measurement.

### Phase 4 — Code Quality and Simplification

- [ ] **T13 — Remove duplicate auth logic and broken/unused exports**
  - **Priority:** P2
  - **Affected files:** `server/src/routes/auth.routes.js`, `server/src/services/auth.service.js`, repository exports
  - **Reason:** Duplicate settings/resend routes and low-value helpers reduce clarity.
  - **Expected outcome:** One resend route and no confirmed-unused exports.
  - **Dependencies:** Reference search and test coverage.
  - **Verification:** Search and route tests; no unrelated behavior change.

- [ ] **T14 — Unify BCrypt and rate-limit configuration**
  - **Priority:** P2
  - **Affected files:** `server/src/models/User.js`, `server/src/middlewares/rateLimiter.middleware.js`, `server/src/config/index.js`
  - **Reason:** Parsed configuration values must be used or removed.
  - **Expected outcome:** Environment settings affect the correct runtime mechanism.
  - **Dependencies:** T7.
  - **Verification:** Configuration tests and runtime limit tests.

- [ ] **T15 — Decide whether to implement XLSX or remove it**
  - **Priority:** P2
  - **Affected files:** `server/src/config/constants.js`, `server/src/validations/report.validation.js`, `server/src/services/report.service.js`
  - **Reason:** The API advertises a format that is known to fail.
  - **Expected outcome:** Accepted formats match implemented functionality.
  - **Dependencies:** None.
  - **Verification:** Create XLSX or reject XLSX consistently.

- [ ] **T16 — Replace or remove stale SQL schema**
  - **Priority:** P3
  - **Affected file:** `server/src/database/db.sql`
  - **Reason:** It describes MySQL tables for an application using MongoDB.
  - **Expected outcome:** Documentation does not mislead MongoDB maintainers.
  - **Dependencies:** Architectural decision.
  - **Verification:** Repository search confirms no runtime reference.

- [ ] **T17 — Replace the temporary logger**
  - **Priority:** P2
  - **Affected files:** `server/src/utils/logger.js`, database startup, error handler
  - **Reason:** Console-only logging lacks structured operations and redaction.
  - **Expected outcome:** Structured, environment-aware logs with no credential/token leakage.
  - **Dependencies:** Logging product requirements.
  - **Verification:** Log sampling and secret-redaction tests.

### Phase 5 — Testing and Final Verification

- [ ] **T18 — Establish test isolation and CI**
  - **Priority:** P1
  - **Affected files:** Backend package scripts/config and test directories
  - **Reason:** Financial and security behavior cannot be safely maintained without automated tests.
  - **Expected outcome:** Tests run on clean, isolated MongoDB instances without external side effects.
  - **Dependencies:** T5.
  - **Verification:** Repeatable test command and CI run.

- [ ] **T19 — Add cross-resource ownership coverage**
  - **Priority:** P1
  - **Affected files:** API routes/controllers/services
  - **Reason:** Prevent users from reading or modifying other users' data through manipulated IDs.
  - **Expected outcome:** Every protected resource rejects foreign IDs and identifiers.
  - **Dependencies:** T18.
  - **Verification:** Table-driven cross-user test matrix.

- [ ] **T20 — Perform final production-readiness verification**
  - **Priority:** P1
  - **Affected files:** Entire backend
  - **Reason:** Confirm security, integrity, performance, and test fixes together.
  - **Expected outcome:** No P0/P1 findings remain open and critical suites pass.
  - **Dependencies:** T1-T19.
  - **Verification:** Security review, integration suite, load smoke test, and post-deployment monitoring plan.

## 10. Final Recommendations

Improve first: transaction/balance atomicity, account limit/ownership defects, refresh/reset token replay prevention, authenticated file downloads, and the password-reset limiter.

Leave unchanged unless requirements change: the core route/controller/service/repository structure, integer-cent currency storage, Zod validation, and simple CRUD repository methods. These provide useful separation and do not justify a rewrite.

The backend is **moderately over-architected in parts**, especially in repetitive repository helpers and SQL/dead-code remnants, but not to the point that a rewrite is recommended. Simplify only after ownership and financial correctness are covered by tests.

### Verification limitations

- No backend test suite is present, so tests were not executed.
- No database was connected or changed.
- Runtime performance and concurrency behavior were assessed statically; no benchmark or `explain()` result was available.
- Dependency vulnerability status was not independently verified with an audit command.
- `client/` and `docs/` were not inspected.
