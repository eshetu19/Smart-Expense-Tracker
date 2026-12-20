# **Smart Personal Expense Tracker — Complete Implementation Roadmap**

We'll use a **backend-contract-first, feature-by-feature implementation strategy**. The goal is to complete authentication and the dashboard as one integrated foundation, then implement the remaining pages one at a time.

Every feature follows this lifecycle:

1. Inspect the existing backend implementation.
2. Verify endpoint, request schema, response schema, validation, and authorization.
3. Identify and fix backend defects.
4. Implement or correct the frontend API module.
5. Integrate the API with the React interface.
6. Implement loading, error, empty, success, and retry states where applicable.
7. Test normal cases, edge cases, security, and responsiveness.
8. Verify the feature end to end before moving forward.

# **Phase 1 — Authentication**



Priority 1

Foundation



## **1.1 Backend authentication audit and corrections**

- Inspect authentication routes and middleware.
- Inspect authentication controllers and services.
- Inspect token generation, rotation, expiration, and revocation.
- Inspect user registration and login validation.
- Inspect password hashing and comparison.
- Inspect refresh-token cookie configuration.
- Inspect CORS and credentials configuration.
- Remove duplicate user-settings initialization during registration.
- Remove duplicate resend-verification route.
- Verify refresh-token cookie compatibility between deployed frontend and backend.
- Verify refresh-token rotation and reuse handling.
- Verify logout and logout-all behavior.
- Verify that password reset revokes existing sessions.
- Verify account deactivation behavior.
- Verify generic forgot-password responses to avoid account enumeration.
- Verify authentication rate limits.

## **1.2 Axios client**

File: `client/src/api/axiosClient.js`

- Verify API base URL configuration.
- Configure request timeout.
- Configure `withCredentials`.
- Implement access-token attachment.
- Implement access-token storage in memory.
- Implement access-token clearing.
- Implement refresh-token request.
- Implement refresh-request deduplication.
- Implement automatic retry after an eligible 401 response.
- Prevent infinite refresh/retry loops.
- Exclude authentication endpoints from inappropriate automatic retries.
- Handle refresh failure and session expiration.
- Handle concurrent requests during token refresh.
- Handle network failures consistently.

## **1.3 Authentication API**

File: `client/src/api/auth.api.js`

- Register.
- Login.
- Logout.
- Logout from all devices.
- Refresh access token.
- Forgot password.
- Reset password.
- Verify email.
- Resend verification email.
- Verify request payloads against backend validation.
- Verify response extraction.
- Verify token lifecycle behavior.

## **1.4 User API**

File: `client/src/api/user.api.js`

- Get authenticated profile.
- Update profile.
- Change password.
- Verify profile response structure.
- Verify settings response structure.
- Verify authorization and validation.

## **1.5 Authentication context and session management**

File: `client/src/context/AuthContext.jsx`

- Initialize authentication state.
- Restore session after browser refresh.
- Load user profile and settings.
- Implement login through context.
- Implement registration through context.
- Implement logout through context.
- Handle expired sessions.
- Synchronize authentication state after profile updates.
- Handle profile-loading failures after successful authentication.
- Prevent stale asynchronous requests from updating state after unmount.

## **1.6 Authentication screens**

### **Login**

- Responsive login design.
- Form validation.
- Password visibility toggle.
- Backend login integration.
- AuthContext integration.
- Verify invalid credentials.
- Verify network failure.
- Verify expired session behavior.
- Verify intended post-login navigation.

### **Registration**

- Responsive registration design.
- Form validation.
- Password confirmation.
- Backend registration integration.
- AuthContext integration.
- Verify duplicate email.
- Verify duplicate username.
- Verify validation errors from backend.
- Verify registration when email delivery fails.

### **Forgot password**

- Inspect backend forgot-password contract.
- Implement form.
- Implement API integration.
- Handle generic success response.
- Handle validation and network errors.
- Test password-reset email workflow.

### **Reset password**

