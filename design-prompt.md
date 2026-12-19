# PART ONE — PROJECT DESIGN ANALYSIS

## 1. Project understanding

Smart Personal Expense Tracker is a personal-finance application for individuals who need to record and understand income, spending, account balances, budgets, savings goals, and recurring obligations. The primary product journeys are:

1. Register or sign in.
2. Configure accounts, categories, tags, and preferences.
3. Add income or expenses and, optionally, receipts.
4. Review balances and recent transactions.
5. Monitor category budgets and savings goals.
6. Review analytics and generate reports or exports.
7. Manage notifications and account security.

The repository is an Express/MongoDB backend with a React/Vite client. The current frontend source is not the implemented finance application: it primarily contains basic pages and two shared components. The design-system and backend are substantially more complete than the visible frontend.

## 2. Design system summary

### Visual direction

- Personality: trustworthy, calm, financial, practical, and restrained.
- Aesthetic: light neutral surfaces, navy structural controls, emerald for income/savings, coral for expenses, and amber for warnings.
- Typography: Poppins, with Arial/sans-serif fallback.
- Density: moderate; financial values and headings receive the strongest emphasis.
- Shape: mostly 8px controls and 12px cards, with 16px dialogs.
- Shadows: intentionally light; cards use no shadow in the component token definition.
- Theme: documented light and dark themes use the same semantic token structure.

### Actual tokens

- Navy 950 `#101C2C`, Navy 900 `#142D4E`, Navy 800 `#1B2B40`, Navy 700 `#243D59`, Navy 600 `#315273`
- Emerald 600 `#16A36A`, Emerald 700 `#108B58`, Emerald 50 `#F0FBF4`
- Coral 500 `#E45B64`, Coral 600 `#DD5661`, Coral 50 `#FEF3F4`
- Amber 700 `#C47A15`, Amber 50 `#FEF9EF`
- Neutral 950 `#111827`, Neutral 600 `#64748B`, Neutral 50 `#F7F9FC`, Neutral 0 `#FFFFFF`
- Primary brand: Navy 900 `#142D4E`; hover Navy 800 `#1B2B40`; active Navy 700 `#243D59`
- Canvas: Neutral 50 `#F7F9FC`; surface: Neutral 0 `#FFFFFF`; surface secondary: Neutral 100 `#E9EDF2`
- Primary text: Neutral 950 `#111827`; secondary text: Neutral 600 `#64748B`
- Borders: default Neutral 200 `#DCE2E9`, subtle Neutral 100 `#E9EDF2`, strong Neutral 300 `#C3CBD5`
- Semantic: success Emerald 600, warning Amber 700, error Coral 600, info Navy 600

Typography sizes range from 12px caption to 32px display. Financial values use 32px/700 for balances, 24px/600 for large values, 18px/600 for medium values, and tabular numerals.

Spacing includes 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, and 80px. Page padding is 16px mobile, 24px tablet, and 32px desktop. Component defaults include 40px medium buttons, 44px medium inputs, 12px card radius, 8px control radius, and 16px dialog radius.

### Component conventions

- Buttons: low decoration, 32/40/48px heights, medium weight labels, subtle 8px radius.
- Inputs: 36/44/48px heights, 8px radius, thin borders, labels outside controls.
- Cards: 20px default padding, 12px radius, no card shadow.
- Badges: 9999px pill radius, 12px medium text.
- Dialog/drawer: restrained overlays, 24px padding, large elevation.
- Tables: semantic headers, aligned right financial values, restrained dividers, hover states.
- Progress: used for budgets and goals with explicit labels and non-color-only status.
- Feedback: separate skeleton, empty, error, alert, toast, tooltip, and confirmation patterns.

### Responsive conventions

- Mobile: 0px; page padding 16px.
- Tablet: 768px; 24px page padding.
- Desktop: 1024px; 32px page padding.
- Wide: 1280px; max 1440px container.
- Desktop uses an expanded sidebar, collapsing or becoming a drawer/bottom navigation at narrow widths.
- Tables become structured cards or preserve only essential columns on mobile.

## 3. Screen inventory

### Existing documented screens

1. Dashboard
2. Transactions
3. Analytics
4. Budgets
5. Savings goals
6. Settings, as a primary sidebar destination

These six are supported by wireframes or design patterns. The inventory markdown itself contains no populated screen list.

### Missing but required by backend

