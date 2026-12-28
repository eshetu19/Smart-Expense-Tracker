
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Eye, EyeOff, KeyRound } from "lucide-react";
import authApi from "../../api/auth.api";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";

function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isSuccessful, setIsSuccessful] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isSubmitting) return;

    setErrorMessage("");

    if (!token) {
      setErrorMessage(
        "This password reset link is invalid. Please request a new one."
      );
      return;
    }

    if (newPassword.length < 8 || newPassword.length > 100) {
      setErrorMessage("Password must be between 8 and 100 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);

    try {
      await authApi.resetPassword(token, newPassword);
      setIsSuccessful(true);
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          "The reset link is invalid or has expired. Please request a new one."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas px-4 py-10 sm:px-6">
      <div className="w-full max-w-[440px]">
        <header className="mb-6 text-center sm:mb-7">
          <div
            className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-navy-900 text-white"
            aria-hidden="true"
          >
            <KeyRound size={24} strokeWidth={2.2} />
          </div>

          <h1 className="text-2xl font-semibold leading-8 tracking-tight text-text-primary">
            {isSuccessful ? "Password updated" : "Set a new password"}
          </h1>

          <p className="mx-auto mt-1 max-w-sm text-sm leading-6 text-text-secondary">
            {isSuccessful
              ? "Your password has been changed successfully. You can now sign in."
              : "Choose an 8–100 character password for your account."}
          </p>
        </header>

        <section className="rounded-xl border border-border-default bg-surface p-5 sm:p-6">
          {isSuccessful ? (
            <div className="space-y-4">
              <div
                role="status"
                className="rounded-default border border-income/25 bg-income-subtle px-4 py-3 text-sm leading-6 text-income-dark"
              >
                Your password has been updated successfully.
              </div>

              <Link
                to="/login"
                className="flex min-h-12 w-full items-center justify-center rounded-default bg-navy-900 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-navy-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-900 focus-visible:ring-offset-2"
              >
                Continue to sign in
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {!token && (
                <div
                  role="alert"
                  className="rounded-default border border-expense/30 bg-expense-subtle px-3 py-3 text-sm leading-5 text-expense"
                >
                  This password reset link is missing its token. Please
                  request a new reset link.
                </div>
              )}

              <div className="relative">
                <Input
                  label="New password"
                  name="newPassword"
                  type={showPassword ? "text" : "password"}
                  value={newPassword}
                  onChange={(event) => {
                    setNewPassword(event.target.value);
                    setErrorMessage("");
                  }}
                  placeholder="8–100 characters"
                  autoComplete="new-password"
                  required
                  disabled={isSubmitting || !token}
                  className="h-12 pr-12"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  disabled={isSubmitting || !token}
                  className="absolute right-2 top-[34px] flex h-9 w-9 items-center justify-center rounded-md text-text-secondary transition-colors hover:text-navy-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-900 disabled:cursor-not-allowed"
                >
                  {showPassword ? (
                    <EyeOff size={18} aria-hidden="true" />
                  ) : (
                    <Eye size={18} aria-hidden="true" />
                  )}
                </button>
              </div>

              <p className="-mt-2 text-xs leading-5 text-text-secondary">
                Must be 8–100 characters long.
              </p>

              <div className="relative">
                <Input
                  label="Confirm password"
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(event) => {
                    setConfirmPassword(event.target.value);
                    setErrorMessage("");
                  }}
                  placeholder="Re-enter password"
                  autoComplete="new-password"
                  required
                  disabled={isSubmitting || !token}
                  className="h-12 pr-12"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword((current) => !current)
                  }
                  aria-label={
                    showConfirmPassword
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                  aria-pressed={showConfirmPassword}
                  disabled={isSubmitting || !token}
                  className="absolute right-2 top-[34px] flex h-9 w-9 items-center justify-center rounded-md text-text-secondary transition-colors hover:text-navy-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-900 disabled:cursor-not-allowed"
                >
                  {showConfirmPassword ? (
                    <EyeOff size={18} aria-hidden="true" />
                  ) : (
                    <Eye size={18} aria-hidden="true" />
                  )}
                </button>
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="rounded-default border border-expense/30 bg-expense-subtle px-3 py-3 text-sm leading-5 text-expense"
                >
                  {errorMessage}
                </div>
              )}

              <Button
                type="submit"
                size="lg"
                loading={isSubmitting}
                disabled={
                  !token ||
                  !newPassword ||
                  !confirmPassword ||
                  isSubmitting
                }
                className="min-h-12 w-full text-sm"
              >
                Reset password
              </Button>
            </form>
          )}

          <div className="mt-5 border-t border-border-subtle pt-4">
            <Link
              to="/login"
              className="block text-center text-sm font-semibold text-navy-900 transition-colors hover:text-navy-700 focus-visible:outline-none focus-visible:underline"
            >
              Back to sign in
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}

export default ResetPassword;
