# Smart Personal Expense Tracker — Project Instructions

## 1. Project Overview

Build a professional Smart Personal Expense Tracker using the existing project.

The goal is to finish and ship the current product. Do not expand the scope unnecessarily.

## 2. Technology Stack

- Frontend: React
- Styling: Tailwind CSS
- Backend: Existing Express.js application
- Database: Existing MongoDB database

Inspect the existing repository before making changes. Reuse the current setup and dependencies. Do not recreate working parts of the project.

## 3. Design System

The design system is located in `design-system/`.

Use it as the design reference.

Important starting points:

- `design-system/README.md`
- `design-system/documentation/01-product-overview.md`
- `design-system/documentation/00-screen-inventory.md`
- `design-system/tokens/primitives.json`
- `design-system/tokens/semantic.json`
- `design-system/tokens/typography.json`
- `design-system/tokens/themes.json`
- `design-system/components/`
- `design-system/patterns/`

Read the relevant component and pattern specifications before implementing a feature. Do not read every document unnecessarily.

## 4. Design Requirements

- Follow the existing navy-based visual identity.
- Use the established color, typography, spacing, radius, and shadow tokens.
- Build reusable React components where reuse is genuinely useful.
- Maintain consistent layouts, spacing, and interaction patterns.
- Support responsive desktop, tablet, and mobile layouts.
- Include loading, empty, error, and success states where relevant.
- Make financial information easy to scan and understand.
- Do not invent new design patterns when an existing specification applies.

## 5. Development Rules

- Use the existing frontend structure and conventions.
- Use functional React components and hooks.
- Use Tailwind CSS for styling.
- Keep components understandable and maintainable.
- Avoid unnecessary abstractions and overengineering.
- Do not add dependencies without a clear reason.
- Do not replace existing working backend functionality.
- Inspect existing API routes and data models before integrating frontend features.
- Never invent API endpoints, fields, or business rules.
- Ask for clarification when a missing product decision would materially affect implementation.

## 6. Implementation Workflow

Work incrementally, one feature at a time.

For each feature:

1. Inspect the relevant design specification and existing code.
2. Identify the required components and API integration.
3. Explain the implementation approach briefly.
4. Implement the feature.
5. Test its main interactions and relevant edge cases.
6. Report changed files and any remaining issues.

Do not implement the entire application in one massive change.

Do not move to the next feature until the current one has been reviewed.

## 7. Scope Control

The current product is the priority.

- Do not introduce unnecessary features.
- Do not redesign approved screens without a clear reason.
- Do not change database schemas or backend contracts without justification.
- Record unresolved product questions rather than inventing answers.
- Prefer working software over excessive documentation.

## 8. First Task

Before writing or changing code:

1. Inspect the existing repository structure.
2. Identify the React frontend entry point and current setup.
3. Identify the existing Tailwind CSS configuration and version.
4. Inspect the existing Express API structure and relevant endpoints.
5. Review the design-system README, product overview, and screen inventory.
6. Report what already exists, what is missing, and a practical implementation order.

**For this first task, do not modify any files.**