1. Login
2. Registration
3. Forgot password
4. Reset password
5. Email verification
6. Resend verification
7. Profile
8. Change password
9. Account list
10. Account create/edit/detail
11. Category list/create/edit
12. Tag list/create/edit
13. Transaction create/edit/detail
14. Recurring transaction list/create/edit/detail
15. Savings goal detail/create/edit
16. Savings contribution workflow
17. Notification center/detail
18. Report dashboard/export history
19. Report export request/detail

Optional or unsupported:

- Bank transaction transfer UI is not supported by account routes.
- Receipt scanning is not implemented; there is only file attachment support.
- Smart AI prediction, unusual-spending detection, personalized recommendations, and financial-health scoring are not implemented by verified backend modules.
- Backup/restore, print report, and premium UI concepts are product documentation only unless backed by routes.

## 4. Screen-to-backend mapping

### Authentication

- Login: `POST /api/v1/auth/login`; fields `email`, `password`, optional `deviceInfo.deviceName`.
- Registration: `POST /api/v1/auth/register`; fields `username`, `email`, `password`, `firstName`, `lastName`, optional `phoneNumber`.
- Forgot password: `POST /api/v1/auth/forgot-password`; field `email`.
- Reset password: `POST /api/v1/auth/reset-password`; fields `token`, `newPassword`.
- Email verification: `POST /api/v1/auth/verify-email`; field `token`.
- Resend verification: authenticated `POST /api/v1/auth/resend-verification-email`.
- Logout current device: authenticated `POST /api/v1/auth/logout`, optional `refreshToken`.
- Logout all devices: authenticated `POST /api/v1/auth/logout-all`.
- Refresh token: `POST /api/v1/auth/refresh`, with `refreshToken`.
- Password change: authenticated `PATCH /api/v1/users/password`.

Password validation differs from older documentation: the implemented login password is not complexity checked; registration and reset require 8–100 characters rather than 12-character-strength requirements.

### Profile and settings

- `GET /api/v1/users/profile`
- `PATCH /api/v1/users/profile`
- `PUT /api/v1/users/profile-picture`
- `DELETE /api/v1/users/account`
- `GET/PATCH /api/v1/users/settings`
- `POST /api/v1/users/settings/reset`

Settings fields include preferred currency, language, timezone, date/time format, theme, default account, default transaction type, default export format, first day of week, budget alert percentage, quiet hours, and notification toggles.

### Accounts

- `GET /api/v1/accounts`
- `POST /api/v1/accounts`
- `GET /api/v1/accounts/:id`
- `PATCH /api/v1/accounts/:id`
- `DELETE /api/v1/accounts/:id`
- `POST /api/v1/accounts/:id/deactivate`
- `POST /api/v1/accounts/:id/activate`

Create fields: `name`, `accountType`, optional `openingBalanceCents`, `currency`, `color`, `icon`. Account types are `CASH`, `BANK`, `MOBILE_MONEY`, `SAVINGS`, and `OTHER`. Opening balance is in integer cents and defaults to zero. Maximum accounts per user is 20.

### Categories and tags

- Categories: standard list/create/get/update/delete plus activate/deactivate.
- Tags: standard list/create/get/update/delete.
- Category fields: `name`, `transactionType`, optional `icon`, `color`.
- Tag fields: `name`, optional `color`.
- Maximum 100 custom categories, 10 tags per transaction.

### Transactions

- `GET /api/v1/transactions`
- `POST /api/v1/transactions`
- `GET /api/v1/transactions/recent`
- `GET /api/v1/transactions/by-date-range`
- `GET /api/v1/transactions/by-account/:accountId`
- `GET /api/v1/transactions/by-category/:categoryId`
- `GET/PATCH/DELETE /api/v1/transactions/:id`

Create fields: `transactionType`, `amountCents`, `title`, `categoryId`, account reference, `transactionDate`, optional `description`, `status`, `paymentMethod`, `referenceNumber`, `location`, and `tags`.

Expense requires `fromAccount` and forbids `toAccount`. Income requires `toAccount` and forbids `fromAccount`. Amount is integer cents, positive, and at most 1,000,000,000 cents. Status values are `PENDING`, `COMPLETED`, `FAILED`, and `CANCELLED`. Default status is `COMPLETED`.

