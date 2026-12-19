# Spacing and Layout Usage Guidelines

## 1. Purpose

Define consistent rules for applying spacing, alignment, grids, and page layouts across the Smart Personal Expense Tracker.

The goal is to create predictable visual rhythm, clear content grouping, and layouts that adapt to different screen sizes.

## 2. Use the Spacing Scale

Use the spacing tokens defined in `tokens/spacing.json`.

The system is based on a 4px spacing unit.
........................
| Token        | Value |
........................
| `spacing.0`  | 0px   |
| `spacing.1`  | 4px   |
| `spacing.2`  | 8px   |
| `spacing.3`  | 12px  |
| `spacing.4`  | 16px  |
| `spacing.5`  | 20px  |
| `spacing.6`  | 24px  |
| `spacing.8`  | 32px  |
| `spacing.10` | 40px  |
| `spacing.12` | 48px  |
| `spacing.16` | 64px  |
| `spacing.20` | 80px  |
........................
Avoid arbitrary spacing values when an existing token provides the required spacing.

## 3. Spacing Hierarchy

Use spacing to communicate relationships.

Recommended starting points:

- Icon and label: 8px.
- Form label and input: 8px.
- Between form fields: 16–20px.
- Card internal padding: 20–24px.
- Card title and content: 16px.
- Between related cards: 16–24px.
- Between page sections: 24–32px.



## 4. Page Layout

Maintain a consistent page structure:

1. Application navigation.
2. Page header and primary actions.
3. Main page content.
4. Supporting content where applicable.

Guidelines:
- Align page content consistently.
- Use consistent page padding.
- Maintain clear separation between major sections.
- Avoid unnecessary nested containers.
- Use flexible layouts rather than fixed positioning for normal content.

## 5. Grid System

Use the documented responsive grid as the starting point:

- Desktop: 12 columns.
- Tablet: 8 columns.
- Mobile: 4 columns.

Use grid layouts when content requires structured alignment.

Not every screen needs to fill every column. Prioritize the content hierarchy and actual wireframe requirements.

## 6. Page Padding

Initial recommendations:
...........................
| Viewport | Page padding |
...........................
| Desktop  | 32px         |
| Tablet   | 24px         |
| Mobile   | 16px         |
...........................
Maintain consistent alignment between page headings, cards, charts, and other content.



## 7. Component Spacing

- Use consistent internal padding within repeated components.
- Keep related information visually grouped.
- Separate unrelated content with larger spacing.
- Align labels and values consistently.
- Avoid excessive whitespace that hides important financial information.
- Avoid dense layouts that make financial data difficult to scan.

## 8. Responsive Layout

- Use flexible widths and grid behavior.
- Stack content when horizontal space becomes insufficient.
- Prevent horizontal overflow.
- Preserve the hierarchy of important financial metrics.
- Adapt navigation to smaller screens.
- Ensure charts, tables, and forms remain usable.

## 9. Alignment

Use consistent alignment rules:

- Align related cards and content edges.
- Keep financial amounts consistently aligned.
- Use tabular numerals for comparable numerical values.
- Align form labels and controls consistently.
- Avoid inconsistent spacing between repeated elements.

## 10. Prohibited Practices

Avoid:
- Arbitrary spacing values without justification.
- Inconsistent page padding.
- Excessive nested containers.
- Fixed dimensions that break responsive layouts.
- Using spacing as a substitute for clear component hierarchy.
- Applying the same spacing to every relationship regardless of importance.

## 11. Validation Checklist

- [ ] Spacing tokens are used consistently.
- [ ] Related elements are grouped appropriately.
- [ ] Page padding is consistent.
- [ ] Grid behavior matches the viewport.
- [ ] Cards and sections have clear visual separation.
- [ ] Financial values align consistently.
- [ ] Responsive layouts avoid overflow.
- [ ] Spacing supports the content hierarchy.
- [ ] Final measurements are checked against approved Figma screens.