
import { Bell, CheckCheck, X } from "lucide-react";
import NotificationItem from "./NotificationItem";

function NotificationDropdown({
  notifications = [],
  loading = false,
  onMarkRead,
  onMarkAllRead,
  onDelete,
  onViewAll,
  onClose,
}) {
  const unreadCount = notifications.filter(
    (notification) => !notification.isRead
  ).length;

  return (
    <section
      aria-label="Recent notifications"
      className="
        flex
        w-full
        flex-col
        overflow-hidden
        rounded-lg
        border
        border-border-default
        bg-surface
        shadow-lg
      "
    >
      <header className="flex items-center justify-between gap-3 border-b border-border-default px-4 py-3">
        <div className="flex min-w-0 items-center gap-2">
          <Bell
            size={19}
            className="shrink-0 text-navy-900"
            aria-hidden="true"
          />

          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-text-primary">
              Notifications
            </h2>

            <p className="text-xs text-text-secondary">
              {unreadCount} unread
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {unreadCount > 0 && onMarkAllRead && (
            <button
              type="button"
              onClick={onMarkAllRead}
              className="
                inline-flex
                min-h-9
                items-center
                gap-1
                rounded-default
                px-2
                text-xs
                font-medium
                text-navy-900
                hover:bg-navy-50
                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-navy-900
              "
            >
              <CheckCheck size={15} aria-hidden="true" />
              <span className="hidden sm:inline">
                Mark all read
              </span>
            </button>
          )}

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close notifications"
              className="
                flex
                size-9
                items-center
                justify-center
                rounded-default
                text-text-secondary
                hover:bg-canvas
                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-navy-900
              "
            >
              <X size={18} aria-hidden="true" />
            </button>
          )}
        </div>
      </header>

      <div className="max-h-[min(65vh,28rem)] overflow-y-auto p-3">
        {loading ? (
          <div
            className="flex min-h-32 items-center justify-center"
            role="status"
          >
            <p className="text-sm text-text-secondary">
              Loading notifications...
            </p>
          </div>
        ) : notifications.length === 0 ? (
          <div className="flex min-h-40 flex-col items-center justify-center px-4 text-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-surface-secondary text-text-tertiary">
              <Bell size={22} aria-hidden="true" />
            </div>

            <h3 className="mt-3 text-sm font-semibold text-text-primary">
              You're all caught up
            </h3>

            <p className="mt-1 text-xs text-text-secondary">
              You don't have any notifications yet.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map((notification) => (
              <NotificationItem
                key={notification._id || notification.id}
                notification={notification}
                onMarkRead={onMarkRead}
                onDelete={onDelete}
              />
            ))}
          </div>
        )}
      </div>

      {onViewAll && (
        <footer className="border-t border-border-default p-3">
          <button
            type="button"
            onClick={onViewAll}
            className="
              min-h-10
              w-full
              rounded-default
              px-3
              text-sm
              font-semibold
              text-navy-900
              transition-colors
              hover:bg-navy-50
              focus-visible:outline-none
              focus-visible:ring-2
              focus-visible:ring-navy-900
            "
          >
            View all notifications
          </button>
        </footer>
      )}
    </section>
  );
}

export default NotificationDropdown;
