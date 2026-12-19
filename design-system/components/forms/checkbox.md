# Checkbox

## 1. Purpose

Allows users to select or deselect one or more independent options.

Use cases:
- Selecting multiple transaction categories in filters
- Selecting multiple accounts
- Remember-me options during authentication
- User preferences
- Consent and agreement options

## 2. Variants

- **Default:** Standard checkbox with a label.
- **With Description:** Includes supporting explanatory text.
- **Indeterminate:** Represents a partially selected group of options.
- **Disabled:** Prevents interaction.
- **Error:** Indicates an invalid or required selection.

## 3. Sizes
................................
| Size   | Checkbox Dimensions |
................................
| Small  | 16 × 16px           |
| Medium | 20 × 20px           |
| Large  | 24 × 24px           |
................................
Medium is the default.

## 4. Anatomy

1. Checkbox container
2. Check indicator
3. Label
4. Optional supporting description
5. Optional validation message

## 5. States

- Unchecked
- Checked
- Indeterminate
- Hover
- Focus
- Pressed
- Disabled
- Error

## 6. Interaction Behavior

- Clicking the checkbox toggles its selected state.
- Clicking its associated label also toggles selection.
- Multiple checkboxes may be selected independently.
- A parent checkbox may use the indeterminate state when only some child options are selected.
- Disabled checkboxes cannot be changed.
- Preserve selection state when opening and closing filter panels.
- Do not trigger unrelated actions when a checkbox changes.

## 7. Responsive Behavior

- Maintain comfortable touch targets around the checkbox and label.
- Allow long labels to wrap naturally.
- Keep checkbox and label alignment consistent.
- Avoid placing multiple options too close together.

## 8. Accessibility

- Use native checkbox semantics where possible.
- Associate each checkbox with a descriptive label.
- Support keyboard interaction using the Space key.
- Communicate checked, unchecked, indeterminate, and disabled states to assistive technologies.
- Group related checkboxes with an accessible group label.
- Associate validation messages with the relevant control.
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
- `borderRadius.xs`

## 10. Validation Checklist

- [ ] Supports checked and unchecked states.
- [ ] Supports indeterminate state where needed.
- [ ] Label interaction toggles selection.
- [ ] Supports independent multi-selection.
- [ ] Disabled state prevents interaction.
- [ ] Preserves selections appropriately.
- [ ] Supports keyboard and assistive technologies.
- [ ] Maintains usable touch targets.
- [ ] Uses design tokens consistently.