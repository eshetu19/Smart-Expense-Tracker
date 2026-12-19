# Link Component

Category: Actions  


## 1. Purpose

Links provide navigation to another page, section, resource, or external destination.

They allow users to move through the application without presenting navigation as a button action.

## 2. Variants

### Primary Link
- Uses the primary brand color.
- Used for important navigation and contextual references.

### Secondary Link
- Uses a neutral text color.
- Used for supporting navigation.

### Subtle Link
- Uses a lower-emphasis text treatment.
- Used for secondary information and less prominent navigation.

### Destructive Link
- Uses the semantic error color.
- Reserved for navigation or actions associated with destructive operations, where a link is appropriate.

## 3. Sizes
......................................
| Size     | Font size | Line height |
......................................
| Small    | 12px      | 16px        |
| Medium   | 14px      | 20px        |
| Large    | 16px      | 24px        |
......................................
## 4. Anatomy

A link may contain:

1. Text label.
2. Leading icon (optional).
3. Trailing icon (optional).

Icons should clarify the destination or behavior rather than decorate the link unnecessarily.

## 5. Visual States

- Default
- Hover
- Focus
- Active
- Visited, where relevant
- Disabled, only where the underlying navigation can genuinely be unavailable

## 6. Interaction Behavior

- Navigate to the specified destination.
- Preserve expected browser navigation behavior.
- External links should be distinguishable where appropriate.
- Avoid using links for operations that modify data.
- Do not trigger unrelated actions when a link is activated.

## 7. Responsive Behavior

- Allow links to wrap when necessary.
- Maintain readable spacing in navigation groups.
- Ensure touch targets are sufficiently usable on mobile.
- Avoid text overflow and clipped labels.

## 8. Accessibility

- Use semantic anchor elements for navigation.
- Provide descriptive link text.
- Avoid vague labels such as "Click here."
- Support keyboard navigation.
- Maintain visible focus indicators.
- External links should communicate their destination when necessary.

## 9. Design Token Dependencies

- `color.brand.primary`
- `color.text.primary`
- `color.text.secondary`
- `color.status.error`
- `fontSize.body`
- `fontSize.body-large`
- `fontSize.caption`
- `fontWeight.medium`

## 10. Usage Guidelines

- Use links for navigation.
- Use buttons for actions.
- Prefer descriptive text over ambiguous icons.
- Avoid excessive underlining when the link is clearly distinguishable through its visual treatment.
- Maintain consistent link styling across the application.

