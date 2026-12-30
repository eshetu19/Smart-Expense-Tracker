
import { Link } from "react-router-dom";
import { ArrowLeft, Home, SearchX } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import logo from "../assets/images/logooperch.jpg";

function NotFound() {
  const { isAuthenticated, isInitializing } = useAuth();

  const destination = isAuthenticated ? "/dashboard" : "/login";
  const destinationLabel = isAuthenticated ? "Go to Dashboard" : "Go to Login";

  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas px-4 py-12">
      <div className="w-full max-w-lg text-center">
        <img
          src={logo}
          alt="Perch"
          className="mx-auto mb-8 h-12 w-12 rounded-xl object-cover"
        />

        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-navy-900/5 text-navy-900">
          <SearchX size={38} strokeWidth={1.7} />
        </div>

        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-navy-900">
          Error 404
        </p>

        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-text-primary sm:text-4xl">
          Page not found
        </h1>

        <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-text-secondary sm:text-base">
          Sorry, we couldn't find the page you're looking for. It may have
          been moved, deleted, or the address may be incorrect.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            to={destination}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-navy-900 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-navy-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-900 focus-visible:ring-offset-2"
          >
            <Home size={17} />
            {isInitializing ? "Please wait..." : destinationLabel}
          </Link>

          <button
            type="button"
            onClick={() => window.history.back()}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border-default bg-surface px-6 py-3 text-sm font-semibold text-text-primary transition-colors hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-900 focus-visible:ring-offset-2"
          >
            <ArrowLeft size={17} />
            Go Back
          </button>
        </div>

        <p className="mt-10 text-xs text-text-secondary">
          Perch · Personal Finance Management
        </p>
      </div>
    </main>
  );
}

export default NotFound;
