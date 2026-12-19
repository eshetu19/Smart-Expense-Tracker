# Budget Management Pattern

## 1. Purpose

Defines how users create, view, monitor, and manage their budgets.

The experience should help users understand how much they have allocated, how much they have spent, and how much remains.

## 2. Page Structure

Recommended content order:

1. Page heading
2. Monthly budget summary
3. Overall spending progress
4. Category budget cards or list
5. Budget alerts
6. Savings goals, where relevant
7. Create budget action



## 3. Budget Summary

Display relevant financial information:

- Total allocated budget
- Total amount spent
- Remaining budget
- Overall utilization percentage

Guidelines:
- Clearly identify the budget period.
- Use consistent currency formatting.
- Calculate utilization using the actual budget allocation.
- Define how budgets with no spending or no allocation are represented.
- Do not treat remaining budget as available account balance.

## 4. Category Budgets

Each category budget may display:

- Category name
- Allocated amount
- Amount spent
- Remaining amount
- Utilization percentage
- Progress indicator
- Relevant status or warning

Guidelines:
- Use consistent category labels and icons.
- Keep amounts and progress easy to compare.
- Handle categories with no spending.
- Distinguish unallocated categories from categories with a zero spending limit.
- Avoid misleading percentages when the budget allocation is zero.

## 5. Budget Creation and Editing

Support the product's existing budget configuration workflow.

Potential fields:
- Budget name or category
- Budget amount
- Budget period
- Start and end dates, if supported

Guidelines:
- Validate required fields.
- Prevent invalid amounts and date ranges.
- Clearly communicate the budget period.
- Preserve entered values when validation or submission fails.
- Confirm successful changes only after the operation succeeds.

## 6. Budget Alerts

Provide relevant warnings when spending approaches or exceeds a budget.

Guidelines:
- Use thresholds defined by product rules.
- Clearly communicate the affected category.
- Explain the current spending condition.
- Avoid excessive or repetitive alerts.
- Do not assume a universal warning threshold without product requirements.

## 7. Savings Goals Relationship

Budgeting and savings goals must remain conceptually distinct.

- Budgets represent planned spending limits.
- Savings goals represent target amounts users want to accumulate.
- Do not automatically treat remaining budget as saved money.
- Any relationship between budget allocations and savings contributions must follow explicit product rules.

## 8. Empty, Loading, and Error States

Distinguish between:
- No budgets created.
- No spending recorded.
- No data available for the selected period.
- Budget information loading.
- Budget information unavailable due to an error.

Provide relevant next actions where appropriate.

## 9. Responsive Behavior

- Use a clear summary layout on larger screens.
- Stack category budgets on narrow screens.
- Keep progress indicators and financial values readable.
- Prevent category labels and amounts from overlapping.
- Ensure create and edit actions remain accessible.

## 10. Accessibility

- Communicate budget status through text as well as color.
- Provide accessible descriptions for progress indicators.
- Ensure financial values have meaningful labels.
- Make budget actions keyboard accessible.
- Maintain readable contrast and visible focus indicators.

## 11. Validation Checklist


- [ ] Budget summary calculations use consistent definitions.
- [ ] Category budgets display accurate amounts.
- [ ] Zero-allocation cases are handled correctly.
- [ ] Budget periods are clearly communicated.
- [ ] Alerts follow defined product thresholds.
- [ ] Budget and savings goal concepts remain distinct.
- [ ] Creation and editing workflows handle validation and failures.
- [ ] Empty, loading, and error states are distinct.
- [ ] Responsive and accessibility requirements are satisfied.