# Date Picker

## 1. Purpose

Allows users to select a date or date range.

Use cases:
- Transaction dates
- Analytics date filters
- Budget periods
- Savings goal deadlines

## 2. Variants

- Single Date: Selects one calendar date.
- Date Range: Selects a start and end date.
- With Presets: Provides shortcuts such as Today, This Week, This Month, and Last Month.
- Read-only: Displays a date without allowing changes.
- Disabled: Prevents date selection.

## 3. Sizes
...................
| Size   | Height |
...................
| Small  | 36px   |
| Medium | 44px   |
| Large  | 48px   |
...................
Medium is the default.

## 4. Anatomy

1. Label
2. Date input or trigger
3. Selected date or placeholder
4. Calendar icon
5. Calendar panel
6. Month and year navigation
7. Calendar grid
8. Optional date-range controls
9. Optional validation message

## 5. Calendar States

- Default
- Hover
- Focus
- Selected
- Today
- Disabled
- Outside current month
- Range start
- Range end
- Within selected range

Selected dates and range boundaries must be visually distinguishable.

## 6. Interaction Behavior

- Activating the trigger opens the calendar.
- Users can navigate between months and years.
- Selecting a date updates the displayed value.
- In range mode, users select a start date and an end date.
- Prevent invalid ranges where the end date precedes the start date.
- Clicking outside closes the calendar.
- Escape closes the calendar.
- Provide clear controls to change or clear a selection when applicable.
- Preset ranges must have clearly defined date boundaries.
- Respect configured minimum and maximum dates.

## 7. Date and Time Rules

- Display dates using the application's configured locale and date format.
- Store and process dates consistently across the application.
- Distinguish calendar dates from timestamps when time-zone conversion could change the displayed day.
- Do not assume every date field requires a time component.
- Use the user's relevant local date context for date-based interactions.

## 8. Responsive Behavior

- Keep the calendar within the visible viewport.
- Use a suitable mobile calendar presentation.
- Maintain usable touch targets.
- Avoid cramped month and year navigation.
- Support scrolling through months where appropriate.

## 9. Accessibility

- Provide an accessible label for the date field.
- Support keyboard navigation.
- Communicate selected, disabled, and today's date states.
- Provide accessible month and year navigation.
- Ensure date-range selection is understandable without relying on color alone.
- Associate validation messages with the control.

## 10. Design Token Dependencies

- `color.background.surface`
- `color.background.surface-secondary`
- `color.text.primary`
- `color.text.secondary`
- `color.brand.primary`
- `color.border.default`
- `color.border.focus`
- `color.status.error`
- `spacing.2`
- `spacing.3`
- `spacing.4`
- `borderRadius.md`
- `elevation.md`
- `fontSize.body`

## 11. Validation Checklist

- [ ] Supports single-date selection.
- [ ] Supports date ranges where required.
- [ ] Handles month and year navigation.
- [ ] Prevents invalid date ranges.
- [ ] Respects minimum and maximum dates.
- [ ] Uses consistent locale-aware formatting.
- [ ] Handles calendar dates and timestamps correctly.
- [ ] Works on mobile and desktop.
- [ ] Supports keyboard and assistive technologies.
- [ ] Uses design tokens consistently.