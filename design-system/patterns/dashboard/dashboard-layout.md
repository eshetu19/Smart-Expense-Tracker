# Dashboard Pattern

## 1. Purpose

Defines the structure and information hierarchy of the main financial overview screen.

The dashboard should help users quickly understand their financial position and access frequently used actions.

## 2. Page Structure

Recommended content order:

1. Page heading and contextual greeting
2. Available balance summary
3. Monthly income and expense metrics
4. Income versus expenses chart
5. Budget health overview
6. Savings goal summary
7. Recent transactions
8. Spending insights
9. Quick actions



## 3. Financial Summary

Display the most important financial metrics:

- Available balance
- Total income for the selected period
- Total expenses for the selected period

Guidelines:
- Make the available balance visually prominent.
- Clearly identify the reporting period for income and expenses.
- Use consistent currency formatting.
- Distinguish income and expenses through semantic colors and labels.
- Ensure the underlying definitions match the product's financial rules.

## 4. Income and Expense Visualization

Display a chart comparing income and expenses over the selected reporting period.

Guidelines:
- Use consistent colors for income and expenses.
- Provide clear labels and reporting periods.
- Include tooltips where detailed values are needed.
- Handle missing or incomplete data accurately.
- Avoid misleading chart scales.

## 5. Budget Health

Provide a compact overview of budget utilization.

Potential information:
- Total budget allocation
- Amount spent
- Remaining budget
- Utilization percentage
- Relevant budget warnings

Guidelines:
- Use progress indicators consistently.
- Communicate budget thresholds according to defined product rules.
- Do not imply that spending is healthy or unhealthy without a defined basis.

## 6. Savings Goal Summary

Show relevant progress toward active savings goals.

Potential information:
- Goal name
- Saved amount
- Target amount
- Progress percentage
- Target date, when available

Provide a clear destination for viewing or managing goals.

## 7. Recent Transactions

Display a limited number of recent transactions.

Each item may include:
- Description
- Category
- Date
- Amount
- Transaction type

Provide a clear action to view the full transaction history.

## 8. Spending Insights

Display relevant information derived from available financial data.

Guidelines:
- Ensure every insight is supported by actual data.
- Explain comparisons and reporting periods.
- Avoid unsupported predictions or misleading recommendations.
- Do not show an insight when insufficient data exists.
- Provide a relevant destination or action when useful.

## 9. Quick Actions

Support frequently used actions such as:
- Add expense
- Add income, if supported
- Scan receipt, if implemented

Keep actions visible without allowing them to dominate the financial overview.

## 10. Responsive Behavior

- Preserve the importance of financial summary information.
- Use appropriate card grids on larger screens.
- Stack content sections on narrow screens.
- Maintain chart readability.
- Prioritize recent transactions and essential actions.
- Avoid excessive vertical density.
- Keep navigation accessible.

## 11. Loading, Empty, and Error States

- Use skeletons for dashboard sections while data is loading.
- Provide meaningful empty states for sections without records.
- Distinguish unavailable data from actual zero values.
- Handle individual section failures without unnecessarily hiding the entire dashboard.
- Avoid displaying misleading partial financial summaries.

## 12. Accessibility

- Maintain logical heading hierarchy.
- Provide accessible chart summaries.
- Ensure financial values have meaningful labels.
- Do not rely on color alone for financial meaning.
- Preserve keyboard accessibility for all actions.
- Maintain readable contrast and focus indicators.

## 13. Validation Checklist

- [ ] Dashboard follows the approved wireframe.
- [ ] Financial summary hierarchy is clear.
- [ ] Financial values use consistent definitions and formatting.
- [ ] Income and expense visualization is accurate.
- [ ] Budget health reflects actual budget rules.
- [ ] Savings goal information is consistent with goal records.
- [ ] Recent transactions are relevant and correctly ordered.
- [ ] Insights are supported by available data.
- [ ] Quick actions work as expected.
- [ ] Loading, empty, and error states are handled.
- [ ] Responsive and accessibility requirements are satisfied.