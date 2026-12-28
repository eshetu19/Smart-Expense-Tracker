
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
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
    <main className="flex min-h-screen items-center justify-center bg-canvas px-4 py-12 sm:px-6">
      <div className="w-full max-w-[440px]">
        <header className="mb-6 text-center sm:mb-7">
          <img
            src={logo}
            alt=""
            className="mx-auto mb-4 h-10 w-10 rounded-lg object-cover"
          />

          <h1 className="text-2xl font-semibold leading-8 tracking-tight text-text-primary">
            Sign in to Perch
          </h1>

          <p className="mx-auto mt-1 max-w-sm text-sm leading-6 text-text-secondary">
            <span className="hidden sm:inline">
              Personal-finance tracking for your accounts, budgets, and goals.
            </span>
            <span className="sm:hidden">
              Manage your income, expenses, budgets, and savings goals.
            </span>
          </p>
        </header>

        <section className="rounded-xl border border-border-default bg-surface p-5 sm:p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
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
              className="h-12"
            />

            <div>
              <div className="mb-1.5 flex items-center justify-between gap-3">
                <label
                  htmlFor="login-password"
                  className="text-sm font-medium text-text-primary"
                >
                  Password
                </label>

                <Link
                  to="/forgot-password"
                  className="text-xs font-medium text-navy-900 transition-colors hover:text-navy-700 focus-visible:outline-none focus-visible:underline sm:text-sm"
                >
                  Forgot password?
                </Link>
              </div>

              <div className="relative">
                <Input
                  id="login-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  disabled={isSubmitting}
                  className="h-12 pr-12"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                  disabled={isSubmitting}
                  className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-text-secondary transition-colors hover:text-navy-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-900 disabled:cursor-not-allowed"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                >
                  {showPassword ? (
                    <EyeOff size={18} aria-hidden="true" />
                  ) : (
                    <Eye size={18} aria-hidden="true" />
                  )}
                </button>
              </div>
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
              className="min-h-12 w-full text-sm"
            >
              Sign in
            </Button>
          </form>

          <div className="mt-5 border-t border-border-subtle pt-4">
            <p className="text-center text-sm text-text-secondary">
              New to Perch?{" "}
              <Link
                to="/register"
                className="font-semibold text-navy-900 transition-colors hover:text-navy-700 focus-visible:outline-none focus-visible:underline"
              >
                Create account
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}

export default Login;