- Extract reset token from URL.
- Implement new-password form.
- Implement password confirmation.
- Implement API integration.
- Handle expired and invalid tokens.
- Verify old sessions are revoked.
- Test login with the new password.

### **Email verification**

- Inspect verification contract.
- Implement verification page.
- Extract verification token from URL.
- Integrate verification API.
- Implement resend verification.
- Handle expired and invalid tokens.
- Display verified/unverified status.
- Test complete email verification workflow.

## **1.7 Route and session behavior**

- Protected route implementation.
- Dashboard protection.
- Logout navigation and session clearing.
- Verify unauthenticated access to every protected route.
- Verify session restoration on refresh.
- Verify expired-token handling.
- Verify multiple-tab behavior.
- Verify authenticated users navigating to login/register.
- Decide whether a guest-route guard is actually necessary.

**Phase 1 exit criteria:** Registration, login, email verification, password recovery, session restoration, protected access, and logout work against the deployed backend.

# **Phase 2 — Dashboard**



Priority 2

Foundation



## **2.1 Backend dashboard audit**

- Inspect report routes.
- Inspect report controllers.
- Inspect report services.
- Inspect report repositories.
- Inspect account and transaction models.
- Verify date-range calculations.
- Verify user-level data isolation.
- Verify aggregation accuracy.
- Verify currency handling.
- Verify empty-data behavior.
- Verify all dashboard response contracts.

## **2.2 Backend financial correctness corrections**

Critical

- Correct cross-currency income aggregation.
- Correct cross-currency expense aggregation.
- Correct monthly summary aggregation.
- Correct category breakdown aggregation.
- Correct budget performance calculations where currencies differ.
- Correct savings progress calculations where currencies differ.
- Define currency grouping in report responses.
- Ensure account balances are not combined across incompatible currencies.
- Verify all monetary calculations use integer cents.
- Add regression tests for multi-currency accounts and transactions.
- Add tests for users with no transactions.
- Add tests for users with multiple currencies.

## **2.3 Dashboard API**

Files:

- `client/src/api/dashboard.api.js`
- `client/src/api/report.api.js`
- `client/src/api/account.api.js`

### **Dashboard API**

- Get dashboard summary.
- Get monthly summary.
- Get budget performance.
- Get savings progress.
- Get category breakdown.
- Verify date and period parameters.
- Verify response data extraction.
- Remove duplicate reporting methods.

### **Account API**

- Get all accounts.
- Verify account response structure.
- Verify balance and currency fields.
- Verify inactive-account behavior.

## **2.4 Dashboard frontend integration**

File: `client/src/pages/Dashboard.jsx`

### **Dashboard summary**

- Integrate income.
- Integrate expenses.
- Integrate net balance.
- Handle currency-specific totals.
- Handle loading and errors.

### **Dashboard widgets**

- Integrate `StatCard.jsx`.
- Integrate `IncomeExpenseChart.jsx`.
- Integrate `SpendingInsight.jsx`.
- Integrate `RecentTransactions.jsx`.
- Integrate `BudgetProgressWidget.jsx`.
- Integrate `SavingsGoalWidget.jsx`.

### **Dashboard behavior**

- Independent loading states for dashboard sections.
- Independent error states.
- Empty states.
- Retry failed requests.
- Cancel obsolete requests on unmount.
- Handle partial API failures.
- Handle users without accounts.
- Handle users without transactions.
- Handle users with multiple currencies.
- Verify desktop layout.
- Verify mobile layout.
- Verify financial values and calculations against backend data.

## **2.5 Dashboard end-to-end testing**

- Register a new account.
- Create an account.
- Create income transaction.
- Create expense transaction.
- Verify account balances.
- Verify dashboard summary.
- Verify chart.
- Verify category breakdown.
- Verify recent transactions.
- Verify budget and savings widgets.
- Refresh browser and verify session.
- Log out and verify dashboard access is blocked.

