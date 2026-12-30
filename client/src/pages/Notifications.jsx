
import { useCallback, useEffect, useState } from "react";
import {
  Bell,
  CheckCheck,
  RefreshCw,
  Trash2,
} from "lucide-react";

import MainLayout from "../components/layout/MainLayout";
import Button from "../components/common/Button";
import Card from "../components/common/Card";
import EmptyState from "../components/common/EmptyState";
import Pagination from "../components/common/Pagination";
import NotificationItem from "../components/notification/NotificationItem";

import notificationApi from "../api/notification.api";

const PAGE_SIZE = 10;

const FILTERS = [
  { label: "All", value: "all" },
  { label: "Unread", value: "unread" },
  { label: "Read", value: "read" },
];

function getErrorMessage(error) {
  return (
    error?.response?.data?.message ||
    error?.message ||
    "Something went wrong. Please try again."
  );
}

function getId(notification) {
  return notification?._id || notification?.id || null;
}

function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
  });

  const [filter, setFilter] = useState("all");
  const [unreadCount, setUnreadCount] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [actionId, setActionId] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const loadNotifications = useCallback(
    async (signal) => {
      setLoading(true);
      setError("");

      try {
        const params = {
          page: pagination.page,
          limit: PAGE_SIZE,
        };

        if (filter === "unread") {
          params.isRead = false;
        } else if (filter === "read") {
          params.isRead = true;
        }

        const [notificationResult, countResult] =
          await Promise.all([
            notificationApi.getNotifications(params, { signal }),
            notificationApi.getUnreadNotificationCount({ signal }),
          ]);

        if (signal.aborted) return;

        const items = Array.isArray(notificationResult?.items)
          ? notificationResult.items
          : [];

        const resultPagination = notificationResult?.pagination || {};

        setNotifications(items);
        setPagination((current) => ({
          ...current,
          page: resultPagination.page || current.page,
          totalPages: resultPagination.totalPages ?? 1,
          total: resultPagination.total ?? items.length,
        }));

        const count =
          typeof countResult === "number"
            ? countResult
            : countResult?.count ??
              countResult?.unreadCount ??
              0;

        setUnreadCount(count);
      } catch (requestError) {
        if (
          signal.aborted ||
          requestError?.code === "ERR_CANCELED"
        ) {
          return;
        }

        setError(getErrorMessage(requestError));
      } finally {
        if (!signal.aborted) {
          setLoading(false);
        }
      }
    },
    [filter, pagination.page, refreshKey]
  );

  useEffect(() => {
    const controller = new AbortController();

    loadNotifications(controller.signal);

    return () => {
      controller.abort();
    };
  }, [loadNotifications]);

  const refreshNotifications = useCallback(() => {
    setRefreshKey((current) => current + 1);
  }, []);

  const handleFilterChange = useCallback((nextFilter) => {
    setFilter(nextFilter);
    setPagination((current) => ({
      ...current,
      page: 1,
    }));
    setActionError("");
  }, []);

  const handlePageChange = useCallback((nextPage) => {
    setPagination((current) => ({
      ...current,
      page: nextPage,
    }));
  }, []);

  const handleMarkRead = useCallback(
    async (notification) => {
      const notificationId = getId(notification);

      if (!notificationId || actionLoading) return;

      setActionId(notificationId);
      setActionError("");

      try {
        await notificationApi.markNotificationAsRead(
          notificationId
        );

        refreshNotifications();
      } catch (requestError) {
        setActionError(getErrorMessage(requestError));
      } finally {
        setActionId(null);
      }
    },
    [actionLoading, refreshNotifications]
  );

  const handleMarkAllRead = useCallback(async () => {
    if (actionLoading || unreadCount === 0) return;

    setActionLoading(true);
    setActionError("");

    try {
      await notificationApi.markAllNotificationsAsRead();

      refreshNotifications();
    } catch (requestError) {
      setActionError(getErrorMessage(requestError));
    } finally {
      setActionLoading(false);
    }
  }, [actionLoading, unreadCount, refreshNotifications]);

  const handleDelete = useCallback(
    async (notification) => {
      const notificationId = getId(notification);

      if (!notificationId || actionLoading) return;

      const confirmed = window.confirm(
        `Delete "${notification.title}"?`
      );

      if (!confirmed) return;

      setActionId(notificationId);
      setActionError("");

      try {
        await notificationApi.deleteNotification(
          notificationId
        );

        if (
          notifications.length === 1 &&
          pagination.page > 1
        ) {
          setPagination((current) => ({
            ...current,
            page: current.page - 1,
          }));
        } else {
          refreshNotifications();
        }
      } catch (requestError) {
        setActionError(getErrorMessage(requestError));
      } finally {
        setActionId(null);
      }
    },
    [
      actionLoading,
      notifications.length,
      pagination.page,
      refreshNotifications,
    ]
  );

  const hasNotifications = notifications.length > 0;

  return (
    <MainLayout
      title="Notifications"
      description="Stay informed about activity and updates in your expense tracker."
    >
      <div className="mx-auto w-full max-w-[1440px] space-y-6">
        <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-navy-50 text-navy-900">
              <Bell size={23} aria-hidden="true" />
            </div>

            <div className="min-w-0">
              <h2 className="text-xl font-semibold text-navy-900">
                Your notifications
              </h2>

              <p className="mt-1 text-sm text-text-secondary">
                {unreadCount} unread notification
                {unreadCount === 1 ? "" : "s"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              onClick={refreshNotifications}
              disabled={loading || actionLoading}
            >
              <RefreshCw size={16} aria-hidden="true" />
              Refresh
            </Button>

            <Button
              variant="secondary"
              onClick={handleMarkAllRead}
              disabled={
                loading ||
                actionLoading ||
                unreadCount === 0
              }
            >
              <CheckCheck size={16} aria-hidden="true" />
              Mark all as read
            </Button>
          </div>
        </section>

        <Card padding="p-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-sm font-semibold text-text-primary">
                Notification history
              </h3>

              <p className="mt-1 text-xs text-text-secondary">
                Filter and manage your notifications.
              </p>
            </div>

            <div
              className="flex flex-wrap gap-2"
              role="group"
              aria-label="Filter notifications"
            >
              {FILTERS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => handleFilterChange(item.value)}
                  aria-pressed={filter === item.value}
                  className={`
                    min-h-9
                    rounded-default
                    border
                    px-4
                    text-sm
                    font-medium
                    transition-colors
                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-navy-900
                    ${
                      filter === item.value
                        ? "border-navy-900 bg-navy-900 text-white"
                        : "border-border-default bg-surface text-text-secondary hover:bg-canvas"
                    }
                  `}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </Card>

        {actionError && (
          <div
            role="alert"
            className="rounded-lg border border-expense bg-expense-subtle px-4 py-3 text-sm text-expense-text"
          >
            {actionError}
          </div>
        )}

        {error ? (
          <EmptyState
            icon={Bell}
            title="Couldn't load notifications"
            description={error}
            action={{
              label: "Try again",
              onClick: refreshNotifications,
            }}
          />
        ) : loading ? (
          <Card padding="p-8">
            <div
              className="flex min-h-48 items-center justify-center"
              role="status"
            >
              <div className="flex flex-col items-center gap-3">
                <RefreshCw
                  size={24}
                  className="animate-spin text-navy-900"
                  aria-hidden="true"
                />

                <p className="text-sm text-text-secondary">
                  Loading notifications...
                </p>
              </div>
            </div>
          </Card>
        ) : !hasNotifications ? (
          <EmptyState
            icon={filter === "unread" ? CheckCheck : Bell}
            title={
              filter === "unread"
                ? "You're all caught up"
                : filter === "read"
                  ? "No read notifications"
                  : "No notifications yet"
            }
            description={
              filter === "unread"
                ? "You don't have any unread notifications."
                : filter === "read"
                  ? "Notifications you have read will appear here."
                  : "New notifications will appear here when there's activity in your account."
            }
          />
        ) : (
          <>
            <div className="space-y-3">
              {notifications.map((notification) => {
                const notificationId = getId(notification);

                return (
                  <div
                    key={notificationId}
                    className={
                      actionId === notificationId
                        ? "pointer-events-none opacity-60"
                        : ""
                    }
                  >
                    <NotificationItem
                      notification={notification}
                      onMarkRead={handleMarkRead}
                      onDelete={handleDelete}
                    />
                  </div>
                );
              })}
            </div>

            <Pagination
              currentPage={pagination.page}
              totalPages={pagination.totalPages}
              totalItems={pagination.total}
              pageSize={PAGE_SIZE}
              onPageChange={handlePageChange}
            />
          </>
        )}
      </div>
    </MainLayout>
  );
}

export default Notifications;
