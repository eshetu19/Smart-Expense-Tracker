
import { useState } from "react";
import { Link } from "react-router-dom";
import { RotateCcw } from "lucide-react";
import authApi from "../../api/auth.api";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isSubmitting) return;

    setIsSubmitting(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      await authApi.forgotPassword(email.trim().toLowerCase());

      setSuccessMessage(
        "If an account with that email exists, a password reset link has been sent."
      );
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          "We couldn't process your request. Please try again."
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
            <RotateCcw size={24} strokeWidth={2.2} />
          </div>

          <h1 className="text-2xl font-semibold leading-8 tracking-tight text-text-primary">
            Forgot your password?
          </h1>

          <p className="mx-auto mt-1 max-w-sm text-sm leading-6 text-text-secondary">
            Enter your email address to receive a reset link.
          </p>
        </header>

        <section className="rounded-xl border border-border-default bg-surface p-5 sm:p-6">
          {successMessage && (
            <div
              role="status"
              className="mb-5 rounded-default border border-income/25 bg-income-subtle px-3 py-3 text-xs leading-5 text-income-dark"
            >
              <div className="flex items-start gap-2">
                <span
                  className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-income"
                  aria-hidden="true"
                >
                  ✓
                </span>
                <p>{successMessage}</p>
              </div>
            </div>
          )}

          {errorMessage && (
            <div
              role="alert"
              className="mb-5 rounded-default border border-expense/30 bg-expense-subtle px-3 py-3 text-sm text-expense"
            >
              {errorMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email address"
              name="email"
              type="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setErrorMessage("");
                setSuccessMessage("");
              }}
              placeholder="Enter your email address"
              autoComplete="email"
              required
              disabled={isSubmitting}
              className="h-12"
            />

            <Button
              type="submit"
              size="lg"
              loading={isSubmitting}
              disabled={!email.trim() || isSubmitting}
              className="min-h-12 w-full text-sm"
            >
              Send reset link
            </Button>
          </form>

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

export default ForgotPassword;
