# Chart Container

## 1. Purpose

Provides a consistent structure for displaying financial charts, including their titles, context, controls, legends, and supporting information.

Use cases:
- Income vs. expenses chart
- Spending by category
- Monthly financial comparison
- Monthly savings growth
- Budget utilization visualizations

## 2. Anatomy

1. Container
2. Optional chart title
3. Optional description or reporting period
4. Optional filters or chart controls
5. Chart visualization
6. Optional legend
7. Optional supporting summary
8. Optional tooltip content

## 3. Variants

- Standard: General-purpose chart container.
- Compact: Smaller chart presentation for dashboard sections.
- Detailed: Includes additional context, controls, and supporting information.
- Interactive: Supports chart interactions such as selecting data points or changing displayed periods.

## 4. Behavior

- Display a clear title describing what the chart represents.
- Identify the reporting period where relevant.
- Keep chart data consistent with the selected filters and reporting period.
- Provide tooltips for values that cannot be understood directly from the visualization.
- Keep legends synchronized with chart data.
- Handle loading, empty, and error states.
- Show an appropriate empty state when no relevant data exists.
- Do not invent or interpolate financial values to fill missing data.
- Avoid unnecessary animation and distracting interactions.

## 5. Chart Presentation Rules

- Select chart types based on the data and comparison task.
- Use consistent colors for the same financial categories across the application.
- Label axes and units where necessary.
- Use appropriate number and currency formatting.
- Avoid misleading scales and distorted proportions.
- Do not rely on color alone to distinguish chart series.
- Keep charts readable without requiring users to inspect every data point.
- Provide an accessible alternative or summary of important chart information.

## 6. Responsive Behavior

- Adapt chart dimensions to the available container width.
- Preserve readable labels and legends.
- Prevent chart content from overflowing its container.
- Simplify axis labels when space is limited.
- Maintain useful tooltip interactions on touch devices.
- Avoid shrinking charts until their data becomes unreadable.

## 7. Accessibility

- Provide a descriptive chart title.
- Include a concise text summary of important findings.
- Ensure chart series are distinguishable beyond color alone.
- Support keyboard-accessible interactions where applicable.
- Provide accessible labels for chart controls.
- Ensure important information is available to assistive technologies.

## 8. Design Token Dependencies

- `color.background.surface`
- `color.text.primary`
- `color.text.secondary`
- `color.border.subtle`
- `color.financial.income`
- `color.financial.expense`
- `color.financial.savings`
- `color.financial.neutral`
- `spacing.3`
- `spacing.4`
- `spacing.5`
- `borderRadius.lg`
- `fontSize.body`
- `fontSize.caption`
- `fontWeight.semibold`
- `elevation.none`

## 9. Validation Checklist

- [ ] Chart purpose and reporting period are clear.
- [ ] Chart type matches the information being presented.
- [ ] Data and filters remain consistent.
- [ ] Colors are consistent across the application.
- [ ] Tooltips and legends are understandable.
- [ ] Loading, empty, and error states are supported.
- [ ] Missing data is not misrepresented.
- [ ] Responsive layouts preserve readability.
- [ ] Important chart information is accessible without relying only on visuals.
- [ ] Uses design tokens consistently.