
import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import {
  CheckCircle2,
  Mail,
  RefreshCw,
  XCircle,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import authApi from "../../api/auth.api";
import Button from "../../components/common/Button";

function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const token = searchParams.get("token");

  const { isAuthenticated, refreshProfile } = useAuth();

  const [status, setStatus] = useState(token ? "verifying" : "pending");
  const [message, setMessage] = useState(
    location.state?.registrationMessage || ""
  );
  const [isResending, setIsResending] = useState(false);
  const [resendMessage, setResendMessage] = useState("");
  const [resendError, setResendError] = useState("");

  const verificationRequest = useRef({
    token: null,
    promise: null,
  });

  useEffect(() => {
    if (!token) return;

    let isActive = true;

    if (verificationRequest.current.token !== token) {
      verificationRequest.current = {
        token,
        promise: authApi.verifyEmail(token),
      };
    }

    const verify = async () => {
      try {
        await verificationRequest.current.promise;

        if (!isActive) return;

        setStatus("success");
        setMessage("Your email address has been verified successfully.");

        try {
          await refreshProfile();
        } catch {
          return;
        }
      } catch (error) {
        if (!isActive) return;

        setStatus("error");
        setMessage(
          error.response?.data?.message ||
            "This verification link is invalid or has expired."
        );
      }
    };

    verify();

    return () => {
      isActive = false;
    };
  }, [token, refreshProfile]);

  const handleResend = async () => {
    if (isResending) return;

    setIsResending(true);
    setResendMessage("");
    setResendError("");

    try {
      const result = await authApi.resendVerificationEmail();

      setResendMessage(
        result?.message || "A new verification email has been sent."
      );
    } catch (error) {
      setResendError(
        error.response?.data?.message ||
          "We couldn't send another verification email. Please try again."
      );
    } finally {
      setIsResending(false);
    }
  };

  const isVerified = status === "success";

  const heading = {
    verifying: "Verifying your email",
    success: "Email verified",
    error: "Verification unsuccessful",
    pending: "Check your email",
  }[status];

  const description = {
    verifying: "Please wait while we verify your email address.",
    success: message,
    error: message,
    pending:
      "We've created your account. Please check your inbox and follow the verification link to confirm your email address.",
  }[status];

  const StatusIcon =
    status === "success"
      ? CheckCircle2
      : status === "error"
        ? XCircle
        : status === "verifying"
          ? RefreshCw
          : Mail;

  const statusIconColor =
    status === "success"
      ? "text-income"
      : status === "error"
        ? "text-expense"
        : "text-white";

  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas px-4 py-10 sm:px-6">
      <div className="w-full max-w-[440px]">
        <header className="mb-6 text-center sm:mb-7">
          <div
            className={`mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl ${
              status === "success" || status === "error"
                ? "bg-surface"
                : "bg-navy-900"
            }`}
            aria-hidden="true"
          >
            <StatusIcon
              size={25}
              strokeWidth={2}
              className={`${statusIconColor} ${
                status === "verifying" ? "animate-spin" : ""
              }`}
            />
          </div>

          <h1 className="text-2xl font-semibold leading-8 tracking-tight text-text-primary">
            {heading}
          </h1>

          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-text-secondary">
            {description}
          </p>
        </header>

        <section className="rounded-xl border border-border-default bg-surface p-5 sm:p-6">
          {status === "verifying" && (
            <div
              role="status"
              className="rounded-default border border-border-default bg-canvas px-4 py-3 text-center text-sm text-text-secondary"
            >
              Verifying your email address. Please wait...
            </div>
          )}

          {status === "pending" && message && (
            <div
              role="status"
              className="mb-4 rounded-default border border-border-default bg-canvas px-4 py-3 text-sm leading-6 text-text-primary"
            >
              {message}
            </div>
          )}

          {status === "error" && (
            <div
              role="alert"
              className="mb-4 rounded-default border border-expense/30 bg-expense-subtle px-4 py-3 text-sm leading-6 text-expense"
            >
              {message}
            </div>
          )}

          {status !== "verifying" && (
            <div className="space-y-4">
              {status !== "success" && isAuthenticated && (
                <Button
                  type="button"
                  size="lg"
                  loading={isResending}
                  disabled={isResending}
                  onClick={handleResend}
                  className="min-h-12 w-full"
                >
                  <RefreshCw size={17} />
                  Resend verification email
                </Button>
              )}

              {resendMessage && (
                <div
                  role="status"
                  className="rounded-default border border-income/25 bg-income-subtle px-4 py-3 text-sm leading-5 text-income-dark"
                >
                  {resendMessage}
                </div>
              )}

              {resendError && (
                <div
                  role="alert"
                  className="rounded-default border border-expense/30 bg-expense-subtle px-4 py-3 text-sm leading-5 text-expense"
                >
                  {resendError}
                </div>
              )}

              {isVerified && isAuthenticated ? (
                <Link
                  to="/dashboard"
                  className="flex min-h-12 w-full items-center justify-center rounded-default bg-navy-900 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-navy-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-900 focus-visible:ring-offset-2"
                >
                  Continue to dashboard
                </Link>
              ) : !isAuthenticated ? (
                <Link
                  to="/login"
                  className="flex min-h-12 w-full items-center justify-center rounded-default bg-navy-900 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-navy-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-900 focus-visible:ring-offset-2"
                >
                  Sign in
                </Link>
              ) : null}
            </div>
          )}

          <div className="mt-5 border-t border-border-subtle pt-4">
            <p className="text-center text-sm text-text-secondary">
              Need help?{" "}
              <Link
                to="/login"
                className="font-semibold text-navy-900 transition-colors hover:text-navy-700 focus-visible:outline-none focus-visible:underline"
              >
                Return to sign in
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}

export default VerifyEmail;
