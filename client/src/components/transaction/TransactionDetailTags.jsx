
import { Hash, Tags } from "lucide-react";
import Card from "../common/Card";

function TransactionDetailTags({ tags = [] }) {
  const normalizedTags = tags
    .map((tag) => {
      if (typeof tag === "string") return tag;
      return tag?.name || "";
    })
    .filter(Boolean);

  return (
    <Card>
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Tags size={18} className="text-text-secondary" />
          <h2 className="text-base font-semibold text-text-primary">
            Transaction tags
          </h2>
          <span className="ml-auto text-xs text-text-secondary">
            {normalizedTags.length}{" "}
            {normalizedTags.length === 1 ? "tag" : "tags"}
          </span>
        </div>

        {normalizedTags.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {normalizedTags.map((tag, index) => (
              <span
                key={`${tag}-${index}`}
                className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-border-default bg-surface-secondary px-3 py-1.5 text-xs font-medium text-text-primary"
              >
                <Hash
                  size={13}
                  className="shrink-0 text-text-secondary"
                />
                <span className="truncate">{tag}</span>
              </span>
            ))}
          </div>
        ) : (
          <p className="rounded-lg border border-dashed border-border-default px-4 py-6 text-center text-sm text-text-secondary">
            No tags have been added to this transaction.
          </p>
        )}
      </div>
    </Card>
  );
}

export default TransactionDetailTags;
