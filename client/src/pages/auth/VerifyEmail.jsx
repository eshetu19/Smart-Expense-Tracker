
import { useEffect, useRef,useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { CheckCircle2, Mail, RefreshCw, XCircle } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import authApi from "../../api/auth.api";
import Button from "../../components/common/Button";
import logo from "../../assets/images/logooperch.jpg";

function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const token = searchParams.get("token");

  const { isAuthenticated, refreshProfile } = useAuth();

  const [status, setStatus] = useState(token ? "verifying" : "pending");
  const [message, setMessage] = useState(
    location.state?.registrationMessage || ""
  );
  const verificationRequest = useRef({
         token: null,
         promise: null,
});
  const [isResending, setIsResending] = useState(false);
  const [resendMessage, setResendMessage] = useState("");
  const [resendError, setResendError] = useState("");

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
        // The email verification succeeded; profile refresh can be retried later.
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

        <div className="mb-6 flex justify-center">
          {status === "success" ? (
            <CheckCircle2
              size={56}
              strokeWidth={1.5}
              className="text-income"
            />
          ) : status === "error" ? (
            <XCircle
              size={56}
              strokeWidth={1.5}
              className="text-expense"
            />
          ) : (
            <Mail
              size={56}
              strokeWidth={1.5}
              className="text-navy-900"
            />
          )}
        </div>

        <div className="text-center">
          <h1 className="text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">
            {status === "verifying"
              ? "Verifying your email"
              : status === "success"
                ? "Email verified"
                : status === "error"
                  ? "Verification unsuccessful"
                  : "Check your email"}
          </h1>

          <p className="mt-3 text-sm leading-6 text-text-secondary">
            {status === "verifying"
              ? "Please wait while we verify your email address."
              : status === "success"
                ? message
                : status === "error"
                  ? message
                  : "We've created your account. Please check your inbox and follow the verification link to confirm your email address."}
          </p>
        </div>

        {status === "pending" && message && (
          <div
            role="status"
            className="mt-5 rounded-default border border-border-default bg-canvas p-4 text-sm leading-6 text-text-primary"
          >
            {message}
          </div>
        )}

        {status === "error" && (
          <div
            role="alert"
            className="mt-5 rounded-default border border-expense/30 bg-expense-subtle p-4 text-sm text-expense"
          >
            {message}
          </div>
        )}

        {status !== "verifying" && (
          <div className="mt-7 space-y-4">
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
                className="rounded-default border border-border-default bg-canvas p-3 text-sm text-text-primary"
              >
                {resendMessage}
              </div>
            )}

            {resendError && (
              <div
                role="alert"
                className="rounded-default border border-expense/30 bg-expense-subtle p-3 text-sm text-expense"
              >
                {resendError}
              </div>
            )}

            {isVerified && isAuthenticated ? (
              <Link
                to="/dashboard"
                className="inline-flex min-h-12 w-full items-center justify-center rounded-default bg-navy-900 px-5 py-3 text-sm font-medium text-white hover:bg-navy-800"
              >
                Continue to dashboard
              </Link>
            ) : !isAuthenticated ? (
              <Link
                to="/login"
                className="inline-flex min-h-12 w-full items-center justify-center rounded-default bg-navy-900 px-5 py-3 text-sm font-medium text-white hover:bg-navy-800"
              >
                Sign in
              </Link>
            ) : null}
          </div>
        )}

        <p className="mt-8 text-center text-sm text-text-secondary">
          Need help?{" "}
          <Link
            to="/login"
            className="font-semibold text-navy-900 hover:underline"
          >
            Return to sign in
          </Link>
        </p>
      </section>
    </main>
  );
}

export default VerifyEmail;
