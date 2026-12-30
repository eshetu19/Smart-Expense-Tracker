
import TagCard from "./TagCard";

function TagList({ tags = [], onEdit, onDelete }) {
  if (tags.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border-default px-4 py-10 text-center">
        <p className="text-sm font-medium text-text-primary">
          No tags available
        </p>

        <p className="mt-1 text-sm text-text-secondary">
          Create your first tag to organize your transactions.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {tags.map((tag) => (
        <TagCard
          key={tag._id}
          tag={tag}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}

export default TagList;
