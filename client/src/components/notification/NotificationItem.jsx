
import {
  Bell,
  CalendarClock,
  CircleAlert,
  CircleCheck,
  Goal,
  Wallet,
  Trash2,
  Check,
} from "lucide-react";

const notificationConfig = {
  BUDGET_ALERT: {
    label: "Budget alert",
    icon: CircleAlert,
    color: "text-warning-text",
    background: "bg-warning-subtle",
  },
  BUDGET_EXCEEDED: {
    label: "Budget exceeded",
    icon: CircleAlert,
    color: "text-expense-text",
    background: "bg-expense-subtle",
  },
  GOAL_REACHED: {
    label: "Goal reached",
    icon: CircleCheck,
    color: "text-income-text",
    background: "bg-income-subtle",
  },
  GOAL_MILESTONE: {
    label: "Goal milestone",
    icon: Goal,
    color: "text-income-text",
    background: "bg-income-subtle",
  },
  RECURRING_DUE: {
    label: "Recurring transaction",
    icon: CalendarClock,
    color: "text-navy-900",
    background: "bg-navy-50",
  },
  RECURRING_FAILED: {
    label: "Recurring transaction failed",
    icon: CircleAlert,
    color: "text-expense-text",
    background: "bg-expense-subtle",
  },
  ACCOUNT_LOW: {
    label: "Low account balance",
    icon: Wallet,
    color: "text-warning-text",
    background: "bg-warning-subtle",
  },
  WEEKLY_SUMMARY: {
    label: "Weekly summary",
    icon: Bell,
    color: "text-navy-900",
    background: "bg-navy-50",
  },
  MONTHLY_SUMMARY: {
    label: "Monthly summary",
    icon: Bell,
    color: "text-navy-900",
    background: "bg-navy-50",
  },
  SYSTEM: {
    label: "System",
    icon: Bell,
    color: "text-text-secondary",
    background: "bg-surface-secondary",
  },
};

const formatNotificationDate = (date) => {
  if (!date) return "Date unavailable";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(parsedDate);
};

function NotificationItem({
  notification,
  onMarkRead,
  onDelete,
}) {
  const config =
    notificationConfig[notification.notificationType] ||
    notificationConfig.SYSTEM;

  const Icon = config.icon;

  return (
    <article
      className={`
        flex
        min-w-0
        gap-3
        rounded-lg
        border
        p-4
        transition-colors
        ${
          notification.isRead
            ? "border-border-default bg-surface"
            : "border-navy-100 bg-navy-50/40"
        }
      `}
    >
      <div
        className={`
          flex
          size-10
          shrink-0
          items-center
          justify-center
          rounded-full
          ${config.background}
          ${config.color}
        `}
      >
        <Icon size={19} aria-hidden="true" />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-sm font-semibold text-text-primary">
            {notification.title}
          </h3>

          {!notification.isRead && (
            <span
              className="size-2 shrink-0 rounded-full bg-navy-900"
              aria-label="Unread"
            />
          )}
        </div>

        <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-text-secondary">
          {notification.message}
        </p>

        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="text-xs text-text-tertiary">
            {config.label}
          </span>

          <span className="text-xs text-text-tertiary">
            {formatNotificationDate(notification.createdAt)}
          </span>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          {!notification.isRead && onMarkRead && (
            <button
              type="button"
              onClick={() => onMarkRead(notification)}
              className="
                inline-flex
                min-h-9
                items-center
                gap-1.5
                rounded-default
                px-2.5
                text-xs
                font-medium
                text-navy-900
                transition-colors
                hover:bg-navy-100
                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-navy-900
              "
            >
              <Check size={14} aria-hidden="true" />
              Mark as read
            </button>
          )}

          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(notification)}
              aria-label={`Delete notification: ${notification.title}`}
              className="
                inline-flex
                min-h-9
                items-center
                gap-1.5
                rounded-default
                px-2.5
                text-xs
                font-medium
                text-expense-text
                transition-colors
                hover:bg-expense-subtle
                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-expense
              "
            >
              <Trash2 size={14} aria-hidden="true" />
              Delete
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

export default NotificationItem;
