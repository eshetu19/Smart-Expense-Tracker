# Text Input Component

Category: Forms  


## 1. Purpose

Text inputs allow users to enter and edit single-line text values.

## 2. Variants

### Default
Standard text entry.

Examples:
- Transaction description
- Account name
- Merchant name

### With Leading Icon
Includes an icon before the input value.

Examples:
- Search
- Account lookup

### With Trailing Action
Includes an interactive trailing element.

Examples:
- Clear input
- Toggle password visibility

### Read-only
Displays a value that users can view but cannot edit.

## 3. Sizes
...............................
| Size   | Height | Font size |
...............................
| Small  | 36px   | 13px      |
| Medium | 44px   | 14px      |
| Large  | 48px   | 16px      |
...............................
Medium is the default size.

## 4. Anatomy

A text input field may contain:

1. Label.
2. Optional supporting description.
3. Input container.
4. Optional leading icon.
5. Input value or placeholder.
6. Optional trailing action.
7. Optional validation message.

Labels should remain visible independently of placeholder text.

## 5. Visual States

- Default
- Hover
- Focus
- Filled
- Disabled
- Read-only
- Error
- Success, when meaningful

## 6. Interaction Behavior

- Accept appropriate text input.
- Preserve entered values during relevant form interactions.
- Display validation feedback when necessary.
- Support keyboard input and navigation.
- Clear values only when the user explicitly requests it.
- Prevent editing when disabled or read-only.

## 7. Validation Behavior

- Display clear and actionable validation messages.
- Identify required fields.
- Validate values according to the field's purpose.
- Avoid displaying errors before an appropriate validation event.
- Preserve valid user input when validation fails.

## 8. Responsive Behavior

- Expand to available container width where appropriate.
- Maintain readable input text.
- Prevent labels and values from being clipped.
- Keep interactive trailing actions accessible on mobile.

## 9. Accessibility

- Associate every input with a programmatic label.
- Use appropriate input types and autocomplete attributes.
- Provide accessible validation messages.
- Communicate required fields.
- Maintain visible keyboard focus.
- Do not use placeholder text as the only label.

## 10. Design Token Dependencies

- `color.background.surface`
- `color.text.primary`
- `color.text.secondary`
- `color.border.default`
- `color.border.focus`
- `color.status.error`
- `spacing.3`
- `borderRadius.md`
- `borderWidth.thin`
- `fontSize.body`

## 11. Usage Guidelines

- Use clear, descriptive labels.
- Keep placeholder text concise.
- Avoid unnecessarily long input fields.
- Use appropriate input types for the expected data.
- Use helper text when additional explanation is necessary.
- Do not use text inputs for values that should use a dedicated control.

