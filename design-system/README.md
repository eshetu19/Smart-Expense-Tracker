# Smart Personal Expense Tracker — Design System

Version: 1.0.0

## 1. Overview

This directory contains the design system for the Smart Personal Expense Tracker.

It establishes shared design foundations, design tokens, reusable components, page patterns, and implementation guidelines.

Its purpose is to maintain visual consistency, predictable interactions, accessibility, and a clear handoff between design and development.

## 2. Directory Structure

```text
design-system/
├── tokens/
├── foundations/
├── components/
│   ├── actions/
│   ├── forms/
│   ├── data-display/
│   ├── navigation/
│   ├── feedback/
│   ├── overlays/
│   └── visualization/
├── patterns/
│   ├── authentication/
│   ├── dashboard/
│   ├── transaction-management/
│   ├── budgeting/
│   ├── reporting/
│   └── onboarding/
├── guidelines/
├── documentation/
└── README.md
```

## 3. Where to Find Things

| Directory | Responsibility |
|---|---|
| `tokens/` | Machine-readable design values |
| `foundations/` | Core visual foundations |
| `components/` | Reusable UI component specifications |
| `patterns/` | Product-specific screen and workflow patterns |
| `guidelines/` | Rules for applying the design system |
| `documentation/` | Product context, architecture, handoff, and decisions |

## 4. Design Foundations

The system uses:

- poppins typography.
- Navy as the primary brand direction.
- Semantic color tokens.
- A 4px-based spacing scale.
- Consistent border, radius, and elevation tokens.
- Responsive layout rules.
- Purposeful motion and interaction states.

Refer to the foundation documents for detailed specifications.

## 5. Token Architecture

Tokens are organized into:

- `primitives.json`: raw palette values.
- `semantic.json`: meaning-based design tokens.
- `typography.json`: typography values.
- `spacing.json`: spacing and layout values.
- `borders.json`: border widths and radii.
- `shadows.json`: elevation values.
- `breakpoints.json`: responsive breakpoints.
- `components.json`: component-specific token references.
- `themes.json`: theme definitions.
- `index.json`: token collection metadata and file references.

Use semantic tokens in component implementations. Do not introduce duplicate values when an existing token already represents the requirement.

Token references and theme combinations must be validated during implementation; valid JSON syntax alone does not guarantee that every reference resolves correctly.

## 6. Component Usage

Before implementing a UI element:

1. Check the relevant component specification.
2. Reuse an existing component when appropriate.
3. Follow its documented variants and states.
4. Use design tokens.
5. Follow accessibility and responsive guidelines.
6. Avoid unnecessary component duplication.

## 7. Product Patterns

The patterns directory documents product-specific structures and workflows.

Current documented areas include:

- Authentication.
- Dashboard.
- Transaction management.
- Budget management.
- Analytics and reporting.
- Savings goal management.

Treat these documents as implementation guidance. Verify provisional requirements against the actual product behavior and backend contracts.

## 8. Implementation Rules

- Preserve the existing product scope.
- Follow the approved Figma designs.
- Use reusable components and semantic tokens.
- Maintain consistency across screens.
- Implement accessible and responsive behavior.
- Avoid introducing unnecessary dependencies or abstractions.
- Do not assume undocumented backend behavior.
- Document unresolved product decisions before making consequential changes.

## 9. Source of Truth

Use the following hierarchy when resolving conflicts:

1. Confirmed product requirements and decisions.

2. Current implementation and verified backend contracts.
3. Design-system component and pattern documentation.
4. Initial design proposals that still require validation.

When sources conflict, identify the discrepancy instead of silently inventing a new requirement.

## 10. Maintenance

When the design system changes:

- Update the relevant token or specification.
- Check affected components and screens.
- Avoid duplicate sources of truth.
- Keep documentation aligned with implementation.
- Validate both themes and responsive behavior where applicable.

