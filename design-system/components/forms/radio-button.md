# Radio Button

## 1. Purpose

Allows users to select exactly one option from a group of mutually exclusive choices.

Use cases:
- Transaction type: Income or Expense
- Account type selection
- Budget configuration options
- Other mutually exclusive settings

## 2. Variants

- Default: Standard radio button with a label.
- With Description: Includes supporting explanatory text.
- Disabled: Prevents interaction.
- Error: Indicates a required or invalid selection.

## 3. Sizes

| Size   | Radio Dimensions |

| Small  | 16 × 16px        |
| Medium | 20 × 20px        |
| Large  | 24 × 24px        |

Medium is the default.

## 4. Anatomy

1. Radio control
2. Outer circle
3. Selected indicator
4. Label
5. Optional supporting description
6. Optional validation message

## 5. States

- Unselected
- Selected
- Hover
- Focus
- Pressed
- Disabled
- Error

## 6. Interaction Behavior

- Selecting an option automatically deselects the previously selected option in the same group.
- Clicking the associated label selects its option.
- Only one option can be selected within a radio group.
- A group should have a clear default selection only when the product requirements justify one.
- Disabled options cannot be selected.
- Preserve the selection when appropriate during form validation.

## 7. Responsive Behavior

- Allow labels and descriptions to wrap naturally.
- Maintain comfortable spacing between options.
- Support vertical layouts on narrow screens.
- Keep touch targets usable on mobile.

## 8. Accessibility

- Use native radio input semantics where possible.
- Group related options using an accessible group label.
- Support keyboard navigation.
- Communicate selected and disabled states to assistive technologies.
- Associate validation messages with the group.
- Do not communicate selection through color alone.

## 9. Design Token Dependencies

- `color.brand.primary`
- `color.background.surface`
- `color.text.primary`
- `color.text.secondary`
- `color.border.default`
- `color.border.focus`
- `color.status.error`
- `spacing.2`
- `spacing.3`

## 10. Validation Checklist

- [ ] Allows only one selection per group.
- [ ] Selecting a new option deselects the previous one.
- [ ] Supports a clear group label.
- [ ] Supports keyboard navigation.
- [ ] Handles disabled options correctly.
- [ ] Displays accessible validation feedback.
- [ ] Maintains usable touch targets.
- [ ] Uses design tokens consistently.