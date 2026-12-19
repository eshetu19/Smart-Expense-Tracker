# Iconography System — Smart Personal Expense Tracker



## 1. Purpose

The iconography system defines the visual style, sizing, usage, and consistency rules for icons throughout the application.

It must ensure:
- Consistent icon appearance.
- Clear visual communication.
- Predictable icon sizing.
- Consistent stroke weight.
- Accessibility and usability.
- Compatibility with the application's professional fintech identity.

## 2. Icon Style

### Recommended direction

Use a consistent outline-based icon system.

Characteristics:
- Clean geometric shapes.
- Consistent stroke weight.
- Simple and recognizable silhouettes.
- Minimal decorative details.
- Clear visual distinction between related icons.

Avoid mixing filled, outlined, hand-drawn, and decorative icon styles without a defined reason.

## 3. Icon Library

Initial recommendation: Lucide Icons

Lucide provides a consistent collection of lightweight, outline-based icons.

Reference: https://lucide.dev/icons/

The final icon library must be confirmed before implementation.

## 4. Icon Size Scale
.........................................................
| Token | Size | Intended use                           |
.........................................................                                               
| XS    | 12px | Compact supporting indicators          |
| SM    | 16px | Small controls and metadata            |
| MD    | 20px | Standard interface icons               |
| LG    | 24px | Navigation and prominent controls      |
| XL    | 32px | Feature illustrations and empty states |
| 2XL   | 40px | Large visual indicators                |
.........................................................
Use the smallest size that remains clearly recognizable.

## 5. Stroke Weight

Maintain consistent stroke weight throughout the interface.

Initial recommendations:
- Standard icons: 2px stroke.
- Small icons: Visually consistent with standard icons.
- Filled icons: Only when specifically justified by the component or state.

Avoid changing stroke weight arbitrarily.

## 6. Icon Categories

### Navigation
- Dashboard
- Transactions
- Budgets
- Analytics
- Goals
- Settings

### Financial Operations
- Income
- Expense
- Transfer
- Savings
- Wallet
- Accounts

### Actions
- Add
- Edit
- Delete
- Search
- Filter
- Export
- Download
- More options

### Status and Feedback
- Success
- Warning
- Error
- Information
- Loading

### Transaction Categories
- Food
- Transportation
- Shopping
- Entertainment
- Healthcare
- Education
- Housing
- Utilities

## 7. Icon Usage Guidelines

- Use icons with consistent visual meaning.
- Prefer recognizable icons over abstract symbols.
- Use text labels alongside ambiguous icons.
- Maintain consistent icon alignment.
- Use approved semantic colors.
- Avoid using icons purely for decoration.
- Do not use multiple unrelated icons to represent the same action.
- Ensure interactive icons have appropriate clickable areas.

## 8. Accessibility Requirements

- Decorative icons should be hidden from assistive technologies where appropriate.
- Meaningful icons must have accessible labels.
- Icon-only buttons must have accessible names.
- Icons must have sufficient contrast against their backgrounds.
- Do not communicate important financial information through icons alone.

## 9. Icon and Component Consistency

Icons must integrate consistently with:
- Buttons.
- Form fields.
- Navigation items.
- Transaction rows.
- Financial summary cards.
- Status badges.
- Empty states.
- Notifications.

## 10. Validation Checklist

- [ ] Icon library selected.
- [ ] Icon style established.
- [ ] Icon size scale defined.
- [ ] Stroke weight defined.
- [ ] Navigation icons identified.
- [ ] Financial operation icons identified.
- [ ] Transaction category icons identified.
- [ ] Accessibility rules documented.
- [ ] Icon consistency checked across all five modules.