Attachment endpoints: `POST/GET /api/v1/transactions/:transactionId/attachments`; `DELETE /api/v1/attachments/:id`. Accept JPEG, PNG, WebP, or PDF, maximum 5MB each and 5 attachments.

### Budgets

- `GET /api/v1/budgets`
- `POST /api/v1/budgets`
- `GET /api/v1/budgets/active`
- `GET /api/v1/budgets/:id`
- `GET /api/v1/budgets/:id/progress`
- `PATCH /api/v1/budgets/:id`
- `POST /api/v1/budgets/:id/deactivate`
- `DELETE /api/v1/budgets/:id`

Verified fields include `name`, `categoryId`, `amountCents`, `period`, `startDate`, `endDate`, `alertPercentage`, and optional `isActive`. Period values are `DAILY`, `WEEKLY`, `MONTHLY`, and `YEARLY`. Maximum budgets is 50.

### Savings goals and contributions

- `GET/POST /api/v1/savings-goals`
- `GET/PATCH/DELETE /api/v1/savings-goals/:id`
- `PATCH /api/v1/savings-goals/:id/status`
- `GET /api/v1/savings-goals/:goalId/contributions`
- Contribution routes exist under `/api/v1/contributions`

Goal fields include `name`, optional `description`, `targetAmountCents`, optional `targetDate`, `priority`, `icon`, `color`, and account reference. Status values are `ACTIVE`, `COMPLETED`, `PAUSED`, and `CANCELLED`. Priority values are `LOW`, `MEDIUM`, and `HIGH`.

### Recurring transactions

- Standard list/create/get/update/delete routes.
- Pause: `POST /api/v1/recurring-transactions/:id/pause`
- Resume: `POST /api/v1/recurring-transactions/:id/resume`

Fields include title, description, transaction type, amount cents, category, account, frequency, start date, optional end date, and active state. Frequency uses `DAILY`, `WEEKLY`, `MONTHLY`, or `YEARLY`.

### Reports and analytics

- Dashboard: `GET /api/v1/reports/dashboard`
- Income versus expense: `GET /api/v1/reports/income-expense`
- Category breakdown: `GET /api/v1/reports/category-breakdown`
- Account summary: `GET /api/v1/reports/account-summary/:accountId`
- Monthly summary: `GET /api/v1/reports/monthly-summary`
- Cash flow: `GET /api/v1/reports/cash-flow`
- Budget performance: `GET /api/v1/reports/budget-performance`
- Savings progress: `GET /api/v1/reports/savings-progress`
- Report export request/list/detail/delete endpoints exist.

Exports support `PDF`, `CSV`, and `XLSX`. Report types include category breakdown, savings progress, monthly summary, cash flow, and account balance.

### Notifications

- List, unread list, unread count, mark one/all read, and delete read/all/one routes are implemented.
- Notification types include budget alert/exceeded, goal reached/milestone, recurring due/failed, low account, weekly/monthly summary, and system.

## 5. Existing UX strengths

- Clear separation of income and expenses using emerald/coral semantics.
- Strong, accessible financial hierarchy in stat cards and dashboards.
- Consistent Poppins typography and restrained neutral surfaces.
- Progressive transaction form patterns and dedicated empty/loading/error guidance.
- Table and mobile-card strategies are already specified.
- Verified backend ownership and account constraints prevent cross-user and invalid account operations.

## 6. Mandatory corrections and important recommendations

# CORRECTION: The registration UI must not use the 12-character or mixed-character password rules shown in older documentation. Use the implemented 8–100-character rule and clearly label any additional product password guidance as optional UI policy.

# CORRECTION: Login is implemented with email and password; do not present username login as a required field unless that UI behavior is separately added to the backend.

# MISSING SCREEN: Include complete login, registration, forgot-password, reset-password, email-verification, and resend-verification states. The backend supports these flows and the authentication pattern is incomplete without them.

# BACKEND CONSTRAINT: Transaction status must be shown as PENDING, COMPLETED, FAILED, or CANCELLED. Do not imply that only completed transactions are “posted” unless balance behavior is reconciled in the backend.

# CORRECTION: The current transaction service applies balance changes regardless of transaction status. Stitch must not advertise status-dependent balance behavior unless the backend is corrected; alternatively label account projections without promising that PENDING status has no balance effect.

# BACKEND CONSTRAINT: Expense transactions require a source account and must not have a destination account. Income transactions require a destination account and must not have a source account. The form must switch account fields dynamically.

