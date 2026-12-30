
import { useCallback, useEffect, useState } from "react";
import {
  Bell,
  CalendarDays,
  Clock3,
  Globe,
  RefreshCw,
  Save,
  Settings2,
  Wallet,
} from "lucide-react";

import MainLayout from "../components/layout/MainLayout";
import Card from "../components/common/Card";
import Button from "../components/common/Button";
import Input from "../components/common/Input";
import Select from "../components/common/Select";

import userApi from "../api/user.api";
import accountApi from "../api/account.api";

const DEFAULT_SETTINGS = {
  preferredCurrency: "ETB",
  language: "en",
  timezone: "Africa/Addis_Ababa",
  dateFormat: "YYYY-MM-DD",
  timeFormat: "24-hour",
  theme: "system",
  defaultAccountId: "",
  defaultTransactionType: "EXPENSE",
  defaultExportFormat: "PDF",
  firstDayOfWeek: "monday",
  defaultBudgetAlertPercentage: 80,
  notificationEnabled: true,
  emailNotifications: true,
  pushNotifications: true,
  quietHoursEnabled: false,
  quietHoursStart: "22:00",
  quietHoursEnd: "07:00",
};

const CURRENCY_OPTIONS = [
  { value: "ETB", label: "ETB - Ethiopian Birr" },
  { value: "USD", label: "USD - US Dollar" },
  { value: "EUR", label: "EUR - Euro" },
  { value: "GBP", label: "GBP - British Pound" },
  { value: "KES", label: "KES - Kenyan Shilling" },
  { value: "CAD", label: "CAD - Canadian Dollar" },
  { value: "AUD", label: "AUD - Australian Dollar" },
];

const LANGUAGE_OPTIONS = [
  { value: "en", label: "English" },
  { value: "am", label: "Amharic" },
  { value: "zh", label: "Chinese" },
  { value: "om", label: "Oromifa" },
  { value: "ar", label: "Arabic" },
];

const DATE_FORMAT_OPTIONS = [
  { value: "YYYY-MM-DD", label: "2026-12-30" },
  { value: "MM/DD/YYYY", label: "12/30/2026" },
  { value: "DD/MM/YYYY", label: "30/12/2026" },
  { value: "MMMM D, YYYY", label: "December 30, 2026" },
];

const TIME_FORMAT_OPTIONS = [
  { value: "12-hour", label: "12-hour (9:30 AM)" },
  { value: "24-hour", label: "24-hour (09:30)" },
];

const THEME_OPTIONS = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System default" },
];

const TRANSACTION_TYPE_OPTIONS = [
  { value: "EXPENSE", label: "Expense" },
  { value: "INCOME", label: "Income" },
];

const EXPORT_OPTIONS = [
  { value: "PDF", label: "PDF" },
  { value: "CSV", label: "CSV" },
];

const WEEK_OPTIONS = [
  { value: "monday", label: "Monday" },
  { value: "sunday", label: "Sunday" },
  { value: "saturday", label: "Saturday" },
];

function getErrorMessage(error) {
  return (
    error?.response?.data?.message ||
    error?.message ||
    "Something went wrong. Please try again."
  );
}

function normalizeSettings(savedSettings = {}) {
  return {
    ...DEFAULT_SETTINGS,
    ...savedSettings,
    defaultAccountId:
      typeof savedSettings.defaultAccountId === "object"
        ? savedSettings.defaultAccountId?._id || ""
        : savedSettings.defaultAccountId || "",
  };
}

function buildSettingsPayload(settings) {
  return {
    preferredCurrency: settings.preferredCurrency,
    language: settings.language,
    timezone: settings.timezone,
    dateFormat: settings.dateFormat,
    timeFormat: settings.timeFormat,
    theme: settings.theme,
    defaultAccountId: settings.defaultAccountId || null,
    defaultTransactionType: settings.defaultTransactionType,
    defaultExportFormat: settings.defaultExportFormat,
    firstDayOfWeek: settings.firstDayOfWeek,
    defaultBudgetAlertPercentage: Number(
      settings.defaultBudgetAlertPercentage
    ),
    notificationEnabled: settings.notificationEnabled,
    emailNotifications: settings.emailNotifications,
    pushNotifications: settings.pushNotifications,
    quietHoursEnabled: settings.quietHoursEnabled,
    quietHoursStart: settings.quietHoursStart,
    quietHoursEnd: settings.quietHoursEnd,
  };
}

function SectionHeading({ icon: Icon, title, description }) {
  return (
    <div className="mb-5 flex items-start gap-3">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-navy-50 text-navy-900">
        <Icon size={19} aria-hidden="true" />
      </div>

      <div>
        <h3 className="text-base font-semibold text-navy-900">
          {title}
        </h3>
        <p className="mt-1 text-sm text-text-secondary">
          {description}
        </p>
      </div>
    </div>
  );
}