**Phase 2 exit criteria:** Every dashboard component displays accurate data from the backend, with correct currency treatment and reliable error handling.

# **Phase 3 — Transactions**

Priority 3

## **3.1 Backend audit**

- Inspect transaction routes.
- Inspect transaction controllers.
- Inspect transaction services.
- Inspect transaction repositories.
- Inspect transaction validation.
- Verify income, expense, and transfer behavior.
- Verify account balance updates.
- Verify transaction status handling.
- Verify pagination and filtering.
- Verify sorting.
- Verify ownership and authorization.
- Verify transaction deletion and updates.

## **3.2 Transaction API**

File: `client/src/api/transaction.api.js`

- Get transactions.
- Get transaction by ID.
- Create transaction.
- Update transaction.
- Delete transaction.
- Verify query parameters.
- Verify pagination response.
- Verify request payloads.
- Verify response extraction.

## **3.3 Transaction page**

- Transaction list.
- Search.
- Filtering by transaction type.
- Filtering by account.
- Filtering by category.
- Filtering by date range.
- Sorting.
- Pagination.
- Create transaction form.
- Edit transaction form.
- Delete confirmation.
- Empty state.
- Loading state.
- Error state.
- Responsive behavior.

## **3.4 Transaction testing**

- Create income.
- Create expense.
- Create transfer.
- Update transaction.
- Delete transaction.
- Verify balance updates.
- Verify invalid account handling.
- Verify currency consistency.
- Verify unauthorized access is rejected.

# **Phase 4 — Accounts**

## **4.1 Backend audit**

- Inspect account routes.
- Inspect account controller.
- Inspect account service.
- Inspect account repository.
- Inspect account validation.
- Verify account types.
- Verify opening and current balance calculations.
- Verify account deletion/deactivation rules.
- Verify transaction relationships.

## **4.2 Account API**

File: `client/src/api/account.api.js`

- Get accounts.
- Get account by ID.
- Create account.
- Update account.
- Delete or deactivate account.
- Verify balance fields.
- Verify currency fields.

## **4.3 Accounts page**

- Account overview.
- Account cards.
- Account details.
- Create account form.
- Edit account form.
- Delete/deactivate confirmation.
- Balance display.
- Currency display.
- Loading, error, and empty states.
- Responsive behavior.

## **4.4 Testing**

- Create different account types.
- Create accounts in different currencies.
- Update account.
- Verify balance changes from transactions.
- Deactivate account.
- Verify transaction restrictions.

# **Phase 5 — Budgets**

## **5.1 Backend audit**

- Inspect budget routes.
- Inspect budget controllers.
- Inspect budget services.
- Inspect budget repositories.
- Inspect budget validation.
- Verify budget-period calculations.
- Verify category relationships.
- Verify spending calculations.
- Verify budget currency handling.
- Verify budget status.

## **5.2 Budget API**

File: `client/src/api/budget.api.js`

- Get budgets.
- Get budget by ID.
- Create budget.
- Update budget.
- Delete budget.
- Verify filtering and pagination.
- Verify response structure.

## **5.3 Budgets page**

- Budget overview.
- Budget cards.
- Spending progress.
- Create budget.
- Edit budget.
- Delete budget.
- Budget-period selection.
- Category selection.
- Budget alerts/status.
- Empty, loading, and error states.
- Responsive behavior.

## **5.4 Testing**

- Create budget.
- Update budget.
- Delete budget.
- Verify spending calculations.
- Verify period boundaries.
- Verify currency handling.
- Verify budget progress after new transactions.

# **Phase 6 — Savings Goals**

## **6.1 Backend audit**

- Inspect savings-goal routes.
- Inspect controller and service.
- Inspect repository.
- Inspect validation.
- Verify target amount calculations.
- Verify contribution behavior.
- Verify completion status.
- Verify currency handling.

## **6.2 Savings Goal API**

File: `client/src/api/savingsGoal.api.js`

- Get goals.
- Get goal by ID.
- Create goal.
- Update goal.
- Delete goal.
- Add contribution.
- Verify response contracts.