# BACKEND CONSTRAINT: The list of verified account types is CASH, BANK, MOBILE_MONEY, SAVINGS, and OTHER. Do not add bank transfer as an account action.

# CORRECTION: Expense form amount entry must convert the displayed major currency value to integer cents before submission. Do not submit decimal values as `amountCents`.

# BACKEND CONSTRAINT: Attachments accept JPEG, PNG, WebP, and PDF only, at 5MB per file and up to 5 files. Profile pictures accept JPEG, PNG, and WebP.

# MISSING SCREEN: Add account, category, tag, recurring-transaction, notification, report, profile, and settings screens so the complete backend workflow is visible.

# UX IMPROVEMENT: Use grouped navigation for Dashboard, Transactions, Analytics, Budgets, Goals, Recurring, Accounts, Categories/Tags, Notifications, Reports, and Settings while avoiding navigation to unsupported smart-AI or backup features.

# RESPONSIVE DESIGN: Mobile must use bottom navigation or a compact drawer and a one-column layout. Transaction tables must become grouped cards; forms must use single-column fields and sticky/accessible submit actions.

# DESIGN SYSTEM GAP: The wireframes and design system use a pale gray canvas, white cards, navy navigation, and restrained status colors. Do not introduce a high-saturation financial-app style or replace Poppins.

# UX IMPROVEMENT: Distinguish no records, no filter matches, loading, partial section failure, and general error states everywhere.

## 7. Backend limitations affecting design

- No account-transfer endpoint is implemented, so do not design or label transfers.
- The auth route set has no `/me` endpoint; profile data uses `/api/v1/users/profile`.
- The frontend source does not yet implement the designed application.
- Smart-features and investment UI shown in older product text are not verified backend capabilities.
- Report generation is asynchronous/status-based in the model, so UI must support pending, processing, completed, and failed states.
- Backup/restore and print workflows lack verified routes.

# PART TWO — GOOGLE STITCH AI MASTER PROMPT

Create polished, implementation-aware UI designs for the **Smart Personal Expense Tracker**. Preserve the existing design system and wireframes rather than inventing a new brand.

## A. Product context

Design a calm, trustworthy personal-finance dashboard for adults who want to manage income, expenses, accounts, budgets, savings goals, recurring transactions, reports, and notifications. Core journeys:

- A new user creates an account, verifies email, and signs in.
- An existing user opens a concise financial overview.
- The user adds income or an expense, chooses the correct account, category, date, status, tags, and optional receipt attachments.
- The user reviews and filters transaction history.
- The user creates or monitors accounts, categories, tags, budgets, and savings goals.
- The user reviews analytics and generates a PDF, CSV, or XLSX report.
- The user manages profile, preferences, notification settings, security, and sessions.

Use realistic data and realistic financial terminology. Do not claim bank integrations, receipt OCR, AI financial advice, investment recommendations, or backup/restore unless explicitly shown as future/unsupported.

## B. Design direction

- Primary: Navy 900 `#142D4E`; hover Navy 800 `#1B2B40`; active Navy 700 `#243D59`.
- Canvas: Neutral 50 `#F7F9FC`; surface: White `#FFFFFF`; secondary surface: Neutral 100 `#E9EDF2`.
- Primary text: Neutral 950 `#111827`; secondary text: Neutral 600 `#64748B`; tertiary text: Neutral 500 `#78869A`.
- Income/savings: Emerald 600/700 `#16A36A` / `#108B58`; use Emerald 50 `#F0FBF4` for positive subtles.
- Expenses/errors: Coral 500/600 `#E45B64` / `#DD5661`; use Coral 50 `#FEF3F4`.
- Warning: Amber 700 `#C47A15`; subtle Amber 50 `#FEF9EF`.
- Borders: Neutral 200 default, Neutral 100 subtle, Neutral 300 strong.
- Font: Poppins with Arial fallback.
- Sizes: caption 12, label 13, body 14, body-large 16, heading-4 18, heading-3 20, heading-2 24, heading-1 28, display 32.
- Use 400 regular, 500 medium, 600 semibold, and 700 bold weights.
- Use tabular numerals for all financial values.
- Use 4/8/12/16/20/24/32/40/48/64/80px spacing.
- Cards: 12px radius, 20px padding, thin border, no strong shadow.
- Inputs/buttons: 8px radius. Buttons 32/40/48px high. Inputs 36/44/48px high.
- Dialog: 16px radius, 24px padding, restrained large shadow.
- The dark theme uses Navy 950 canvas, Navy 800 surfaces, Navy 900 secondary surfaces, Neutral 50 primary text, and Navy 700 borders.

