# Transaction List Item

## 1. Purpose

Displays an individual financial transaction in a compact, scannable format.

Use cases:
- Recent transactions on the Dashboard
- Transaction history
- Transaction search results
- Filtered transaction lists
- Related transactions in account details

## 2. Anatomy

1. Transaction container
2. Category icon or visual indicator
3. Transaction description or merchant
4. Category label
5. Transaction date or time
6. Transaction amount
7. Optional transaction status
8. Optional trailing action or navigation indicator

## 3. Content Rules

- Display a meaningful transaction description.
- Show the transaction amount with consistent currency formatting.
- Distinguish income and expenses clearly.
- Use a consistent date format within the same context.
- Display category information when available.
- Show transaction status only when it provides useful information.
- Handle missing descriptions or categories with sensible fallbacks.
- Do not assume every transaction has a merchant name.
- Do not display unnecessary metadata in compact lists.

## 4. Visual Treatment

- Use a clear hierarchy between description, category, date, and amount.
- Keep transaction amounts easy to scan.
- Use emerald for income amounts and coral for expense amounts.
- Use neutral styling for supporting information.
- Use category icons consistently.
- Avoid excessive borders and decorative elements.
- Provide subtle hover and focus feedback when the item is interactive.

## 5. Variants

- **Default:** Standard transaction row.
- **Compact:** Reduced vertical spacing for dense transaction lists.
- **Interactive:** Entire row navigates to transaction details.
- **Selectable:** Includes a selection control for supported bulk actions.
- **With Status:** Displays an additional transaction status indicator.

## 6. Behavior

- Interactive rows navigate to the relevant transaction details.
- Keep nested actions independent from row navigation.
- Prevent accidental navigation when users interact with nested controls.
- Support loading placeholders and empty states at the list level.
- Update displayed information when transaction data changes.
- Preserve selection state where bulk operations are supported.
- Do not imply that a transaction is completed when its status indicates otherwise.

## 7. Responsive Behavior

- Preserve the transaction description and amount as primary information.
- Reduce secondary metadata when horizontal space is limited.
- Prevent amounts from being clipped.
- Allow descriptions to truncate gracefully.
- Maintain usable touch targets.
- Keep row spacing consistent across screen sizes.

## 8. Accessibility

- Use a logical reading order.
- Ensure the transaction description and amount are accessible.
- Communicate income and expense meaning through text or semantic labels, not color alone.
- Provide accessible names for interactive controls.
- Support keyboard navigation when rows are interactive.
- Do not make non-interactive rows appear clickable.

## 9. Design Token Dependencies

- `color.background.surface`
- `color.background.surface-secondary`
- `color.text.primary`
- `color.text.secondary`
- `color.financial.income`
- `color.financial.expense`
- `color.border.subtle`
- `spacing.2`
- `spacing.3`
- `spacing.4`
- `borderRadius.md`
- `fontSize.body`
- `fontSize.caption`
- `fontWeight.medium`

## 10. Validation Checklist

- [ ] Description and amount are easy to identify.
- [ ] Income and expense are visually distinguishable.
- [ ] Currency and date formatting are consistent.
- [ ] Missing metadata has sensible fallbacks.
- [ ] Transaction status is represented accurately.
- [ ] Interactive and selectable behavior is clear.
- [ ] Nested actions do not trigger unintended navigation.
- [ ] Responsive layouts prevent important information from being clipped.
- [ ] Accessibility requirements are satisfied.
- [ ] Uses design tokens consistently.