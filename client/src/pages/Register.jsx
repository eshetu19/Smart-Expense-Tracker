
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Wallet } from "lucide-react";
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
    <main className="min-h-screen bg-canvas lg:grid lg:grid-cols-[0.9fr_1.1fr]">
      <section className="hidden min-h-screen flex-col justify-between bg-navy-900 p-12 text-white lg:flex xl:p-16">
        <Link to="/" className="inline-flex w-fit items-center gap-3">
          <img
            src={logo}
            alt="Smart Expense Tracker"
            className="h-11 w-11 rounded-lg object-cover"
          />
          <span className="text-lg font-semibold tracking-wide">
            Smart Expense Tracker
          </span>
        </Link>

        <div className="max-w-lg">
          <div className="mb-7 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10">
            <Wallet size={32} strokeWidth={1.7} />
          </div>

          <h1 className="text-4xl font-semibold leading-tight xl:text-5xl">
            Take control of your money, one step at a time.
          </h1>

          <p className="mt-6 max-w-md text-base leading-7 text-white/70">
            Create your account and start understanding your spending,
            managing your budget, and working toward your financial goals.
          </p>
        </div>

        <p className="text-sm text-white/50">
          Make every financial decision count.
        </p>
      </section>

      <section className="flex min-h-screen items-center justify-center px-4 py-8 sm:px-8 lg:px-12">
        <div className="w-full max-w-xl">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <img
              src={logo}
              alt="Smart Expense Tracker"
              className="h-10 w-10 rounded-lg object-cover"
            />
            <span className="font-semibold text-navy-900">
              Smart Expense Tracker
            </span>
          </div>

          <div className="mb-7">
            <h2 className="text-2xl font-semibold text-text-primary sm:text-3xl">
              Create your account
            </h2>
            <p className="mt-2 text-sm leading-6 text-text-secondary">
              Get started by creating your personal expense tracker account.
            </p>
          </div>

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
              />
            </div>

            <Input
              label="Username"
              name="username"
              value={form.username}
              onChange={updateField}
              placeholder="Choose a username"
              error={errors.username}
              hint="3–50 characters. Letters, numbers, and underscores only."
              required
              autoComplete="username"
              disabled={isSubmitting}
            />

            <Input
              label="Email address"
              name="email"
              type="email"
              value={form.email}
              onChange={updateField}
              placeholder="you@example.com"
              error={errors.email}
              required
              autoComplete="email"
              disabled={isSubmitting}
            />

            <Input
              label="Phone number"
              name="phoneNumber"
              type="tel"
              value={form.phoneNumber}
              onChange={updateField}
              placeholder="+251 ..."
              error={errors.phoneNumber}
              hint="Optional"
              autoComplete="tel"
              disabled={isSubmitting}
            />

            <div className="relative">
              <Input
                label="Password"
                name="password"
                type={showPassword ? "text" : "password"}
                value={form.password}
                onChange={updateField}
                placeholder="Create a password"
                error={errors.password}
                required
                autoComplete="new-password"
                className="pr-11"
                wrapperClassName="relative"
                disabled={isSubmitting}
              />

              <button
                type="button"
                onClick={() => setShowPassword((current) => !current)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-[37px] rounded p-1 text-text-secondary hover:text-navy-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-900"
                disabled={isSubmitting}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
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
                className="pr-11"
                wrapperClassName="relative"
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
                className="absolute right-3 top-[37px] rounded p-1 text-text-secondary hover:text-navy-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-900"
                disabled={isSubmitting}
              >
                {showConfirmPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>

            <Button
              type="submit"
              size="lg"
              loading={isSubmitting}
              disabled={isSubmitting}
              className="mt-2 w-full"
            >
              Create account
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-text-secondary">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-navy-900 hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}

export default Register;
