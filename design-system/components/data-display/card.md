# Card

## 1. Purpose

Groups related information and actions into a visually distinct content container.

Use cases:
- Dashboard financial summary cards
- Income and expense summaries
- Budget cards
- Savings goal cards
- Analytics sections
- Transaction information

## 2. Variants

- Default: Standard content container.
- Interactive: Entire card or a defined area is clickable.
- Metric: Highlights a financial value or key statistic.
- Outlined: Uses a visible border without prominent elevation.
- Elevated: Uses a shadow to distinguish the card from its surroundings.

## 3. Anatomy

1. Card container
2. Optional header
3. Optional title and description
4. Main content
5. Optional supporting information
6. Optional footer or actions

Not every card requires every element.

## 4. Sizes and Spacing
...................................
| Property              | Default |
...................................
| Padding               | 20px    |
| Border Radius         | 12px    |
| Border Width          | 1px     |
| Header-to-content gap | 16px    |
...................................
Use the existing spacing and border tokens rather than hardcoding values during implementation.

## 5. Behavior

- Group information that belongs together.
- Maintain consistent internal spacing.
- Interactive cards must provide clear hover and focus feedback.
- Avoid making an entire card clickable when it contains multiple independent actions.
- Ensure actions inside a card remain independently usable.
- Use appropriate loading and empty states for data-driven cards.
- Avoid unnecessary nesting of cards.
- Do not use elevation as the only way to communicate hierarchy.

## 6. Responsive Behavior

- Adapt card width to the available layout.
- Stack cards when the viewport becomes narrow.
- Preserve readable content and financial values.
- Avoid excessive fixed heights.
- Allow card content to expand naturally.
- Maintain consistent gaps between cards.

## 7. Accessibility

- Use appropriate semantic structure.
- Interactive cards must be keyboard accessible.
- Provide clear accessible names for card actions.
- Do not make non-interactive cards appear clickable.
- Maintain logical heading hierarchy.
- Ensure financial values and supporting information remain understandable to assistive technologies.

## 8. Design Token Dependencies

- `color.background.surface`
- `color.text.primary`
- `color.text.secondary`
- `color.border.default`
- `spacing.5`
- `spacing.4`
- `borderRadius.lg`
- `borderWidth.thin`
- `elevation.none`

## 9. Validation Checklist

- [ ] Supports the required card variants.
- [ ] Groups related content logically.
- [ ] Uses consistent padding and spacing.
- [ ] Handles interactive and non-interactive behavior correctly.
- [ ] Avoids unnecessary nesting.
- [ ] Adapts to mobile and desktop layouts.
- [ ] Maintains accessible semantic structure.
- [ ] Uses design tokens consistently.