Maintain accessibility: WCAG-AA text contrast, visible focus, visible labels, non-color-only status, semantic headings, keyboard-operable controls, accessible chart summaries, and no clipped financial values.

## C. Desktop application layout

- Use a fixed or collapsible left sidebar, white surface, logo/app name, primary navigation, secondary settings/profile, and bottom logout.
- Main destinations: Dashboard, Transactions, Analytics, Budgets, Goals, Recurring, Accounts, Categories/Tags, Reports, Notifications, Settings.
- Use a 32px desktop page padding and the main content area as a flexible region.
- Use a top header for current page title, notification bell with unread indicator, and user profile/menu.
- Use a 1440px-wide maximum layout on wide screens.
- Dashboard: balance/overview cards, income versus expense chart, budget health, savings summary, recent transactions, spending insight, and quick expense/income actions.
- Tables: use clear headers, restrained row borders, right-aligned amounts, status badges, and row overflow actions.
- Open create/edit flows in right drawers or dialogs of appropriate size. Keep confirmation dialogs compact.
- Use pagination, default 20 items, and a maximum page size of 100.

## D. Mobile layout

- Use 16px page padding and a compact top bar.
- Replace the desktop sidebar with a bottom navigation or accessible navigation drawer. Priority bottom items: Dashboard, Transactions, Add, Analytics, More.
- Stack summary cards one column or use a concise horizontal card carousel without hiding labels.
- Use a large central or top “Add transaction” action.
- Transaction entries become date-grouped cards with merchant/title, category, account, status, and amount visible.
- Filters open in a bottom sheet or full-width drawer with individually removable chips.
- Forms use one column, 44–48px controls, visible labels, input types appropriate to data, and sticky primary actions.
- Charts use horizontal scrolling only if necessary or simplified responsive SVG. Always include text summaries.
- Dialogs become bottom sheets or full-screen flows on the smallest screens.
- Keep touch targets at least 44px and prevent footer or keyboard overlays from hiding submit actions.

## E. Screen-by-screen specifications

### 1. Login

Purpose: authenticate with email and password. Layout: centered 420–480px form on neutral canvas with brand and concise description.

Fields: Email, password, optional password visibility. Primary: Sign in. Secondary: Create account and Forgot password.

Validation: valid email and non-empty password. Show inline field errors and a neutral form-level authentication error. Prevent duplicate submissions. Preserve entered email after recoverable failure.

States: loading, invalid credentials, network/server error, success redirect. Mobile: single-column and full-width primary button.

### 2. Registration

Purpose: create a personal account.

Fields: first name, last name, username, email, password, optional phone number.

Validation: first/last name 1–100 characters, username 3–50 characters and letters/numbers/underscores, email valid and max 255 characters, password 8–100 characters, phone format `+[digits]` or digits/spaces/hyphen/parentheses.

Show password guidance close to the password field. Primary: Create account. Secondary: Sign in. Next step: verify email. States: duplicate email/username, validation, loading, success, server error.

### 3. Forgot password

Email field with neutral “if an account exists” success confirmation. Primary send reset link. Secondary back to login.

### 4. Reset password

Use a token-aware view. Fields: new password and confirm password if the frontend adds local matching validation. Show 8–100-character requirement. Success state with login action; invalid/expired token state with recovery action.

### 5. Email verification

Support code/link landing state according to the token from the URL, resend action, success, invalid token, expired token, and resend feedback. Do not expose whether an account exists during sensitive flows.

### 6. Dashboard

Purpose: immediate financial overview.

Main layout: greeting/page title, reporting-period control, balance card, income and expense cards, income-versus-expense chart, budget health, savings goal summary, recent transactions, spending insight, and add-expense/add-income actions.

Use only verified values. Current balance should be visually prominent. Define reporting periods. Recent transactions should show title, category, date, amount, type, and status. Budget health should show allocation, spent, remaining, and percentage.

Loading: section skeletons. Empty: no account, no transaction, no budget, or no goal with relevant creation actions. Error: partial-section recovery, not an entire fabricated zero dashboard.

### 7. Accounts

Purpose: manage where money is stored.

