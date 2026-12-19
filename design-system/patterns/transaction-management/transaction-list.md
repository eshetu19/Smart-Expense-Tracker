# Transaction List Pattern

## 1. Purpose

Defines how users browse, search, filter, and manage their financial transactions.

The experience should make transaction history easy to scan while providing access to individual transaction details.

## 2. Page Structure

Recommended content order:

1. Page heading
2. Financial summary
3. Search and filter controls
4. Export action
5. Transaction list or table
6. Pagination or load-more control



## 3. Financial Summary

Display relevant transaction context, such as:

- Total spending for the selected period
- Top spending category
- Other useful transaction summaries already supported by the product

Guidelines:
- Clearly identify the reporting period.
- Use consistent currency formatting.
- Ensure summaries reflect the active filters when applicable.
- Do not mix income and expenses without clearly explaining the calculation.

## 4. Search

Allow users to search transaction records using supported fields.

Guidelines:
- Provide a clear search input.
- Use understandable placeholder text.
- Define whether search applies to descriptions, merchants, or other supported fields.
- Handle no-result searches with an appropriate empty state.
- Preserve search context when appropriate.

## 5. Filters

Potential filters:
- Transaction type
- Category
- Account
- Status
- Date range
- Amount range

Guidelines:
- Display active filters clearly.
- Allow users to remove individual filters.
- Provide a way to clear all filters.
- Combine filters predictably.
- Ensure the displayed results reflect the active filter configuration.
- Avoid introducing filters unsupported by the backend.

## 6. Transaction Presentation

Display transaction records using the appropriate table or list layout.

Essential information may include:
- Transaction description
- Category
- Date
- Amount
- Transaction type
- Status, when relevant

Guidelines:
- Use consistent date and currency formatting.
- Distinguish income and expenses.
- Keep descriptions and amounts easy to scan.
- Handle missing optional information gracefully.
- Ensure transaction status accurately reflects its lifecycle.

## 7. Transaction Details and Actions

Users should be able to access individual transaction details.

Potential actions:
- View transaction
- Edit transaction
- Delete transaction

Guidelines:
- Keep actions relevant to the transaction's actual capabilities.
- Use confirmation for destructive operations.
- Preserve user input when editing fails.
- Show success feedback only after the operation succeeds.
- Respect backend restrictions and transaction lifecycle rules.

## 8. Export

Provide a clear export action for supported transaction data.

Guidelines:
- Define whether export includes all records or only filtered results.
- Communicate the exported data scope.
- Handle export failures.
- Confirm successful export only after the operation completes.

## 9. Empty, Loading, and Error States

Distinguish between:
- No transactions exist.
- No transactions match the current search or filters.
- Transaction data is loading.
- Transaction data could not be retrieved.

Provide relevant recovery actions where appropriate.

## 10. Responsive Behavior

- Preserve essential transaction information.
- Use a table on larger screens where appropriate.
- Consider structured transaction cards on narrow screens.
- Keep search and filters accessible.
- Prevent financial values from being clipped.
- Ensure row actions remain usable.

## 11. Accessibility

- Provide descriptive labels for search and filters.
- Use semantic table structure when displaying tabular data.
- Ensure interactive transaction rows are keyboard accessible.
- Communicate transaction type and status without relying on color alone.
- Maintain visible focus indicators.
- Make export and filtering controls accessible.

## 12. Validation Checklist


- [ ] Financial summaries use consistent definitions.
- [ ] Search behavior is clearly defined.
- [ ] Filters work individually and together.
- [ ] Active filters are visible and removable.
- [ ] Transaction data is presented consistently.
- [ ] Details and actions respect backend capabilities.
- [ ] Destructive actions require appropriate confirmation.
- [ ] Export scope is clear.
- [ ] Loading, empty, and error states are distinct.
- [ ] Responsive and accessibility requirements are satisfied.