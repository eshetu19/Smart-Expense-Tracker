# Textarea

## 1. Purpose

Allows users to enter multi-line text.

Use cases:
- Transaction notes
- Additional transaction descriptions
- Budget or savings goal notes
- Other longer text fields required by the product

## 2. Variants

- Default: Standard multi-line text entry.
- With Helper Text: Provides additional instructions.
- **With Character Count: Displays the current character count and optional limit.
- Read-only: Displays text without allowing edits.
- Disabled: Prevents user interaction.

## 3. Sizes
...........................
| Size   | Minimum Height |
...........................
| Small  | 72px           |
| Medium | 96px           |
| Large  | 128px          |
...........................
Medium is the default. The textarea may grow when auto-resize is enabled.

## 4. Anatomy

1. Label
2. Optional helper text
3. Text input container
4. Placeholder or entered text
5. Optional character count
6. Optional validation message

## 5. States

- Default
- Hover
- Focus
- Filled
- Disabled
- Read-only
- Error

## 6. Interaction Behavior

- Users can enter and edit multiple lines.
- Text wraps naturally within the available width.
- Preserve line breaks entered by the user.
- Support keyboard navigation and standard text-editing shortcuts.
- Auto-resize may be enabled when appropriate.
- If a character limit exists, communicate it clearly.
- Do not silently truncate entered text.
- Preserve the user's content when validation fails.

## 7. Responsive Behavior

- Use the available container width.
- Maintain comfortable text-entry space on mobile.
- Avoid horizontal scrolling for ordinary text.
- Allow vertical scrolling when content exceeds the maximum height.

## 8. Accessibility

- Associate the textarea with a visible or programmatic label.
- Provide clear instructions where necessary.
- Associate validation messages with the field.
- Ensure keyboard focus is visible.
- Do not communicate errors through color alone.
- Make character limits understandable to assistive technologies.

## 9. Design Token Dependencies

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

## 10. Validation Checklist

- [ ] Supports multi-line text entry.
- [ ] Preserves line breaks.
- [ ] Handles long content appropriately.
- [ ] Supports auto-resize where needed.
- [ ] Communicates character limits clearly.
- [ ] Does not silently truncate content.
- [ ] Displays accessible validation feedback.
- [ ] Works on mobile and desktop.
- [ ] Uses design tokens consistently.