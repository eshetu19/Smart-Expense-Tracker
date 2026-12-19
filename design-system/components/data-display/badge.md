# Badge

## 1. Purpose

Displays compact labels that communicate status, classification, or supplementary information.

Use cases:
- Transaction status: Completed, Pending, Failed
- Budget status: On Track, Near Limit, Exceeded
- Account labels
- Category indicators
- Other compact metadata

## 2. Variants

- **Neutral:** General information or classification.
- **Success:** Positive status, such as Completed.
- **Warning:** Attention-required status, such as Near Limit.
- **Error:** Negative status, such as Failed or Exceeded.
- **Info:** Informational status.

## 3. Sizes
-------------------------------
| Size   | Height | Font Size |
-------------------------------
| Small  | 20px   | 11px      |
| Medium | 24px   | 12px      |
| Large  | 28px   | 13px      |
-------------------------------
Small and Medium are the preferred sizes.

## 4. Anatomy

1. Container
2. Label
3. Optional leading icon
4. Optional status indicator

Badges should remain visually compact.

## 5. States

- Default
- Informational
- Success
- Warning
- Error

Badges are generally non-interactive and do not require hover or pressed states.

## 6. Usage Rules

- Keep labels short and meaningful.
- Use semantic colors consistently.
- Do not use badges as substitutes for detailed explanations.
- Do not communicate status through color alone.
- Avoid excessive badges within a single card or table row.
- Maintain consistent meanings across the application.
- Use neutral styling for ordinary metadata.
- Use status colors only when they communicate meaningful status.

## 7. Responsive Behavior

- Keep labels readable at smaller sizes.
- Allow wrapping only when necessary.
- Avoid badges expanding excessively within compact layouts.
- Maintain consistent padding and alignment.

## 8. Accessibility

- Ensure the label communicates the complete meaning.
- Do not rely on color alone.
- Decorative icons should not create redundant screen-reader announcements.
- If a badge communicates important status, ensure that status is available to assistive technologies.

## 9. Design Token Dependencies

- `color.text.primary`
- `color.text.secondary`
- `color.status.success`
- `color.status.success-subtle`
- `color.status.warning`
- `color.status.warning-subtle`
- `color.status.error`
- `color.status.error-subtle`
- `color.status.info`
- `color.status.info-subtle`
- `spacing.1`
- `spacing.2`
- `borderRadius.full`
- `fontSize.caption`
- `fontWeight.medium`

## 10. Validation Checklist

- [ ] Supports neutral and semantic variants.
- [ ] Uses consistent status meanings.
- [ ] Keeps labels concise.
- [ ] Remains visually compact.
- [ ] Does not rely on color alone.
- [ ] Works in cards, tables, and lists.
- [ ] Uses design tokens consistently.