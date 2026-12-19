
import { useId } from "react";
import { Inbox } from "lucide-react";
import Button from "./Button";

function EmptyState({
  icon: Icon = Inbox,
  title = "Nothing here yet",
  description = "There is no data to display right now.",
  action,
  secondaryAction,
  className = "",
}) {
  const headingId = useId();

  return (
    <section
      className={`
        flex
        min-h-64
        flex-col
        items-center
        justify-center
        rounded-lg
        border
        border-dashed
        border-border-default
        bg-surface
        px-6
        py-10
        text-center
        ${className}
      `}
      aria-labelledby={headingId}
    >
      <div
        className="
          mb-4
          flex
          h-14
          w-14
          items-center
          justify-center
          rounded-full
          bg-surface-secondary
          text-text-secondary
        "
        aria-hidden="true"
      >
        <Icon size={26} strokeWidth={1.8} />
      </div>

      <h2
        id={headingId}
        className="text-base font-semibold text-text-primary"
      >
        {title}
      </h2>

      {description && (
        <p className="mt-2 max-w-md text-sm leading-6 text-text-secondary">
          {description}
        </p>
      )}

      {(action || secondaryAction) && (
        <div className="mt-6 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
          {action && (
            <Button
              type="button"
              variant={action.variant || "primary"}
              size={action.size || "md"}
              disabled={action.disabled}
              loading={action.loading}
              onClick={action.onClick}
            >
              {action.label}
            </Button>
          )}

          {secondaryAction && (
            <Button
              type="button"
              variant={secondaryAction.variant || "secondary"}
              size={secondaryAction.size || "md"}
              disabled={secondaryAction.disabled}
              loading={secondaryAction.loading}
              onClick={secondaryAction.onClick}
            >
              {secondaryAction.label}
            </Button>
          )}
        </div>
      )}
    </section>
  );
}

export default EmptyState;
