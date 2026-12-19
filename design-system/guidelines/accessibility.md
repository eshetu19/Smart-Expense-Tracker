# Accessibility Guidelines

## 1. Purpose

Define accessibility requirements for the Smart Personal Expense Tracker.

The interface should be usable by people with different abilities, interaction methods, and assistive technologies.

Target standard: **WCAG 2.2 Level AA**.

## 2. Color and Contrast

- Normal text must meet a minimum contrast ratio of 4.5:1.
- Large text must meet a minimum contrast ratio of 3:1.
- Applicable non-text interface elements must meet the relevant contrast requirements.
- Do not use color as the only way to communicate information.
- Verify contrast in both light and dark themes.

Examples:
- Pair income and expense colors with labels or appropriate signs.
- Pair error colors with descriptive error messages.
- Use icons or text alongside status indicators.

## 3. Typography and Readability

- Use readable font sizes and line heights.
- Avoid unnecessarily small supporting text.
- Maintain clear heading hierarchy.
- Support browser zoom and text resizing.
- Prevent text from being clipped or hidden when enlarged.
- Use clear and understandable financial terminology.

## 4. Keyboard Accessibility

All interactive elements must be operable using a keyboard.

Requirements:
- Provide logical tab order.
- Show visible focus indicators.
- Support Enter and Space where appropriate.
- Support Escape to close dismissible overlays.
- Ensure focus remains manageable inside dialogs.
- Do not create keyboard traps.

## 5. Forms and Validation

- Provide visible labels for form controls.
- Associate labels with their inputs.
- Identify required fields clearly.
- Explain validation errors in text.
- Associate error messages with the relevant controls.
- Preserve entered information when validation fails where possible.
- Make error and success feedback available to assistive technologies.

## 6. Buttons and Interactive Elements

- Use semantic buttons for actions.
- Provide accessible names for icon-only buttons.
- Distinguish links from buttons by their purpose.
- Communicate disabled and loading states appropriately.
- Avoid interactions that depend only on hover.
- Provide sufficiently large pointer targets.

Target a minimum target size of 24 × 24 CSS pixels where WCAG exceptions do not apply. Prefer approximately 44 × 44 CSS pixels for comfortable touch interaction.

## 7. Charts and Financial Data

Charts must not rely on visual interpretation alone.

Requirements:
- Provide meaningful titles and descriptions.
- Include legends and readable labels.
- Provide text summaries or equivalent data representations.
- Distinguish income, expenses, and other financial categories using labels as well as color.
- Ensure important values are available to assistive technologies.
- Maintain understandable chart behavior at smaller screen sizes.

## 8. Tables and Transaction Lists

- Use semantic table markup for tabular data.
- Provide appropriate column headers.
- Ensure transaction information has a meaningful reading order.
- Do not rely exclusively on visual alignment to communicate relationships.
- Make sorting and pagination controls accessible.
- Provide understandable labels for transaction actions.

## 9. Navigation and Overlays

- Use semantic navigation landmarks.
- Identify the current page or selected navigation item.
- Ensure menus and popovers are keyboard accessible.
- Manage focus when opening and closing dialogs.
- Give dialogs accessible names and descriptions.
- Ensure dismiss controls have accessible labels.

## 10. Motion and Animation

- Respect reduced-motion preferences.
- Avoid unnecessary movement.
- Do not use animation as the only way to communicate state changes.
- Avoid flashing content that could trigger seizures.
- Keep transitions short and purposeful.

## 11. Responsive Accessibility

- Preserve usability at narrow viewport widths.
- Support zoom without loss of content or functionality.
- Avoid horizontal scrolling except where the content genuinely requires two-dimensional layout.
- Ensure touch targets remain usable.
- Preserve reading order when layouts change.

## 12. Accessibility Testing

Include accessibility checks during design and implementation.

Recommended checks:
- Keyboard-only navigation.
- Screen reader testing.
- Color contrast testing.
- Browser zoom and text resizing.
- Form error handling.
- Reduced-motion behavior.
- Responsive viewport testing.

Automated tools can help identify issues but do not replace manual testing.

## 13. Validation Checklist

- [ ] WCAG 2.2 AA requirements are considered.
- [ ] Text and interface contrast are checked.
- [ ] Color is not the only way information is communicated.
- [ ] Interactive elements support keyboard navigation.
- [ ] Focus indicators are visible.
- [ ] Forms have accessible labels and errors.
- [ ] Icon-only controls have accessible names.
- [ ] Charts provide text alternatives.
- [ ] Tables use meaningful structure.
- [ ] Dialogs and menus manage focus correctly.
- [ ] Reduced-motion preferences are respected.
- [ ] Responsive layouts preserve usability.