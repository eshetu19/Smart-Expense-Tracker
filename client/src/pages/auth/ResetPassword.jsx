
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import authApi from "../../api/auth.api";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";
import logo from "../../assets/images/logooperch.jpg";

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
    <main className="flex min-h-screen items-center justify-center bg-canvas px-4 py-8 sm:px-6 sm:py-12">
      <section className="w-full max-w-md rounded-xl border border-border-default bg-surface p-5 shadow-sm sm:p-8">
        <Link to="/login" className="mb-8 flex items-center gap-3">
          <img
            src={logo}
            alt="Smart Expense Tracker"
            className="h-10 w-10 rounded-xl object-cover sm:h-11 sm:w-11"
          />
          <span className="text-sm font-semibold text-navy-900 sm:text-base">
            Smart Expense Tracker
          </span>
        </Link>

        {isSuccessful ? (
          <div className="space-y-5">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">
                Password updated
              </h1>

              <p className="mt-2 text-sm leading-6 text-text-secondary">
                Your password has been changed successfully. You can now
                sign in using your new password.
              </p>
            </div>

            <Link
              to="/login"
              className="inline-flex min-h-12 w-full items-center justify-center rounded-default bg-navy-900 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-navy-800 sm:text-base"
            >
              Continue to sign in
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-7">
              <h1 className="text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">
                Create a new password
              </h1>

              <p className="mt-2 text-sm leading-6 text-text-secondary">
                Choose a new password for your account. Use between 8 and
                100 characters.
              </p>
            </div>

            {!token && (
              <div
                role="alert"
                className="mb-5 rounded-default border border-expense/30 bg-expense-subtle px-4 py-3 text-sm text-expense"
              >
                This password reset link is missing its token. Please
                request a new reset link.
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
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
                  placeholder="Enter your new password"
                  autoComplete="new-password"
                  required
                  disabled={isSubmitting || !token}
                  className="pr-11"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  disabled={isSubmitting}
                  className="absolute right-3 top-[38px] rounded p-1 text-text-secondary hover:text-navy-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-900"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              <div className="relative">
                <Input
                  label="Confirm new password"
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(event) => {
                    setConfirmPassword(event.target.value);
                    setErrorMessage("");
                  }}
                  placeholder="Confirm your new password"
                  autoComplete="new-password"
                  required
                  disabled={isSubmitting || !token}
                  className="pr-11"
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
                  disabled={isSubmitting}
                  className="absolute right-3 top-[38px] rounded p-1 text-text-secondary hover:text-navy-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-900"
                >
                  {showConfirmPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="rounded-default border border-expense/30 bg-expense-subtle px-4 py-3 text-sm text-expense"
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
                className="min-h-12 w-full"
              >
                Reset password
              </Button>
            </form>
          </>
        )}

        <p className="mt-8 text-center text-sm text-text-secondary">
          <Link
            to="/login"
            className="font-semibold text-navy-900 hover:underline"
          >
            Back to sign in
          </Link>
        </p>
      </section>
    </main>
  );
}

export default ResetPassword;
