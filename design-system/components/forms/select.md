# Select

## 1. Purpose

Allows users to choose one option from a predefined list.

Use cases:
- Selecting a financial account
- Selecting a transaction category
- Selecting a transaction type
- Choosing a budget category
- Selecting a reporting period

## 2. Variants

- Default: Standard single selection.
- With Label: Includes a visible field label.
- With Helper Text: Provides additional guidance.
- With Search: Allows users to search through longer option lists.
- With Leading Icon: Displays an icon alongside the selected option.
- Disabled: Prevents selection when unavailable.

## 3. Sizes
...............................
| Size   | Height | Font Size |
...............................
| Small  | 36px   | 13px      |
| Medium | 44px   | 14px      |
| Large  | 48px   | 16px      |
...............................
Medium is the default.

## 4. Anatomy

1. Label
2. Optional helper text
3. Select trigger
4. Selected value or placeholder
5. Dropdown indicator
6. Optional leading icon
7. Options panel
8. Optional search field
9. Optional validation message

## 5. States

- Default
- Hover
- Focus
- Open
- Selected
- Disabled
- Error

## 6. Interaction Behavior

- Clicking or activating the trigger opens the options panel.
- Selecting an option updates the displayed value.
- Selecting an option closes the panel.
- Clicking outside closes the panel.
- Pressing Escape closes the panel.
- Keyboard users can navigate available options.
- The selected option must remain visually distinguishable.
- Long option lists should support search where appropriate.
- Empty states should explain when no options are available.
- Loading states should communicate when options are being retrieved.
- Do not silently change a user's existing selection.

## 7. Option Design

Each option may contain:
- Primary label
- Optional description
- Optional leading icon
- Optional supporting metadata

Examples:
- Account name and account type
- Category name and category icon
- Transaction type and description

Keep options concise and easy to scan.

## 8. Responsive Behavior

- Use the available container width.
- Prevent option labels from overflowing.
- Keep the options panel within the visible viewport.
- On mobile, use an appropriate dropdown or bottom-sheet presentation when necessary.
- Maintain usable touch targets.

## 9. Accessibility

- Associate the select control with a visible or programmatic label.
- Support keyboard navigation and selection.
- Communicate expanded and collapsed states.
- Provide a clear accessible name for every option.
- Ensure selected, disabled, and focused states are distinguishable.
- Associate validation messages with the control.

## 10. Design Token Dependencies

- `color.background.surface`
- `color.background.surface-secondary`
- `color.text.primary`
- `color.text.secondary`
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

- [ ] Displays the selected value correctly.
- [ ] Opens and closes reliably.
- [ ] Supports keyboard navigation.
- [ ] Clearly identifies the selected option.
- [ ] Handles empty and loading states.
- [ ] Supports long option lists where needed.
- [ ] Works on mobile and desktop.
- [ ] Displays accessible validation feedback.
- [ ] Uses design tokens consistently.