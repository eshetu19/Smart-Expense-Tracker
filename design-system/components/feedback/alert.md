# Alert

## 1. Purpose

Displays persistent or contextual information that requires user awareness.

Use cases:
- Budget limit approaching
- Budget exceeded
- Transaction operation failed
- Account or connection issues
- Important financial information
- Validation or configuration warnings

## 2. Variants

- Info: Provides helpful contextual information.
- Success: Confirms an important successful outcome.
- Warning: Highlights a condition that may require attention.
- Error: Communicates a failure or critical issue.

## 3. Anatomy

1. Alert container
2. Status icon
3. Title, when necessary
4. Message
5. Optional action
6. Optional dismiss control

## 4. Behavior

- Display when information deserves more attention than a temporary toast.
- Keep messages clear and specific.
- Provide an action when users need to resolve an issue.
- Allow dismissal only when appropriate.
- Persistent conditions should remain visible until resolved or intentionally dismissed.
- Do not display an alert for every routine application event.
- Do not use success alerts before confirming that an operation succeeded.
- Avoid repeating the same alert unnecessarily.

## 5. Usage Guidelines

- Use warning alerts for approaching budget limits when product-defined thresholds are reached.
- Use error alerts for failed operations or conditions requiring correction.
- Use informational alerts for relevant context.
- Use success alerts for meaningful confirmations.
- Keep alert messages concise and actionable.
- Do not treat every financial expense as a warning or negative event.

## 6. Responsive Behavior

- Use the available container width.
- Allow message text to wrap naturally.
- Keep icons and text aligned.
- Stack actions vertically when necessary on narrow screens.
- Avoid obscuring important page content.

## 7. Accessibility

- Communicate alert meaning through text, not color alone.
- Use appropriate alert or status semantics based on urgency.
- Avoid assertive announcements for routine information.
- Ensure action controls have descriptive accessible names.
- Maintain sufficient contrast.
- Preserve logical reading and focus order.

## 8. Design Token Dependencies

- `color.background.surface`
- `color.status.info`
- `color.status.info-subtle`
- `color.status.success`
- `color.status.success-subtle`
- `color.status.warning`
- `color.status.warning-subtle`
- `color.status.error`
- `color.status.error-subtle`
- `color.text.primary`
- `color.text.secondary`
- `spacing.3`
- `spacing.4`
- `borderRadius.md`

## 9. Validation Checklist

- [ ] Supports all four semantic variants.
- [ ] Communicates important information clearly.
- [ ] Provides relevant actions when necessary.
- [ ] Handles dismissal appropriately.
- [ ] Distinguishes persistent alerts from temporary toasts.
- [ ] Does not overuse status colors.
- [ ] Works on mobile and desktop.
- [ ] Supports assistive technologies.
- [ ] Uses design tokens consistently.