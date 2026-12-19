# Analytics Dashboard Pattern

## 1. Purpose

Defines how users explore, understand, and compare their financial activity through visualizations and data-driven summaries.

The experience should turn financial records into clear, useful information without presenting unsupported conclusions.

## 2. Page Structure

Recommended content order:

1. Page heading
2. Reporting period selector
3. Export action
4. Spending by category
5. Financial health score
6. Monthly comparison chart
7. Top spending channel
8. Smart suggestions



## 3. Reporting Period

Allow users to select the period being analyzed.

Guidelines:
- Make the active reporting period visible.
- Support only periods implemented by the product.
- Ensure all charts and summaries use the same selected period unless explicitly stated otherwise.
- Handle periods with incomplete or unavailable data.
- Make comparisons between periods clear.

## 4. Spending by Category

Display how expenses are distributed across categories.

Guidelines:
- Use consistent category names and colors.
- Display actual amounts and percentages where available.
- Ensure percentages use the correct total spending baseline.
- Make small categories distinguishable.
- Provide supporting labels or tooltips.
- Do not include income in expense distribution unless explicitly intended.

## 5. Financial Health Score

Display the financial health score only when its calculation and interpretation are defined.

Guidelines:
- Use a documented calculation.
- Explain what the score represents.
- Identify the factors contributing to the score.
- Avoid presenting an arbitrary or unsupported number as a financial assessment.
- Handle insufficient data explicitly.
- Do not imply that the score represents a professional financial assessment.

## 6. Monthly Comparison

Help users understand changes in financial activity over time.

Potential comparisons:
- Monthly income
- Monthly expenses
- Savings trends, where supported

Guidelines:
- Identify both comparison periods.
- Use consistent scales and units.
- Display accurate underlying values.
- Distinguish absolute changes from percentage changes.
- Handle missing periods without inventing data.

## 7. Top Spending Channel

Highlight the channel or category responsible for the largest share of spending, according to the actual data model.

Guidelines:
- Define what a spending channel means in the product.
- Use the correct calculation and reporting period.
- Display the amount and relevant context.
- Avoid ambiguous labels.

## 8. Smart Suggestions

Present useful observations derived from available financial data.

Guidelines:
- Ensure suggestions are supported by actual records.
- Explain why each suggestion appears.
- Avoid unsupported predictions or guarantees.
- Avoid presenting generic advice as personalized analysis.
- Handle insufficient data without fabricating suggestions.
- Provide a relevant action when one exists.

## 9. Export

Allow users to export supported analytics or reporting data.

Guidelines:
- Clearly identify what will be exported.
- Respect the selected reporting period.
- Use accurate financial values.
- Handle export failures.
- Confirm completion only after the export succeeds.

## 10. Empty, Loading, and Error States

Distinguish between:
- No financial activity in the selected period.
- Insufficient data for a particular analysis.
- Data currently loading.
- Data retrieval or calculation failure.

Do not present missing data as a zero value unless zero is accurate.

## 11. Responsive Behavior

- Prioritize reporting period controls and key metrics.
- Stack chart sections on narrow screens.
- Preserve chart readability and labels.
- Allow appropriate chart resizing.
- Keep export and filter controls accessible.
- Avoid excessive information density.

## 12. Accessibility

- Provide text summaries for charts.
- Communicate financial trends without relying on color alone.
- Use descriptive labels and accessible chart controls.
- Maintain readable contrast.
- Preserve keyboard accessibility.
- Explain important financial metrics in understandable language.

## 13. Validation Checklist

- [ ] Reporting periods are consistent across sections.
- [ ] Category calculations use accurate expense totals.
- [ ] Financial health score has a defined calculation.
- [ ] Monthly comparisons use valid periods and baselines.
- [ ] Spending channel terminology matches the data model.
- [ ] Suggestions are supported by actual financial data.
- [ ] Export scope and results are accurate.
- [ ] Empty, loading, and error states are handled.
- [ ] Responsive and accessibility requirements are satisfied.