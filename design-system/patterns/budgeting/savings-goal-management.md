# Savings Goal Management Pattern

## 1. Purpose

Defines how users create, monitor, and manage personal savings goals.

The experience should make progress understandable and help users track their targets without confusing savings goals with account balances or monthly budgets.

## 2. Page Structure

Recommended content order:

1. Page heading
2. Total savings balance
3. Monthly savings growth
4. Create goal action
5. Savings goal cards
6. Goal progress and target details



## 3. Savings Overview

Display a summary of the user's savings activity.

Potential metrics:
- Total amount saved toward goals.
- Savings growth during the selected month.

Guidelines:
- Define exactly what contributes to the total savings balance.
- Avoid treating the total as the user's entire account balance.
- Use consistent currency formatting.
- Ensure monthly growth uses a clearly defined comparison period.
- Handle users who have not created any goals.

## 4. Goal Creation

Allow users to create a savings goal.

Potential fields:
- Goal name
- Target amount
- Target date, if supported
- Optional description
- Optional visual identifier

Guidelines:
- Clearly mark required and optional fields.
- Validate that the target amount is greater than zero.
- Validate dates where applicable.
- Prevent invalid or incomplete submissions.
- Explain validation errors near the relevant fields.
- Confirm successful creation only after the operation succeeds.

The final field list must match the implemented product requirements.

## 5. Goal Cards

Each goal card should communicate:

- Goal name
- Target amount
- Current saved amount
- Remaining amount
- Progress percentage
- Progress indicator
- Target date, if available

Guidelines:
- Make the saved amount and target amount easy to distinguish.
- Calculate remaining amount consistently.
- Calculate progress using the saved amount divided by the target amount.
- Cap visual progress at 100% while preserving accurate underlying values.
- Handle completed goals distinctly.
- Avoid showing misleading progress when the goal has insufficient or invalid data.

## 6. Goal Management Actions

Where supported, users may:
- View goal details.
- Edit goal information.
- Add savings contributions.
- Delete or archive a goal.

Guidelines:
- Make each action clearly identifiable.
- Confirm destructive actions.
- Avoid implying that editing a goal automatically moves money between accounts.
- Show clear feedback after successful or failed operations.
- Keep goal totals synchronized with their underlying records.

## 7. Progress and Financial Accuracy

Maintain clear distinctions between:

- Account balance: Money held in a financial account.
- Budget: A spending limit for a defined period or category.
- Savings goal: A target amount the user intends to save.

A goal's saved amount must have a clearly defined source and update process.

Do not assume that creating a goal automatically reserves money or transfers funds.

## 8. Empty, Loading, and Error States

Provide appropriate states for:

- No goals created.
- Goals loading.
- Goal creation failure.
- Contribution failure.
- Goal update failure.
- No savings activity during the selected month.

Use helpful empty-state guidance to explain how users can create their first goal.

## 9. Responsive Behavior

- Display goal cards in a responsive grid on larger screens.
- Stack cards on narrow screens.
- Keep progress indicators readable.
- Preserve access to goal actions on mobile.
- Prevent long goal names and large currency values from breaking layouts.

## 10. Accessibility

- Provide accessible names for goal actions.
- Communicate progress with text as well as color.
- Ensure progress indicators expose their values to assistive technologies.
- Maintain sufficient contrast.
- Support keyboard navigation.
- Use clear labels for financial amounts and dates.

## 11. Validation Checklist


- [ ] Total savings balance has a defined calculation.
- [ ] Monthly savings growth has a defined period and calculation.
- [ ] Goal creation validates required fields.
- [ ] Goal cards display accurate financial values.
- [ ] Progress calculations handle completed goals correctly.
- [ ] Goal actions match implemented capabilities.
- [ ] Savings goals remain distinct from budgets and account balances.
- [ ] Empty, loading, and error states are handled.
- [ ] Responsive and accessibility requirements are satisfied.