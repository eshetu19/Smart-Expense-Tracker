
import { useState } from "react";
import { Link } from "react-router-dom";
import authApi from "../../api/auth.api";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";
import logo from "../../assets/images/logooperch.jpg";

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

        <div className="mb-7">
          <h1 className="text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">
            Forgot your password?
          </h1>

          <p className="mt-2 text-sm leading-6 text-text-secondary">
            Enter the email address associated with your account. If an
            account exists, we'll send you a link to reset your password.
          </p>
        </div>

        {successMessage ? (
          <div
            role="status"
            className="space-y-5 rounded-default border border-border-default bg-canvas p-4"
          >
            <p className="text-sm leading-6 text-text-primary">
              {successMessage}
            </p>

            <Link
              to="/login"
              className="inline-flex text-sm font-semibold text-navy-900 hover:underline"
            >
              Back to sign in
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label="Email address"
              name="email"
              type="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setErrorMessage("");
              }}
              placeholder="Enter your email address"
              autoComplete="email"
              required
              disabled={isSubmitting}
            />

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
              disabled={!email.trim() || isSubmitting}
              className="min-h-12 w-full"
            >
              Send reset link
            </Button>
          </form>
        )}

        <p className="mt-8 text-center text-sm text-text-secondary">
          Remember your password?{" "}
          <Link
            to="/login"
            className="font-semibold text-navy-900 hover:underline"
          >
            Sign in
          </Link>
        </p>
      </section>
    </main>
  );
}

export default ForgotPassword;
