## Typography System — Smart Personal Expense Tracker



1. Purpose

The typography system establishes a consistent typographic language throughout the application.

It must provide:

- Clear information hierarchy.
- Excellent readability.
- Consistent visual presentation.
- Strong distinction between headings, body text, labels, and financial figures.
- Responsive typography across screen sizes.

2. Typeface

Primary typeface: poppins

poppins is selected as the application's primary typeface because of its readability, modern appearance, and suitability for data-intensive interfaces.

Font source: https://fonts.google.com/specimen/poppins

## Font weights

Weight| Name    | Intended use
400   | Regular | Body text and descriptions
500   | Medium  | Labels, navigation, secondary emphasis
600   | Semibold| Headings and card titles
700   | Bold    | Major financial figures and strong emphasis

Avoid unnecessary font-weight variations within individual components.

3. Typography Scale

All sizes are specified in pixels. Line heights are also specified in pixels.

Style  | Font size| Weight| Line height| Letter spacing
Display| 32px| 700| 40px| -0.8px
H1| 28px| 600| 36px| -0.5px
H2| 24px| 600| 32px| -0.3px
H3| 20px| 600| 28px| -0.2px
H4| 18px| 600| 26px| 0px
Body Large| 16px| 400| 24px| 0px
Body Default| 14px| 400| 20px| 0px
Body Small| 13px| 400| 18px| 0px
Caption| 12px| 400| 16px| 0px
Label Default| 13px| 500| 18px| 0px
Label Small| 12px| 500| 16px| 0px

4. Financial Typography

Financial figures are among the most important information elements in this application.

They require a dedicated typographic hierarchy.

Style            | Font size| Weight| Intended use
Balance          | 32px     | 700| Main available balance
Financial Large  | 24px     | 600| Major financial summaries
Financial Medium | 18px     | 600| Category totals and card values
Financial Default| 14px     | 500| Transaction amounts
Financial Small  | 12px     | 500| Supporting financial figures

Financial number requirements

- Use tabular numerals for financial values.
- Maintain consistent currency formatting.
- Align financial values consistently in transaction lists and tables.
- Support negative values and different currency lengths without breaking layouts.
- Use semantic color tokens alongside financial figures where appropriate.

Implementation reference:

"font-variant-numeric: tabular-nums;"

5. Responsive Typography

The typography system must adapt to smaller screens without sacrificing readability.

Style       | Desktop| Mobile
Display     | 32px| 28px
H1          | 28px| 24px
H2          | 24px| 20px
H3          | 20px| 18px
H4          | 18px| 18px
Body Large  | 16px| 16px
Body Default| 14px| 14px
Body Small  | 13px| 13px
Caption     | 12px| 12px

6. Typography Usage Rules

- Use poppins consistently across the application.
- Maintain a clear and predictable heading hierarchy.
- Use approved typography styles rather than arbitrary font sizes.
- Use Regular for ordinary reading content.
- Use Medium for labels and navigation.
- Use Semibold for headings and important component titles.
- Reserve Bold for major financial figures and strong emphasis.
- Avoid excessive uppercase text.
- Avoid long paragraphs with unnecessarily wide line lengths.
- Ensure sufficient contrast between text and backgrounds.
- Prevent text clipping and overlapping in responsive layouts.

7. Financial Information Hierarchy

Financial figures should have stronger visual prominence than ordinary supporting text.

For example:

- Primary balance: Balance style.
- Monthly income and expense summaries: Financial Large.
- Category totals: Financial Medium.
- Individual transaction amounts: Financial Default.
- Supporting dates and metadata: Caption or Body Small.

The hierarchy must remain consistent across Dashboard, Transactions, Budgets, Analytics, and Goals.

8. Accessibility Requirements
- Maintain readable text sizes.
- Meet WCAG AA contrast requirements.
- Do not communicate information through typography weight or color alone.
- Support text scaling without breaking layouts.
- Ensure labels and form descriptions remain readable.
- Avoid truncating important financial information.

9. Validation Checklist

- [ ] poppins established as the primary typeface.
- [ ] Font weights defined.
- [ ] Typography scale reviewed.
- [ ] Heading hierarchy established.
- [ ] Financial typography defined.
- [ ] Tabular numerals specified.
- [ ] Responsive typography established.
- [ ] Accessibility requirements documented.
- [ ] Typography consistency checked across all five modules.