Desktop: summary cards plus account table/grid. Account fields: name, type, opening balance in cents, 3-letter uppercase currency, color, icon. Types: CASH, BANK, MOBILE_MONEY, SAVINGS, OTHER.

Actions: create, edit, activate/deactivate, delete with confirmation. Provide account detail with current balance and associated recent transactions. Mobile: account cards.

Do not present a transfer action or unsupported bank linking.

### 8. Categories and tags

Purpose: classify transactions consistently.

Category fields: name max 50, transaction type INCOME/EXPENSE, optional icon and color. Support activation/deactivation and delete confirmation.

Tag fields: name max 50 and optional color. Show use counts only if verified. Mobile: manageable grouped lists and compact editors.

### 9. Transaction list

Purpose: browse, search, filter, view, edit, and delete transactions.

Summary: total spending and top category for the active period. Controls: search, period/date range, type, category, account, status, amount range, sort, export.

Table columns: date, title, category, account, type, amount, status, actions. Sort fields supported: transactionDate, amountCents, createdAt, and title. Default: page 1, 20 items, newest first.

Status labels: PENDING, COMPLETED, FAILED, CANCELLED. Type labels: INCOME, EXPENSE. Use emerald/coral plus text and icons. Mobile: date grouping and transaction cards.

Export scope must state whether active filters are included. Empty states must distinguish no transactions from no matching transactions.

### 10. Transaction create/edit/detail

Purpose: accurately record or correct financial activity.

Fields:
- Transaction type segmented control: Income or Expense
- Amount
- Title
- Description
- Category
- Expense: Source account
- Income: Destination account
- Transaction date
- Status
- Payment method
- Reference number
- Location
- Tags
- Attachments

Expense: automatically show only source account and reject destination account. Income: automatically show only destination account and reject source account.

Amount: integer cents in backend terms; present major currency with 2 decimals. Prevent negative/zero values and values over the backend limit. Title max 150, description max 2000, payment method max 50, reference max 100, location max 255, max 10 tags, max 5 attachments.

Insufficient-funds feedback must be actionable. Deletion requires confirmation and success feedback. Updating must restore input and clearly show validation errors.

Detail view shows full fields and attachment previews/downloads. Mobile uses a single-column form or full-screen drawer.

### 11. Budgets

Purpose: set limits and monitor spending.

Budget fields: name, category, amount cents, period, start/end dates, alert percentage 1–100, active state. Period values: DAILY, WEEKLY, MONTHLY, YEARLY.

Overview: total monthly spending versus allocation, category progress, budget alert list, savings goal summary, and alert threshold. Budget detail: budget parameters, progress, spent, remaining, and warning/exceeded state. Actions: create, edit, deactivate, delete.

Do not invent free-transfer or carry-over behavior unless the backend exposes it.

### 12. Savings goals

Purpose: manage named savings targets.

Goal fields: name, description, target amount cents, target date, priority, icon, color, linked account, and status.

Status: ACTIVE, COMPLETED, PAUSED, CANCELLED. Priority: LOW, MEDIUM, HIGH. Detail: saved amount, target, progress percentage, target date, linked account, and contributions.

Contribution workflow must require a linked transaction and optional note. Maximum goals: 20.

### 13. Recurring transactions

Purpose: schedule regular income or expenses.

Fields: title, description, type, amount cents, category, account, frequency, start date, optional end date, active state. Frequencies: DAILY, WEEKLY, MONTHLY, YEARLY.

Actions: create, edit, pause, resume, delete. Show next run date and execution status where verified. Mobile: cards with frequency and next date.

### 14. Reports and analytics

Purpose: analyze cash flow and create exportable summaries.

Dashboard: date range, spending by category, income vs expense, cash flow, monthly summary, account summary, budget performance, and savings progress.

Report creation fields: report type, export format, filters, optional start/end dates, optional transaction type, optional account/category. Report types: CATEGORY_BREAKDOWN, SAVINGS_PROGRESS, MONTHLY_SUMMARY, CASH_FLOW, ACCOUNT_BALANCE. Formats: PDF, CSV, XLSX.

States: pending, processing, completed, failed. Completed exports have download and delete actions. Do not show data-only predictions or financial-health scores as verified if they are absent from the backend.

### 15. Notifications

Purpose: communicate system and financial events.

