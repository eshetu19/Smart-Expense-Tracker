
import { Hash, Pencil, Trash2 } from "lucide-react";

function TagCard({ tag, onEdit, onDelete }) {
  const tagColor = tag.color || "#64748b";

  return (
    <article className="flex min-w-0 items-center justify-between gap-3 rounded-lg border border-border-default bg-surface p-4">
      <div className="flex min-w-0 items-center gap-3">
        <div
          className="flex size-10 shrink-0 items-center justify-center rounded-lg"
          style={{
            backgroundColor: `${tagColor}18`,
            color: tagColor,
          }}
        >
          <Hash size={20} strokeWidth={1.8} />
        </div>

        <div className="min-w-0">
          <h3 className="truncate text-sm font-semibold text-text-primary">
            {tag.name}
          </h3>

          <p className="mt-1 text-xs text-text-secondary">
            Custom tag
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          onClick={() => onEdit?.(tag)}
          aria-label={`Edit ${tag.name}`}
          title="Edit tag"
          className="rounded-md p-2 text-text-secondary transition-colors hover:bg-surface-secondary hover:text-navy-900"
        >
          <Pencil size={17} />
        </button>

        <button
          type="button"
          onClick={() => onDelete?.(tag)}
          aria-label={`Delete ${tag.name}`}
          title="Delete tag"
          className="rounded-md p-2 text-text-secondary transition-colors hover:bg-expense-subtle hover:text-expense-text"
        >
          <Trash2 size={17} />
        </button>
      </div>
    </article>
  );
}

export default TagCard;