function SettingToggle({ label, description, checked, onChange, disabled }) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 border-b border-border-subtle py-4 last:border-b-0">
      <span className="min-w-0">
        <span className="block text-sm font-medium text-text-primary">
          {label}
        </span>
        <span className="mt-1 block text-xs leading-5 text-text-secondary">
          {description}
        </span>
      </span>

      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        disabled={disabled}
        className="mt-1 size-5 shrink-0 cursor-pointer accent-navy-900 disabled:cursor-not-allowed"
      />
    </label>
  );
}

function Settings() {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadSettings = useCallback(async (signal) => {
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const [settingsResponse, accountsResponse] = await Promise.all([
        userApi.getSettings({ signal }),
        accountApi.getAccounts(
          { includeInactive: false },
          { signal }
        ),
      ]);

      if (signal.aborted) return;

      const savedSettings =
        settingsResponse?.settings || settingsResponse || {};

      const accountItems = Array.isArray(accountsResponse?.accounts)
        ? accountsResponse.accounts
        : [];

      setSettings(normalizeSettings(savedSettings));

      setAccounts(
        accountItems.filter((account) => account.isActive !== false)
      );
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
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    loadSettings(controller.signal);

    return () => {
      controller.abort();
    };
  }, [loadSettings]);

  const updateField = useCallback((field, value) => {
    setSettings((current) => ({
      ...current,
      [field]: value,
    }));

    setError("");
    setSuccess("");
  }, []);

  const handleSave = useCallback(async (event) => {
    event.preventDefault();

    if (saving) return;

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const payload = buildSettingsPayload(settings);

      const response = await userApi.updateSettings(payload);
      const savedSettings = response?.settings || response || {};

      setSettings((current) => ({
        ...current,
        ...normalizeSettings(savedSettings),
      }));

      setSuccess("Your settings have been saved successfully.");
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSaving(false);
    }
  }, [saving, settings]);

  const handleReset = useCallback(async () => {
    if (resetting || saving) return;

    const confirmed = window.confirm(
      "Reset all settings to their default values?"
    );

    if (!confirmed) return;

    setResetting(true);
    setError("");
    setSuccess("");

    try {
      const response = await userApi.resetSettings();
      const savedSettings = response?.settings || response || {};

      setSettings(normalizeSettings(savedSettings));

      setSuccess("Settings have been reset to their defaults.");
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setResetting(false);
    }
  }, [resetting, saving]);

  const accountOptions = [
    { value: "", label: "No default account" },
    ...accounts.map((account) => ({
      value: account._id,
      label: account.name,
    })),
  ];

  const busy = loading || saving || resetting;

  return (
    <MainLayout
      title="Settings"
      description="Manage your preferences and application settings."
    >
      <div className="mx-auto w-full max-w-[1100px] space-y-6">
        <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-navy-50 text-navy-900">
              <Settings2 size={23} aria-hidden="true" />
            </div>

            <div>
              <h2 className="text-xl font-semibold text-navy-900">
                Application settings
              </h2>
              <p className="mt-1 text-sm text-text-secondary">
                Configure how your expense tracker works.
              </p>
            </div>
          </div>

          <Button
            variant="secondary"
            onClick={handleReset}
            loading={resetting}
            disabled={busy}
          >
            Reset defaults
          </Button>
        </section>

        {error && (
          <div
            role="alert"
            className="rounded-lg border border-expense bg-expense-subtle px-4 py-3 text-sm text-expense-text"
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="rounded-lg border border-income bg-income-subtle px-4 py-3 text-sm text-income-text"
          >
            {success}
          </div>
        )}

        {loading ? (
          <Card padding="p-8">
            <div
              className="flex min-h-48 items-center justify-center gap-3"
              role="status"
            >
              <RefreshCw
                size={22}
                className="animate-spin text-navy-900"
                aria-hidden="true"
              />
              <span className="text-sm text-text-secondary">
                Loading settings...
              </span>
            </div>
          </Card>
        ) : (
          <form onSubmit={handleSave} className="space-y-6">
            <Card>
              <SectionHeading
                icon={Globe}
                title="Regional preferences"
                description="Set your currency, language, timezone, and date preferences."
              />

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <Select
                  label="Preferred currency"
                  value={settings.preferredCurrency}
                  onChange={(event) =>
                    updateField("preferredCurrency", event.target.value)
                  }
                  options={CURRENCY_OPTIONS}
                />

                <Select
                  label="Language"
                  value={settings.language}
                  onChange={(event) =>
                    updateField("language", event.target.value)
                  }
                  options={LANGUAGE_OPTIONS}
                />

                <Input
                  label="Timezone"
                  value={settings.timezone}
                  onChange={(event) =>
                    updateField("timezone", event.target.value)
                  }
                  placeholder="Africa/Addis_Ababa"
                  hint="Use an IANA timezone, for example Africa/Addis_Ababa."
                />

                <Select
                  label="Date format"
                  value={settings.dateFormat}
                  onChange={(event) =>
                    updateField("dateFormat", event.target.value)
                  }
                  options={DATE_FORMAT_OPTIONS}
                />

                <Select
                  label="Time format"
                  value={settings.timeFormat}
                  onChange={(event) =>
                    updateField("timeFormat", event.target.value)
                  }
                  options={TIME_FORMAT_OPTIONS}
                />

                <Select
                  label="First day of the week"
                  value={settings.firstDayOfWeek}
                  onChange={(event) =>
                    updateField("firstDayOfWeek", event.target.value)
                  }
                  options={WEEK_OPTIONS}
                />
              </div>
            </Card>

            <Card>
              <SectionHeading
                icon={Settings2}
                title="Appearance"
                description="Choose your preferred application theme."
              />

              <div className="max-w-md">
                <Select
                  label="Theme preference"
                  value={settings.theme}
                  onChange={(event) =>
                    updateField("theme", event.target.value)
                  }
                  options={THEME_OPTIONS}
                  hint="This preference is saved to your account. Application-wide theme switching requires theme support to be connected separately."
                />
              </div>
            </Card>

            <Card>
              <SectionHeading
                icon={Wallet}
                title="Transaction preferences"
                description="Choose the defaults used when creating transactions."
              />

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <Select
                  label="Default account"
                  value={settings.defaultAccountId}
                  onChange={(event) =>
                    updateField("defaultAccountId", event.target.value)
                  }
                  options={accountOptions}
                  hint="Choose the account preselected for new transactions."
                />

                <Select
                  label="Default transaction type"
                  value={settings.defaultTransactionType}
                  onChange={(event) =>
                    updateField(
                      "defaultTransactionType",
                      event.target.value
                    )
                  }
                  options={TRANSACTION_TYPE_OPTIONS}
                />
              </div>
            </Card>

            <Card>
              <SectionHeading
                icon={CalendarDays}
                title="Reports and budgets"
                description="Configure report exports and budget alert thresholds."
              />

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <Select
                  label="Default export format"
                  value={settings.defaultExportFormat}
                  onChange={(event) =>
                    updateField("defaultExportFormat", event.target.value)
                  }
                  options={EXPORT_OPTIONS}
                />

                <Input
                  label="Budget alert percentage"
                  type="number"
                  min="1"
                  max="100"
                  value={String(settings.defaultBudgetAlertPercentage)}
                  onChange={(event) =>
                    updateField(
                      "defaultBudgetAlertPercentage",
                      event.target.value
                    )
                  }
                  hint="Get an alert when spending reaches this percentage of a budget."
                />
              </div>
            </Card>

            <Card>
              <SectionHeading
                icon={Bell}
                title="Notifications"
                description="Control which notifications you receive."
              />

              <div>
                <SettingToggle
                  label="Enable notifications"
                  description="Turn application notifications on or off."
                  checked={settings.notificationEnabled}
                  onChange={(value) =>
                    updateField("notificationEnabled", value)
                  }
                />

                <SettingToggle
                  label="Email notifications"
                  description="Receive supported notifications through email."
                  checked={settings.emailNotifications}
                  onChange={(value) =>
                    updateField("emailNotifications", value)
                  }
                  disabled={!settings.notificationEnabled}
                />

                <SettingToggle
                  label="Push notifications"
                  description="Enable supported push notification preferences."
                  checked={settings.pushNotifications}
                  onChange={(value) =>
                    updateField("pushNotifications", value)
                  }
                  disabled={!settings.notificationEnabled}
                />
              </div>
            </Card>

            <Card>
              <SectionHeading
                icon={Clock3}
                title="Quiet hours"
                description="Set the period when notification delivery should be quiet."
              />

              <SettingToggle
                label="Enable quiet hours"
                description="Apply your quiet hours using your selected timezone."
                checked={settings.quietHoursEnabled}
                onChange={(value) =>
                  updateField("quietHoursEnabled", value)
                }
              />

              {settings.quietHoursEnabled && (
                <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <Input
                    label="Start time"
                    type="time"
                    value={settings.quietHoursStart}
                    onChange={(event) =>
                      updateField("quietHoursStart", event.target.value)
                    }
                  />

                  <Input
                    label="End time"
                    type="time"
                    value={settings.quietHoursEnd}
                    onChange={(event) =>
                      updateField("quietHoursEnd", event.target.value)
                    }
                  />
                </div>
              )}
            </Card>

            <div className="sticky bottom-20 z-10 flex flex-col-reverse gap-3 rounded-lg border border-border-default bg-surface/95 p-3 shadow-sm backdrop-blur sm:bottom-4 sm:flex-row sm:justify-end">
              <Button
                variant="secondary"
                onClick={() => window.location.reload()}
                disabled={busy}
              >
                Discard changes
              </Button>

              <Button
                type="submit"
                loading={saving}
                disabled={busy}
              >
                <Save size={16} aria-hidden="true" />
                Save settings
              </Button>
            </div>
          </form>
        )}
      </div>
    </MainLayout>
  );
}

export default Settings;
