import { useNavigate } from "react-router-dom";
import { Bell, ChevronDown } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

function getInitials(name) {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (parts.length > 1) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }

  return parts[0]?.slice(0, 2).toUpperCase() || "U";
}

function resolveProfileImageUrl(imagePath) {
  if (!imagePath) return "";

  const configuredApiBaseUrl = (
    import.meta.env.VITE_API_BASE_URL ||
    (import.meta.env.PROD ? "/api/v1" : "http://localhost:5000/api/v1")
  ).replace(/\/+$/, "");

  const apiBaseUrl = configuredApiBaseUrl.startsWith("/")
    ? `${window.location.origin}${configuredApiBaseUrl}`
    : configuredApiBaseUrl;

  try {
    return new URL(imagePath, apiBaseUrl).toString();
  } catch {
    return "";
  }
}

function Header({
  title,
  description,
  unreadCount = 0,
  userName,
  userInitials,
  onNotificationsClick,
  onProfileClick,
}) {
  const navigate = useNavigate();
  const { user } = useAuth();

  const resolvedUserName =
    userName ||
    user?.fullName ||
    [user?.firstName, user?.lastName].filter(Boolean).join(" ") ||
    user?.username ||
    user?.email ||
    "Account";

  const resolvedInitials =
    userInitials || getInitials(resolvedUserName);

  const profileImageUrl = resolveProfileImageUrl(user?.profileImage);

  function handleNotificationsClick() {
    if (onNotificationsClick) {
      onNotificationsClick();
      return;
    }

    navigate("/notifications");
  }

  function handleProfileClick() {
    if (onProfileClick) {
      onProfileClick();
      return;
    }

    navigate("/profile");
  }

  return (
    <header
      className="
        sticky
        top-0
        z-30
        flex
        min-h-16
        items-center
        justify-between
        gap-2
        border-b
        border-border-default
        bg-surface
        px-4
        py-3
        sm:px-5
        md:min-h-20
        md:px-8
        md:py-4
      "
    >
      <div className="min-w-0 flex-1">
        <h1 className="truncate text-lg font-semibold text-navy-900 md:text-2xl">
          {title}
        </h1>

        {description && (
          <p className="mt-1 truncate text-[11px] text-text-secondary sm:text-xs md:text-sm">
            {description}
          </p>
        )}
      </div>

      <div className="ml-2 flex shrink-0 items-center gap-2 md:ml-4 md:gap-3">
        <button
          type="button"
          onClick={handleNotificationsClick}
          aria-label={
            unreadCount > 0
              ? `Notifications, ${unreadCount} unread`
              : "Notifications"
          }
          className="
            relative
            flex
            h-10
            w-10
            shrink-0
            items-center
            justify-center
            rounded-lg
            border
            border-border-default
            text-text-secondary
            transition-colors
            hover:bg-surface-secondary
            hover:text-navy-900
            focus-visible:outline-2
            focus-visible:outline-offset-2
            focus-visible:outline-navy-900
          "
        >
          <Bell size={19} strokeWidth={1.8} aria-hidden="true" />

          {unreadCount > 0 && (
            <span
              className="
                absolute
                -right-1
                -top-1
                flex
                h-5
                min-w-5
                items-center
                justify-center
                rounded-full
                bg-expense
                px-1
                text-[10px]
                font-semibold
                text-white
              "
            >
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={handleProfileClick}
          aria-label={`User profile: ${resolvedUserName}`}
          className="
            flex
            min-h-11
            shrink-0
            items-center
            gap-2
            rounded-lg
            p-1
            transition-colors
            hover:bg-surface-secondary
            focus-visible:outline-2
            focus-visible:outline-offset-2
            focus-visible:outline-navy-900
          "
        >
          <div
            className="
              relative
              flex
              h-9
              w-9
              shrink-0
              items-center
              justify-center
              overflow-hidden
              rounded-full
              bg-navy-900
              text-xs
              font-semibold
              text-white
            "
          >
            {resolvedInitials}

            {profileImageUrl && (
              <img
                src={profileImageUrl}
                alt=""
                className="absolute inset-0 h-full w-full rounded-full object-cover"
                onError={(event) => {
                  event.currentTarget.style.display = "none";
                }}
              />
            )}
          </div>

          <span className="hidden max-w-36 truncate text-sm font-medium text-text-primary lg:block">
            {resolvedUserName}
          </span>

          <ChevronDown
            size={16}
            strokeWidth={1.8}
            className="hidden text-text-secondary lg:block"
            aria-hidden="true"
          />
        </button>
      </div>
    </header>
  );
}

export default Header;