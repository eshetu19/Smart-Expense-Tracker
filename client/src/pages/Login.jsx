
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Input from "../components/common/Input";
import Button from "../components/common/Button";
import logo from "../assets/images/logooperch.jpg";

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }));

    if (errorMessage) {
      setErrorMessage("");
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");

    try {
      await login({
        email: formData.email.trim(),
        password: formData.password,
      });

      navigate("/dashboard", { replace: true });
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          "Unable to sign in. Please check your credentials and try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-canvas lg:grid lg:grid-cols-2">
      <section className="relative hidden min-h-screen flex-col justify-between overflow-hidden bg-navy-900 p-12 text-white lg:flex xl:p-16">
        <div className="relative z-10 flex items-center gap-3">
          <img
            src={logo}
            alt="Smart Expense Tracker"
            className="h-12 w-12 rounded-xl object-cover"
          />
          <span className="text-lg font-semibold tracking-tight">
            Smart Expense Tracker
          </span>
        </div>

        <div className="relative z-10 max-w-lg">
          <p className="mb-4 text-sm font-medium uppercase tracking-[0.18em] text-white/70">
            Personal finance management
          </p>

          <h1 className="text-4xl font-semibold leading-tight xl:text-5xl">
            Take control of your money with clarity.
          </h1>

          <p className="mt-6 max-w-md text-base leading-7 text-white/75">
            Keep track of your income and expenses, manage your budgets, and
            make steady progress toward your savings goals.
          </p>

          <div className="mt-10 space-y-4 text-sm text-white/85">
            <p className="flex items-center gap-3">
              <span className="flex h-6 w-6 items-center justify-center rounded-full border border-white/30">
                ✓
              </span>
              Understand where your money goes
            </p>

            <p className="flex items-center gap-3">
              <span className="flex h-6 w-6 items-center justify-center rounded-full border border-white/30">
                ✓
              </span>
              Keep your budgets organized
            </p>

            <p className="flex items-center gap-3">
              <span className="flex h-6 w-6 items-center justify-center rounded-full border border-white/30">
                ✓
              </span>
              Track your savings progress
            </p>
          </div>
        </div>

        <p className="relative z-10 text-xs text-white/60">
          Manage your finances with confidence.
        </p>

        <div
          aria-hidden="true"
          className="absolute -bottom-40 -right-32 h-96 w-96 rounded-full border border-white/10"
        />

        <div
          aria-hidden="true"
          className="absolute -bottom-24 -right-16 h-64 w-64 rounded-full border border-white/10"
        />
      </section>

      <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-8 lg:px-12">
        <div className="w-full max-w-md">
          <div className="mb-10 flex items-center gap-3 lg:hidden">
            <img
              src={logo}
              alt="Smart Expense Tracker"
              className="h-11 w-11 rounded-xl object-cover"
            />
            <span className="text-base font-semibold text-navy-900">
              Smart Expense Tracker
            </span>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">
              Welcome back
            </h2>

            <p className="mt-2 text-sm leading-6 text-text-secondary">
              Sign in to access your personal finance dashboard.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label="Email address"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email address"
              autoComplete="email"
              required
              disabled={isSubmitting}
            />

            <div className="relative">
              <Input
                label="Password"
                name="password"
                type={showPassword ? "text" : "password"}
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                autoComplete="current-password"
                className="pr-16"
                required
                disabled={isSubmitting}
              />

              <button
                type="button"
                onClick={() => setShowPassword((current) => !current)}
                className="absolute right-3 top-[38px] rounded px-1 py-1 text-xs font-medium text-text-secondary transition-colors hover:text-navy-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-900"
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            <div className="flex justify-end">
              <Link
                to="/forgot-password"
                className="text-sm font-medium text-navy-900 transition-colors hover:text-navy-700 focus-visible:outline-none focus-visible:underline"
              >
                Forgot password?
              </Link>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="rounded-default border border-expense/30 bg-expense-subtle px-4 py-3 text-sm text-expense-dark"
              >
                {errorMessage}
              </div>
            )}

            <Button
              type="submit"
              size="lg"
              loading={isSubmitting}
              disabled={!formData.email.trim() || !formData.password}
              className="min-h-12 w-full"
            >
              Sign in
            </Button>
          </form>

          <p className="mt-8 text-center text-sm text-text-secondary">
            Don&apos;t have an account?{" "}
            <Link
              to="/register"
              className="font-semibold text-navy-900 hover:text-navy-700"
            >
              Create account
            </Link>
          </p>

          <p className="mt-10 text-center text-xs text-text-tertiary">
            Your financial information is protected by your account credentials.
          </p>
        </div>
      </section>
    </main>
  );
}

export default Login;
