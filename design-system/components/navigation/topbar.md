# Topbar

## 1. Purpose

Provides shared application-level context, navigation utilities, and access to frequently used global actions.

Potential elements:
- Current page title or breadcrumb
- Search
- Notifications
- User profile menu
- Contextual page actions

## 2. Anatomy

1. Header container
2. Page title or breadcrumb area
3. Optional search control
4. Optional contextual actions
5. Notification control
6. User profile control

Not every element needs to appear on every page.

## 3. Variants

- Standard: Shared application header.
- Contextual: Includes page-specific actions or information.
- Compact: Reduced-height presentation for smaller screens.

## 4. Behavior

- Keep shared controls consistent across application sections.
- Update the page title or breadcrumb based on the current route.
- Search should provide a clear entry point and understandable results.
- Notification controls should communicate unread status when applicable.
- Profile controls should open the relevant account menu.
- Avoid duplicating actions already available in the page content.
- Ensure contextual actions are relevant to the current page.

## 5. Responsive Behavior

- Preserve essential global controls on smaller screens.
- Hide or reposition secondary controls when space is limited.
- Use a compact search interaction when a full search field cannot fit.
- Prevent controls from overlapping the page title.
- Maintain usable touch targets.
- Account for the mobile navigation pattern.

## 6. Accessibility

- Use a semantic header landmark.
- Provide descriptive accessible names for icon-only controls.
- Expose unread notification status to assistive technologies.
- Support keyboard navigation.
- Maintain visible focus indicators.
- Ensure menus opened from the topbar are keyboard accessible.
- Preserve a logical reading and focus order.

## 7. Design Token Dependencies

- `color.background.surface`
- `color.background.canvas`
- `color.text.primary`
- `color.text.secondary`
- `color.border.subtle`
- `spacing.3`
- `spacing.4`
- `borderRadius.md`
- `fontSize.body`
- `fontWeight.medium`
- `elevation.none`

## 8. Validation Checklist

- [ ] Shared header structure is consistent across screens.
- [ ] Page title reflects the current route.
- [ ] Global controls have clear purposes.
- [ ] Notification state is communicated correctly.
- [ ] Profile menu behavior is defined.
- [ ] Contextual actions are relevant and not duplicated.
- [ ] Responsive layouts preserve essential controls.
- [ ] Keyboard and screen-reader accessibility are supported.
- [ ] Uses design tokens consistently.