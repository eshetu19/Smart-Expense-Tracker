
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import Input from "../components/common/Input";
import Button from "../components/common/Button";
import logo from "../assets/images/logooperch.jpg";

const initialForm = {
  firstName: "",
  lastName: "",
  username: "",
  email: "",
  phoneNumber: "",
  password: "",
  confirmPassword: "",
};

function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateField = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));

    setErrors((current) => ({
      ...current,
      [name]: "",
    }));

    setServerError("");
  };

  const validateForm = () => {
    const nextErrors = {};

    if (!form.firstName.trim()) {
      nextErrors.firstName = "First name is required.";
    } else if (form.firstName.trim().length > 100) {
      nextErrors.firstName = "First name is too long.";
    }

    if (!form.lastName.trim()) {
      nextErrors.lastName = "Last name is required.";
    } else if (form.lastName.trim().length > 100) {
      nextErrors.lastName = "Last name is too long.";
    }

    if (!form.username.trim()) {
      nextErrors.username = "Username is required.";
    } else if (
      form.username.length < 3 ||
      form.username.length > 50
    ) {
      nextErrors.username = "Username must be 3–50 characters.";
    } else if (!/^[a-zA-Z0-9_]+$/.test(form.username)) {
      nextErrors.username =
        "Use only letters, numbers, and underscores.";
    }

    if (!form.email.trim()) {
      nextErrors.email = "Email address is required.";
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)
    ) {
      nextErrors.email = "Enter a valid email address.";
    } else if (form.email.length > 255) {
      nextErrors.email = "Email address is too long.";
    }

    if (form.phoneNumber.trim()) {
      if (form.phoneNumber.length > 20) {
        nextErrors.phoneNumber = "Phone number is too long.";
      } else if (!/^[+\d][\d\s\-()]*$/.test(form.phoneNumber)) {
        nextErrors.phoneNumber = "Enter a valid phone number.";
      }
    }

    if (!form.password) {
      nextErrors.password = "Password is required.";
    } else if (
      form.password.length < 8 ||
      form.password.length > 100
    ) {
      nextErrors.password = "Password must be 8–100 characters.";
    }

    if (!form.confirmPassword) {
      nextErrors.confirmPassword = "Please confirm your password.";
    } else if (form.password !== form.confirmPassword) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isSubmitting || !validateForm()) {
      return;
    }

    setServerError("");

    const payload = {
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      username: form.username.trim(),
      email: form.email.trim().toLowerCase(),
      password: form.password,
    };

    if (form.phoneNumber.trim()) {
      payload.phoneNumber = form.phoneNumber.trim();
    }

    try {
      setIsSubmitting(true);

      const result = await register(payload);

      navigate("/verify-email", {
        replace: true,
        state: {
          registrationMessage: result.message,
        },
      });
    } catch (error) {
      const responseData = error.response?.data;

      setServerError(
        responseData?.message ||
          responseData?.errors?.[0]?.message ||
          "We couldn't create your account. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas px-4 py-10 sm:px-6">
      <div className="w-full max-w-[480px]">
        <header className="mb-6 text-center">
          <img
            src={logo}
            alt=""
            className="mx-auto mb-3 h-10 w-10 rounded-lg object-cover"
          />

          <h1 className="text-2xl font-semibold leading-8 tracking-tight text-text-primary">
            Create your account
          </h1>

          <p className="mt-1 text-sm leading-6 text-text-secondary">
            Start organizing your accounts, budgets, and savings goals.
          </p>
        </header>

        <section className="rounded-xl border border-border-default bg-surface p-5 sm:p-6">
          {serverError && (
            <div
              role="alert"
              className="mb-5 rounded-default border border-expense/30 bg-expense-subtle px-4 py-3 text-sm text-expense"
            >
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="First name"
                name="firstName"
                value={form.firstName}
                onChange={updateField}
                placeholder="Enter first name"
                error={errors.firstName}
                required
                autoComplete="given-name"
                disabled={isSubmitting}
                className="h-11"
              />

              <Input
                label="Last name"
                name="lastName"
                value={form.lastName}
                onChange={updateField}
                placeholder="Enter last name"
                error={errors.lastName}
                required
                autoComplete="family-name"
                disabled={isSubmitting}
                className="h-11"
              />
            </div>

            <Input
              label="Username"
              name="username"
              value={form.username}
              onChange={updateField}
              placeholder="Choose a username"
              error={errors.username}
              hint="3–50 characters using letters, numbers, or underscores."
              required
              autoComplete="username"
              disabled={isSubmitting}
              className="h-11"
            />

            <Input
              label="Email address"
              name="email"
              type="email"
              value={form.email}
              onChange={updateField}
              placeholder="Enter your email address"
              error={errors.email}
              required
              autoComplete="email"
              disabled={isSubmitting}
              className="h-11"
            />

            <div className="relative">
              <Input
                label="Password"
                name="password"
                type={showPassword ? "text" : "password"}
                value={form.password}
                onChange={updateField}
                placeholder="Create a strong password"
                error={errors.password}
                hint="Must be 8–100 characters long."
                required
                autoComplete="new-password"
                className="h-11 pr-12"
                disabled={isSubmitting}
              />

              <button
                type="button"
                onClick={() => setShowPassword((current) => !current)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                disabled={isSubmitting}
                className="absolute right-2 top-[34px] flex h-9 w-9 items-center justify-center rounded-md text-text-secondary hover:text-navy-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-900 disabled:cursor-not-allowed"
              >
                {showPassword ? (
                  <EyeOff size={18} aria-hidden="true" />
                ) : (
                  <Eye size={18} aria-hidden="true" />
                )}
              </button>
            </div>

            <div className="relative">
              <Input
                label="Confirm password"
                name="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                value={form.confirmPassword}
                onChange={updateField}
                placeholder="Confirm your password"
                error={errors.confirmPassword}
                required
                autoComplete="new-password"
                className="h-11 pr-12"
                disabled={isSubmitting}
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
                className="absolute right-2 top-[34px] flex h-9 w-9 items-center justify-center rounded-md text-text-secondary hover:text-navy-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-900 disabled:cursor-not-allowed"
              >
                {showConfirmPassword ? (
                  <EyeOff size={18} aria-hidden="true" />
                ) : (
                  <Eye size={18} aria-hidden="true" />
                )}
              </button>
            </div>

            <Input
              label="Phone number"
              name="phoneNumber"
              type="tel"
              value={form.phoneNumber}
              onChange={updateField}
              placeholder="+251"
              error={errors.phoneNumber}
              hint="Optional"
              autoComplete="tel"
              disabled={isSubmitting}
              className="h-11"
            />

            <Button
              type="submit"
              size="lg"
              loading={isSubmitting}
              disabled={isSubmitting}
              className="mt-2 min-h-12 w-full text-sm"
            >
              Create account
            </Button>
          </form>

          <div className="mt-5 border-t border-border-subtle pt-4">
            <p className="text-center text-sm text-text-secondary">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-semibold text-navy-900 transition-colors hover:text-navy-700 focus-visible:outline-none focus-visible:underline"
              >
                Sign in
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}

export default Register;
