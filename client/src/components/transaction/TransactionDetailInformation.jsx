
import {
  CalendarClock,
  CreditCard,
  FileText,
  Hash,
  MapPin,
  Tag,
} from "lucide-react";

import Card from "../common/Card";

const paymentMethodLabels = {
  CASH: "Cash",
  BANK_TRANSFER: "Bank transfer",
  CARD: "Card",
  MOBILE_MONEY: "Mobile money",
  OTHER: "Other",
};

function formatDateTime(value, locale) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function DetailItem({ icon: Icon, label, value }) {
  return (
    <div className="flex min-w-0 items-start gap-3">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-surface-secondary text-text-secondary">
        <Icon size={17} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-xs text-text-secondary">{label}</p>
        <p className="mt-1 break-words text-sm font-medium text-text-primary">
          {value || "—"}
        </p>
      </div>
    </div>
  );
}

function TransactionDetailInformation({
  transaction,
  locale = "en-US",
}) {
  if (!transaction) return null;

  const category =
    transaction.category &&
    typeof transaction.category === "object"
      ? transaction.category.name
      : "Uncategorized";

  const paymentMethod =
    paymentMethodLabels[transaction.paymentMethod] ||
    transaction.paymentMethod ||
    "—";

  return (
    <Card>
      <div className="space-y-5">
        <div>
          <h2 className="text-base font-semibold text-text-primary">
            Transaction details
          </h2>
          <p className="mt-1 text-sm text-text-secondary">
            Additional information associated with this transaction.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <DetailItem
            icon={Tag}
            label="Category"
            value={category}
          />

          <DetailItem
            icon={CreditCard}
            label="Payment method"
            value={paymentMethod}
          />

          <DetailItem
            icon={Hash}
            label="Reference number"
            value={transaction.referenceNumber}
          />

          <DetailItem
            icon={MapPin}
            label="Location"
            value={transaction.location}
          />
        </div>

        {transaction.description && (
          <div className="border-t border-border-default pt-5">
            <div className="flex items-start gap-3">
              <FileText
                size={18}
                className="mt-0.5 shrink-0 text-text-secondary"
              />

              <div className="min-w-0">
                <h3 className="text-sm font-medium text-text-primary">
                  Description
                </h3>

                <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-text-secondary">
                  {transaction.description}
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-5 border-t border-border-default pt-5 sm:grid-cols-2">
          <DetailItem
            icon={CalendarClock}
            label="Created"
            value={formatDateTime(transaction.createdAt, locale)}
          />

          <DetailItem
            icon={CalendarClock}
            label="Last updated"
            value={formatDateTime(transaction.updatedAt, locale)}
          />
        </div>
      </div>
    </Card>
  );
}

export default TransactionDetailInformation;