## **6.3 Savings goals page**

- Goal overview.
- Goal cards.
- Progress indicators.
- Create goal form.
- Edit goal.
- Add contribution.
- Delete goal.
- Completion state.
- Empty, loading, and error states.
- Responsive behavior.

## **6.4 Testing**

- Create goal.
- Update goal.
- Add contribution.
- Verify progress.
- Complete goal.
- Verify currency behavior.

# **Phase 7 — Categories and Tags**

## **7.1 Category backend audit**

- Inspect category routes.
- Inspect controllers and services.
- Inspect validation.
- Verify default categories.
- Verify custom categories.
- Verify category ownership.
- Verify deletion restrictions.

## **7.2 Category API**

File: `client/src/api/category.api.js`

- Get categories.
- Get category by ID.
- Create category.
- Update category.
- Delete category.

## **7.3 Tags backend and API**

File: `client/src/api/tag.api.js`

- Inspect tag routes.
- Inspect tag controllers and services.
- Verify tag validation.
- Get tags.
- Create tag.
- Update tag.
- Delete tag.
- Verify transaction-tag relationships.

## **7.4 Categories and tags page**

- Category list.
- Category creation.
- Category editing.
- Category deletion.
- Tag list.
- Tag creation.
- Tag editing.
- Tag deletion.
- Search and filtering.
- Empty, loading, and error states.
- Responsive behavior.

# **Phase 8 — Recurring Transactions**

## **8.1 Backend audit**

- Inspect recurring transaction routes.
- Inspect controller and service.
- Inspect model and repository.
- Inspect validation.
- Verify frequency options.
- Verify start and end dates.
- Verify next execution date.
- Verify automatic transaction generation.
- Verify duplicate prevention.
- Verify pause/resume behavior.

## **8.2 API**

File: `client/src/api/recurringTransaction.api.js`

- Get recurring transactions.
- Get recurring transaction by ID.
- Create recurring transaction.
- Update recurring transaction.
- Delete recurring transaction.
- Pause/resume if supported.
- Verify API contracts.

## **8.3 Frontend page**

- Recurring transaction list.
- Create recurring transaction.
- Edit recurring transaction.
- Delete confirmation.
- Frequency selector.
- Start/end date selector.
- Status indicator.
- Empty, loading, and error states.
- Responsive behavior.

## **8.4 Testing**

- Create recurring expense.
- Create recurring income.
- Update recurrence.
- Pause/resume.
- Verify execution behavior.
- Verify duplicate prevention.

# **Phase 9 — Notifications**

## **9.1 Backend audit**

- Inspect notification routes.
- Inspect controllers and services.
- Inspect notification model.
- Verify read/unread behavior.
- Verify pagination.
- Verify notification generation.
- Verify ownership.

## **9.2 Notification API**

File: `client/src/api/notification.api.js`

- Get notifications.
- Get unread count.
- Mark notification as read.
- Mark all as read.
- Delete notification.
- Verify pagination.

## **9.3 Frontend integration**

- Notification list.
- Notification dropdown.
- Unread badge.
- Mark as read.
- Mark all as read.
- Delete notification.
- Empty, loading, and error states.
- Responsive behavior.

# **Phase 10 — Reports and Analytics**

## **10.1 Backend audit**

- Inspect all report endpoints.
- Inspect report calculations.
- Verify date ranges.
- Verify monthly/yearly aggregation.
- Verify category breakdown.
- Verify income/expense trends.
- Verify currency separation.
- Verify pagination where applicable.
- Verify data accuracy.

## **10.2 Report API**

File: `client/src/api/report.api.js`

- Dashboard summary.
- Monthly summary.
- Category breakdown.
- Budget performance.
- Savings progress.
- Any additional supported reports.
- Remove duplicate methods shared with `dashboard.api.js`.

## **10.3 Analytics page**

