# Tabs

## 1. Purpose

Organizes related content into separate views within the same page or section.

Potential use cases:
- Switching between transaction categories or views.
- Switching between overview and detailed analytics.
- Switching between related account information.
- Organizing settings into logical sections.

Only introduce tabs when the existing product requires multiple closely related views.

## 2. Anatomy

1. Tab list container
2. Individual tab
3. Tab label
4. Optional leading icon
5. Active indicator
6. Associated tab panel

## 3. Variants

- Underline: Active tab is identified by an underline.
- Pill: Active tab uses a filled background.
- Icon and Label: Combines an icon with a descriptive label.
- Scrollable: Allows horizontal scrolling when tabs exceed available width.

## 4. States

- Default
- Hover
- Active
- Focus
- Disabled

The active state must be visually and programmatically identifiable.

## 5. Behavior

- Selecting a tab displays its associated content.
- Only one tab is active within a single tab group.
- Keep tab selection consistent with the displayed panel.
- Preserve tab state when appropriate.
- Avoid using tabs for unrelated destinations that deserve separate navigation.
- Do not hide critical information behind tabs without clear labels.
- When switching tabs changes filters or data, make that behavior understandable.

## 6. Responsive Behavior

- Keep tab labels concise.
- Allow horizontal scrolling when necessary.
- Avoid compressing labels until they become unreadable.
- Preserve adequate touch targets.
- Ensure the active tab remains visible when scrolling.

## 7. Accessibility

- Use appropriate tablist, tab, and tabpanel semantics.
- Expose selected state programmatically.
- Support keyboard navigation according to the tab interaction pattern.
- Associate each tab with its corresponding panel.
- Provide visible focus indicators.
- Do not communicate selection through color alone.

## 8. Design Token Dependencies

- `color.brand.primary`
- `color.brand.primary-subtle`
- `color.text.primary`
- `color.text.secondary`
- `color.border.default`
- `spacing.2`
- `spacing.3`
- `spacing.4`
- `borderRadius.md`
- `fontSize.body`
- `fontWeight.medium`

## 9. Validation Checklist

- [ ] Tabs represent closely related views.
- [ ] Active state is clear.
- [ ] Each tab displays the correct panel.
- [ ] Selection and displayed content remain synchronized.
- [ ] Responsive behavior is usable.
- [ ] Keyboard interaction follows the expected tab pattern.
- [ ] Accessibility semantics are implemented.
- [ ] Uses design tokens consistently.