# Skeleton Loader

## 1. Purpose

Provides a temporary visual placeholder that represents the structure of content while actual data is loading.

Use cases:
- Dashboard summary cards
- Transaction lists
- Analytics charts
- Budget cards
- Savings goal cards
- Profile information

## 2. Variants

- Text: Placeholder for text lines.
- Circular: Placeholder for avatars or circular elements.
- Rectangular: Placeholder for cards, images, and chart areas.
- Composite: Combination of multiple skeleton shapes representing a complete component layout.

## 3. Anatomy

1. Placeholder shape
2. Optional animation
3. Optional grouped skeleton elements

Skeleton dimensions should approximate the actual content they represent.

## 4. Behavior

- Display while content is genuinely loading.
- Match the structure and approximate dimensions of the expected content.
- Replace the skeleton with actual content when loading completes.
- Use an appropriate empty state when loading succeeds but no data exists.
- Use an error state when loading fails.
- Avoid unnecessary skeleton flashes for extremely short loading operations.
- Do not use skeletons as substitutes for actual content indefinitely.

## 5. Animation

- Use a subtle shimmer or pulse animation when appropriate.
- Keep animation restrained.
- Respect the user's reduced-motion preference.
- Avoid excessive animation across multiple dashboard components.

## 6. Responsive Behavior

- Match the dimensions of the responsive content layout.
- Avoid layout shifts when skeletons are replaced.
- Adjust the number and arrangement of placeholder elements for smaller screens.

## 7. Accessibility

- Communicate loading status to assistive technologies.
- Avoid announcing every individual skeleton element.
- Use appropriate loading semantics on the containing region.
- Ensure decorative skeleton shapes are hidden from the accessibility tree where appropriate.
- Respect reduced-motion preferences.

## 8. Design Token Dependencies

- `color.background.surface-secondary`
- `color.border.subtle`
- `borderRadius.sm`
- `borderRadius.md`
- `spacing.2`
- `spacing.3`
- `spacing.4`

## 9. Validation Checklist

- [ ] Represents the expected content structure.
- [ ] Matches actual component dimensions.
- [ ] Replaces itself when loading completes.
- [ ] Distinguishes loading, empty, and error states.
- [ ] Avoids unnecessary layout shifts.
- [ ] Uses restrained animation.
- [ ] Respects reduced-motion preferences.
- [ ] Provides accessible loading information.
- [ ] Uses design tokens consistently.