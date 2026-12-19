# Dropdown Menu Component

Category: Actions  


## 1. Purpose

Dropdown menus provide access to contextual actions and selectable options without permanently displaying every option in the interface.

## 2. Variants

### Action Menu
Contains operations that users can perform.

Examples:
- Edit Transaction
- View Details
- Delete Transaction

### Selection Menu
Allows users to select one option from a list.

Examples:
- Select Account
- Choose Transaction Category
- Select Reporting Period

### Filter Menu
Provides contextual filtering options.

Examples:
- Transaction Type
- Transaction Status
- Category

## 3. Anatomy

A dropdown menu consists of:

1. Trigger element.
2. Menu container.
3. Menu items.
4. Optional leading icons.
5. Optional descriptions or secondary labels.
6. Optional separators.
7. Optional destructive action styling.

## 4. Visual States

### Trigger states
- Default
- Hover
- Focus
- Pressed
- Disabled

### Menu item states
- Default
- Hover
- Focus
- Selected, where applicable
- Disabled
- Destructive

## 5. Interaction Behavior

- Open when the trigger is activated.
- Close after selecting an action when appropriate.
- Close when the user clicks outside the menu.
- Support Escape to dismiss.
- Support appropriate keyboard navigation.
- Keep the menu positioned relative to its trigger.
- Avoid opening menus outside the visible viewport.
- Confirm destructive actions when appropriate.

## 6. Responsive Behavior

- Position menus within the visible viewport.
- Prevent clipping near screen edges.
- Use appropriate mobile interaction patterns.
- Consider a bottom sheet for complex mobile menus where necessary.

## 7. Accessibility

- Use appropriate semantic elements and ARIA patterns.
- Provide an accessible name for the trigger.
- Expose menu visibility and expanded state.
- Support keyboard interaction.
- Maintain visible focus indicators.
- Ensure screen readers can identify menu items and their states.

## 8. Design Token Dependencies

- `color.background.surface`
- `color.text.primary`
- `color.text.secondary`
- `color.border.default`
- `color.status.error`
- `spacing.2`
- `spacing.3`
- `spacing.4`
- `borderRadius.md`
- `elevation.md`

## 9. Usage Guidelines

- Use dropdown menus for related contextual actions.
- Avoid overwhelming users with too many options.
- Group related actions logically.
- Separate destructive operations from ordinary actions.
- Use clear and concise action labels.
- Do not use dropdown menus when all options should remain visible.

