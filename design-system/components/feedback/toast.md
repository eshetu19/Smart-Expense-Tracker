# Toast Notification

## 1. Purpose

Displays brief, temporary feedback after an action or system event.

Use cases:
- Transaction created successfully
- Budget updated successfully
- Savings goal saved
- Report exported
- Network or server operation failed
- Settings updated

## 2. Variants

- **Success:** Confirms an operation completed successfully.
- **Error:** Communicates an operation failure.
- **Warning:** Highlights an important condition requiring attention.
- **Info:** Provides a non-critical update.

## 3. Anatomy

1. Toast container
2. Status icon
3. Short title or message
4. Optional supporting description
5. Optional action
6. Optional dismiss control

## 4. Behavior

- Display near a consistent screen edge.
- Provide immediate feedback after the relevant event.
- Automatically dismiss after an appropriate duration.
- Allow users to dismiss manually.
- Keep messages concise and understandable.
- Avoid stacking excessive notifications.
- Pause dismissal while users interact with the toast where appropriate.
- Ensure important messages remain available long enough to be understood.
- Do not display success feedback before an operation actually succeeds.
- Do not use a toast as the only way to communicate a critical or persistent error.

## 5. Duration

Suggested initial durations:
.......................................................
| Message Type | Duration                             |
.......................................................
| Success      | 3–4 seconds                          |
| Info         | 4 seconds                            |
| Warning      | 5 seconds                            |
| Error        | Until dismissed or sufficiently long |
.......................................................
Durations should be validated through usability testing and accessibility review.

## 6. Responsive Behavior

- Position notifications consistently.
- Use available screen width without covering essential controls.
- Allow message text to wrap.
- Use a full-width or near-full-width presentation on narrow screens where appropriate.
- Avoid obscuring primary navigation or important financial information.

## 7. Accessibility

- Communicate status through appropriate live-region semantics.
- Use polite announcements for routine success and informational messages.
- Use assertive announcements only for genuinely urgent errors.
- Provide an accessible dismiss control.
- Do not rely on color alone.
- Ensure messages are understandable without visual icons.
- Avoid automatically dismissing critical information before users can access it.

## 8. Design Token Dependencies

- `color.background.surface`
- `color.text.primary`
- `color.text.secondary`
- `color.status.success`
- `color.status.warning`
- `color.status.error`
- `color.status.info`
- `color.border.default`
- `spacing.3`
- `spacing.4`
- `borderRadius.lg`
- `elevation.lg`

## 9. Validation Checklist

- [ ] Supports success, error, warning, and info variants.
- [ ] Communicates action outcomes accurately.
- [ ] Does not show success before confirmation.
- [ ] Supports manual dismissal.
- [ ] Uses appropriate durations.
- [ ] Handles multiple notifications appropriately.
- [ ] Works on mobile and desktop.
- [ ] Supports assistive technologies.
- [ ] Does not obscure essential content.
- [ ] Uses design tokens consistently.