Support notification types: budget alert/exceeded, goal reached/milestone, recurring due/failed, account low, weekly/monthly summary, and system. Show unread count, unread/read styling, mark all read, remove read/all, and individual delete. Mobile: filter list and detail sheet.

### 16. Profile

Purpose: manage identity and account status.

Fields: first name, last name, phone number, profile image path/URL, and account status. Actions: update profile, upload profile picture, change password, deactivate account with confirmation.

Profile picture: JPEG, PNG, or WebP, maximum 5MB.

### 17. Settings

Purpose: configure product preferences.

Controls: preferred currency, language, timezone, date format, time format, theme, default account, default transaction type, default export format, first day of week, default budget alert percentage, quiet hours, notification toggles, email notifications, push notifications.

Supported languages: English, Amharic, Chinese, Oromifa, Arabic. Theme: light, dark, or system. Date formats: ISO, US, EU, and long. Time formats: 12-hour or 24-hour.

Actions: save, reset settings. Confirm reset.

## F. Interaction and navigation

- Sidebar active state must match the current page and remain visible at desktop widths.
- At tablet width allow the sidebar to collapse. At mobile replace it with bottom navigation or drawer.
- Use breadcrumbs only where they clarify nested detail.
- Preserve filters, search, sort, and page context when opening a detail and returning.
- Use confirmation for deletion, account deactivation, logout-all, and settings reset.
- Inline validate, then show a form-level error only for general failures.
- Prevent duplicate submissions and preserve valid entered fields after errors.
- Toast success only after API success. Position non-intrusively and support screen-reader announcements.
- Search results update with clear no-results and clear-filter states.
- Sorting must indicate direction accessibly.
- Use pagination or load more consistently, with total/position context.
- Escape and close actions must return focus to the triggering control.

## G. Data and backend alignment

- Use `/api/v1` endpoints verified in this prompt only.
- Authentication protected endpoints require bearer access tokens.
- Refresh tokens rotate and logout revokes session refresh tokens.
- User-owned resources must never be represented as globally editable.
- Account balances are stored in cents and must be presented in the account currency.
- Expense creation checks source ownership and insufficient funds.
- Editing a transaction may reverse and reapply account balance changes.
- Category selection must match the transaction type.
- Tags are resolved or created with a maximum of 10 per transaction.
- Categories and accounts support activation/deactivation.
- Budget category uniqueness and date ranges must be respected.
- Savings goals support current progress, target amount, account, status, and priority.
- Reports support PENDING, PROCESSING, COMPLETED, and FAILED states.

## H. Reusable components

- App shell and topbar
- Expanded/collapsed sidebar
- Mobile bottom navigation
- Button, icon button, link
- Text input, number input, select, date picker, checkbox, radio, toggle, textarea
- Dropdown menu and popover
- Card and stat card
- Badge and transaction status indicator
- Data table
- Transaction item
- Progress bar
- Alert, toast, tooltip, skeleton, empty state
- Confirmation dialog
- Dialog and bottom sheet/drawer
- Tabs and pagination
- Chart container
- File upload with type/size feedback
- Filter bar and active-filter chips

## I. Design consistency requirements

- Do not replace the existing navy/emerald/coral visual language.
- Use text labels together with status colors.
- Use 12px cards, 8px inputs/buttons, 1px borders, no gratuitous gradients.
- Keep data density balanced rather than dashboard-dense.
- Align numeric values right and use tabular numerals.
- Keep currency and date formats consistent within a screen.
- Preserve heading hierarchy and visible labels.
- Use consistent button hierarchy: primary, secondary, destructive, and text.
- Destructive actions use coral only with confirmation and accessible text.

## J. Design output expectations

- Generate both desktop and mobile versions for every required screen.
- Include complete workflows, not isolated decorative mockups.
- Include loading, empty, validation, success, and error states.
- Use realistic sample data and plausible user names, accounts, and amounts.
- Use consistent navigation and component patterns across all screens.
- Base financial values on cents, account ownership, status, and verified endpoints.
- Do not invent account transfers, OCR scanning, AI advice, financial-health scores, or cloud backup unless explicitly labeled unsupported/future.
- Work in logical feature groups if the full set cannot be generated at once: authentication, dashboard/transactions, accounts/categories/tags, budgets/goals/recurring, analytics/reports/notifications, profile/settings.
- Preserve the same design system and visual language across feature groups.
- Prioritize usability, readability, accessibility, and realistic implementation over decorative effects.
