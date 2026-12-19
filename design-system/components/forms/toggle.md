# Toggle / Switch

## 1. Purpose

Allows users to enable or disable a setting.

Use cases:
- Notification preferences
- Optional application features
- Privacy settings
- Display preferences
- Other immediate on/off settings

## 2. Variants

- Default: Standard switch with a label.
- With Description: Includes supporting explanatory text.
- Disabled: Prevents interaction.
- Loading: Indicates that a setting change is being processed.

## 3. Sizes
.............................
| Size   | Track Dimensions |
.............................
| Small  | 32 × 18px        |
| Medium | 40 × 22px        |
| Large  | 48 × 26px        |
.............................
Medium is the default.

## 4. Anatomy

1. Switch track
2. Toggle thumb
3. Label
4. Optional supporting description
5. Optional loading indicator

## 5. States

- Off
- On
- Hover
- Focus
- Pressed
- Disabled
- Loading

## 6. Interaction Behavior

- Activating the switch changes its state.
- The visual state must reflect the actual setting value.
- Changes should provide immediate feedback.
- For server-persisted settings, communicate saving, success, and failure appropriately.
- If saving fails, restore or clearly reconcile the actual setting state.
- Prevent conflicting repeated updates while a change is processing.
- Do not use a toggle for actions that require a separate confirmation or submission step.

## 7. Responsive Behavior

- Maintain a usable touch target around the switch.
- Keep the label and switch aligned.
- Allow descriptions to wrap naturally.
- Ensure the control remains easy to activate on mobile.

## 8. Accessibility

- Use native switch semantics where supported.
- Provide a clear accessible label.
- Communicate on/off state to assistive technologies.
- Support keyboard activation.
- Maintain visible focus.
- Communicate disabled and loading states.
- Do not rely on color alone to communicate the state.

## 9. Design Token Dependencies

- `color.brand.primary`
- `color.background.surface-secondary`
- `color.text.primary`
- `color.text.secondary`
- `color.border.focus`
- `spacing.2`
- `spacing.3`

## 10. Validation Checklist

- [ ] Clearly communicates on and off states.
- [ ] Updates the actual setting value.
- [ ] Handles server update failures.
- [ ] Prevents conflicting repeated updates.
- [ ] Supports keyboard interaction.
- [ ] Provides accessible labels and state information.
- [ ] Maintains usable touch targets.
- [ ] Uses design tokens consistently.