- Date-range filters.
- Income and expense analytics.
- Monthly trends.
- Category analysis.
- Budget analysis.
- Savings analysis.
- Currency-specific views.
- Empty, loading, and error states.
- Responsive charts.

## **10.4 Reports page**

- Report overview.
- Report filters.
- Report tables.
- Export options if supported by backend.
- Print/export behavior.
- Empty, loading, and error states.
- Responsive behavior.

# **Phase 11 — Settings and Profile**

## **11.1 Backend audit**

- Inspect user profile endpoints.
- Inspect user settings endpoints.
- Verify profile updates.
- Verify password changes.
- Verify currency preferences.
- Verify timezone and locale settings.
- Verify notification preferences.
- Verify validation and authorization.

## **11.2 API**

- Finalize `user.api.js`.
- Implement settings API methods in the appropriate API module.
- Verify all request and response contracts.

## **11.3 Frontend**

- Profile information.
- Edit profile.
- Change password.
- Default currency.
- Regional preferences.
- Notification settings.
- Save/cancel behavior.
- Validation and feedback.
- Responsive behavior.

# **Phase 12 — Production Readiness**

This phase runs after the feature implementations are integrated.

## **12.1 Security**

- Verify authentication and authorization.
- Verify ownership checks.
- Verify token expiration and refresh.
- Verify XSS-sensitive rendering.
- Verify input validation.
- Verify CORS and cookie security.
- Verify rate limits.
- Verify sensitive data is not exposed in logs or API responses.

## **12.2 Reliability**

- Consistent API error handling.
- Consistent loading states.
- Retry behavior where appropriate.
- Request cancellation.
- Race-condition handling.
- Empty-data handling.
- Offline/network failure handling.

## **12.3 Quality assurance**

- Backend unit tests.
- Backend integration tests.
- Frontend component tests.
- API integration tests.
- Authentication end-to-end tests.
- Dashboard end-to-end tests.
- Cross-page navigation tests.
- Desktop responsiveness.
- Mobile responsiveness.
- Browser refresh/session tests.

## **12.4 Deployment**

- Verify production environment variables.
- Verify frontend API URL.
- Verify backend client URL.
- Verify CORS origins.
- Verify cookie behavior in production.
- Verify email delivery.
- Verify database indexes.
- Verify deployment logs.
- Perform production smoke tests.

# **Immediate execution queue**

We will not jump between phases. This is the order of the next concrete tasks.

**Current milestone: Authentication + Dashboard**

In progress

0 of 16 tasks checked

0%

1\. Fix duplicate settings initialization in registration

2\. Remove duplicate resend-verification route

3\. Verify production refresh-cookie and CORS configuration

4\. Finalize axiosClient.js

5\. Finalize auth.api.js

6\. Implement user.api.js

7\. Complete AuthContext session lifecycle

8\. Complete forgot-password and reset-password

9\. Complete email verification

10\. Run complete authentication integration tests

11\. Audit dashboard report calculations

12\. Fix currency-aware backend aggregation

13\. Finalize dashboard.api.js and report.api.js

14\. Finalize account.api.js

15\. Integrate and test every dashboard widget

16\. Run complete authentication-to-dashboard E2E tests

*The checklist above is a working tracker for this conversation; your repository and actual test results remain the source of truth.*

## **Working rules for the entire project**

1. Only inspect `main` on GitHub.
2. Repository inspection is read-only. You make all file changes and commits.
3. No implementation based on assumed API contracts.
4. No unnecessary files or architecture.
5. No comments inside code.
6. Preserve existing UI and design-system decisions unless a verified requirement demands a change.
7. Every task includes its purpose, complete implementation, and verification checklist.
8. Do not start the next feature until the current feature passes its tests.
9. Fix backend defects when discovered rather than hiding them with frontend workarounds.
10. Treat financial calculations, data integrity, authentication, and authorization as production-critical.

**Our first task is 1.1: fix the registration service's duplicate settings initialization.** We will inspect its surrounding implementation and tests before changing anything.