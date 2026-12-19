# Authentication Form Pattern

## 1. Purpose

Defines consistent layouts and interaction behavior for user authentication workflows.

Required flows:
- Sign in
- Sign up
- Email verification
- Forgot password
- Password reset

## 2. Layout Structure

1. Application logo or brand identity
2. Page heading
3. Short supporting description
4. Form fields
5. Primary submit action
6. Secondary authentication links
7. Optional alternative authentication methods
8. Footer with relevant legal or support links

## 3. Sign In

Required fields:
- Email address
- Password

Supporting elements:
- Remember me
- Forgot password link
- Sign-in button
- Link to create an account

Behavior:
- Validate required fields.
- Validate email format.
- Provide clear authentication failure feedback.
- Never reveal whether a password is correct through an unsafe error message.
- Prevent duplicate submissions.
- Preserve the email value after a failed attempt when appropriate.

## 4. Sign Up

Required fields should follow the actual registration requirements.

Potential fields:
- Full name
- Email address
- Password
- Password confirmation, if required

Behavior:
- Validate required fields.
- Explain password requirements before or during entry.
- Provide password visibility controls.
- Prevent duplicate submissions.
- Display field-level validation.
- Communicate successful account creation and the next step.

## 5. Email Verification

Elements:
- Clear verification instructions
- Email destination, partially masked where appropriate
- Verification code or link interaction, according to the implemented backend flow
- Resend verification action
- Success and failure feedback

Behavior:
- Communicate expiration and resend restrictions when applicable.
- Prevent repeated resend requests within restricted intervals.
- Provide a clear recovery path for invalid or expired verification attempts.

## 6. Forgot Password and Reset Password

Forgot password:
- Email input
- Submit action
- Link back to sign in
- Neutral confirmation feedback that does not disclose whether an account exists

Reset password:
- New password input
- Password confirmation, if required
- Password requirement guidance
- Submit action
- Success and failure feedback

## 7. Validation and Error Handling

- Validate fields before submission where appropriate.
- Display errors close to the relevant fields.
- Use clear and actionable messages.
- Preserve user-entered values when safe.
- Provide a form-level error for general failures.
- Distinguish validation errors from authentication and network errors.
- Do not expose internal server errors or sensitive authentication details.

## 8. Responsive Behavior

- Use a focused, readable form layout.
- Constrain form width on larger screens.
- Use available viewport width on mobile with appropriate page padding.
- Keep primary actions easy to reach.
- Prevent keyboard and viewport interactions from hiding important fields or actions.

## 9. Accessibility

- Associate every field with a visible label.
- Provide accessible validation messages.
- Support keyboard navigation.
- Use appropriate input types and autocomplete attributes.
- Ensure password visibility controls have descriptive accessible names.
- Announce submission results appropriately.
- Maintain visible focus indicators and sufficient contrast.

## 10. Design Token Dependencies

- `color.background.canvas`
- `color.background.surface`
- `color.text.primary`
- `color.text.secondary`
- `color.brand.primary`
- `color.status.error`
- `color.status.success`
- `color.border.default`
- `color.border.focus`
- `spacing.3`
- `spacing.4`
- `spacing.5`
- `spacing.6`
- `borderRadius.md`
- `fontSize.body`
- `fontSize.heading-2`
- `fontWeight.medium`
- `fontWeight.semibold`

## 11. Validation Checklist

- [ ] All required authentication flows are represented.
- [ ] Form fields match actual backend requirements.
- [ ] Validation and error states are defined.
- [ ] Password visibility and password guidance are handled.
- [ ] Authentication feedback does not expose sensitive information.
- [ ] Verification and recovery flows are clear.
- [ ] Responsive layouts are usable.
- [ ] Accessibility requirements are satisfied.
- [ ] Uses design tokens consistently.