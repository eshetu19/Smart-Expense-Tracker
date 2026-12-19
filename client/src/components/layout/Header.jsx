
import { Bell, ChevronDown } from "lucide-react";

function Header({
  title,
  description,
  unreadCount = 0,
  userName = "Eshetu Tsegaye",
  userInitials = "ET",
  onNotificationsClick,
  onProfileClick,
}) {
  return (
    <header className="sticky top-0 z-30 flex min-h-20 items-center justify-between border-b border-border-default bg-surface px-4 py-4 md:px-8">

      {/* Page information */}
      <div className="min-w-0">
        <h1 className="truncate text-xl font-semibold text-navy-900 md:text-2xl">
          {title}
        </h1>

        {description && (
          <p className="mt-1 truncate text-xs text-text-secondary md:text-sm">
            {description}
          </p>
        )}
      </div>

      {/* Header actions */}
      <div className="ml-4 flex shrink-0 items-center gap-3">

        {/* Notifications */}
        <button
          type="button"
          onClick={onNotificationsClick}
          aria-label={
            unreadCount > 0
              ? `Notifications, ${unreadCount} unread`
              : "Notifications"
          }
          className="relative flex h-10 w-10 items-center justify-center rounded-lg border border-border-default text-text-secondary transition-colors hover:bg-surface-secondary hover:text-navy-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-900"
        >
          <Bell size={19} strokeWidth={1.8} />

          {unreadCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-expense px-1 text-[10px] font-semibold text-white">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </button>

        {/* User profile */}
        <button
          type="button"
          onClick={onProfileClick}
          aria-label={`User profile: ${userName}`}
          className="flex items-center gap-2 rounded-lg p-1.5 transition-colors hover:bg-surface-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-900"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy-900 text-xs font-semibold text-white">
            {userInitials}
          </div>

          <span className="hidden max-w-36 truncate text-sm font-medium text-text-primary sm:block">
            {userName}
          </span>

          <ChevronDown
            size={16}
            strokeWidth={1.8}
            className="hidden text-text-secondary sm:block"
            aria-hidden="true"
          />
        </button>

      </div>
    </header>
  );
}

export default Header;
