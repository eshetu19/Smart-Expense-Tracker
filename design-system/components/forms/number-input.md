# Number Input

## 1. Purpose

The Number Input component allows users to enter numeric values, especially financial amounts.

Use it for:
- Transaction amounts
- Budget limits
- Savings targets
- Other numeric values required by the product

## 2. Variants

- Default: Standard numeric entry.
- With Prefix: Displays a currency symbol or other contextual prefix.
- With Suffix: Displays a unit or percentage suffix where applicable.
- With Helper Text: Provides additional guidance.
- Read-only: Displays a numeric value that cannot be edited.

## 3. Sizes
................................
| Size    | Height | Font Size |
................................
| Small   | 36px   | 13px      |
| Medium  | 44px   | 14px      |
| Large   | 48px   | 16px      |
................................
Medium is the default size.

## 4. Anatomy

A Number Input may contain:

1. Label
2. Optional helper text
3. Input container
4. Optional currency prefix
5. Editable numeric value
6. Optional unit suffix
7. Optional validation message

The currency or unit indicator must remain visually separate from the actual numeric value.

## 5. States

- Default
- Hover
- Focus
- Filled
- Disabled
- Read-only
- Error
- Success, when meaningful

## 6. Numeric Behavior

- Support decimal values where financial precision is required.
- Use an appropriate decimal keyboard on mobile devices.
- Support locale-aware decimal and thousands separators.
- Preserve the user's editable value while typing.
- Validate minimum and maximum values where applicable.
- Do not silently round or alter entered amounts.
- Prevent invalid characters and malformed numeric values.
- Allow negative values only in contexts where they are explicitly supported.
- Keep currency formatting separate from the underlying numeric value.
- Do not hardcode a currency into the component; obtain currency context from the relevant account or application configuration.

## 7. Validation

Validation should be clear, immediate when appropriate, and consistent.

Examples:
- Amount is required.
- Enter a valid numeric amount.
- Amount must be greater than zero.
- Amount exceeds the permitted limit.
- Enter no more than two decimal places, where the relevant currency or business rule requires that precision.

Do not assume every currency uses two decimal places. Precision must follow the applicable currency and product rules.

## 8. Interaction Behavior

- Users can enter and edit values directly.
- Selecting or replacing the existing value should be straightforward.
- Validation messages should explain how to correct an error.
- Prefixes and suffixes must not become part of the submitted numeric value.
- Avoid unexpected formatting changes while the user is typing.
- Preserve the entered value when validation fails.

## 9. Responsive Behavior

- Use the available container width.
- Maintain readable numeric values on smaller screens.
- Use a decimal-friendly mobile keyboard when appropriate.
- Ensure currency indicators remain visible without crowding the input.

## 10. Accessibility

- Every input must have a programmatically associated label.
- Provide clear instructions for required formats.
- Associate validation messages with the input.
- Do not communicate errors through color alone.
- Maintain visible keyboard focus.
- Ensure prefixes and suffixes do not create confusing screen-reader output.

## 11. Design Token Dependencies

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

## 12. Validation Checklist

- [ ] Supports valid decimal input.
- [ ] Handles locale-specific formatting correctly.
- [ ] Separates displayed formatting from the underlying numeric value.
- [ ] Does not silently round user input.
- [ ] Validates required and permitted values.
- [ ] Supports mobile numeric keyboards.
- [ ] Displays accessible validation messages.
- [ ] Uses design tokens consistently.