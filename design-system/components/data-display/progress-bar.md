# Progress Bar

## 1. Purpose

Visually communicates progress toward a target or the proportion of a value relative to a defined total.

Use cases:
- Budget utilization
- Savings goal progress
- Monthly spending limits
- Financial target completion

## 2. Variants

- **Default:** Standard progress indicator.
- **Success:** Indicates successful progress or target completion.
- **Warning:** Indicates progress approaching a defined threshold.
- **Error:** Indicates a limit has been exceeded.
- **Segmented:** Displays progress divided into meaningful categories.

## 3. Sizes

| Size | Height |
|---|---:|
| Small | 4px |
| Medium | 8px |
| Large | 12px |

Medium is the default.

## 4. Anatomy

1. Track
2. Progress fill
3. Optional label
4. Optional percentage or numeric value
5. Optional supporting text

## 5. Behavior

- Progress must represent the actual underlying value.
- Calculate the percentage using the defined target.
- Handle zero or missing targets without division errors.
- Clamp visual progress between 0% and 100% for standard progress bars.
- If actual progress exceeds 100%, communicate the over-target value separately.
- Update when the underlying value changes.
- Do not animate excessively.
- Do not imply that a budget is healthy simply because progress is low; interpretation depends on the relevant period and financial context.

## 6. Semantic Usage

- **Neutral:** General progress.
- **Success:** A meaningful positive completion state.
- **Warning:** Approaching a defined threshold.
- **Error:** Exceeded a defined limit.

Thresholds must come from product rules rather than arbitrary visual decisions.

## 7. Responsive Behavior

- Fill the available container width.
- Maintain consistent track height.
- Keep supporting labels readable on mobile.
- Avoid placing essential values inside narrow progress bars.

## 8. Accessibility

- Provide an accessible name describing what the progress represents.
- Expose the current value and minimum/maximum values to assistive technologies.
- Communicate over-target conditions separately.
- Do not rely on color alone to communicate status.
- Ensure sufficient contrast between the track and progress fill.

## 9. Design Token Dependencies

- `color.background.surface-secondary`
- `color.brand.primary`
- `color.status.success`
- `color.status.warning`
- `color.status.error`
- `borderRadius.full`

## 10. Validation Checklist

- [ ] Represents the correct underlying value.
- [ ] Calculates progress accurately.
- [ ] Handles zero and missing targets.
- [ ] Handles values exceeding 100%.
- [ ] Uses meaningful semantic states.
- [ ] Communicates progress accessibly.
- [ ] Works across responsive layouts.
- [ ] Uses design tokens consistently.