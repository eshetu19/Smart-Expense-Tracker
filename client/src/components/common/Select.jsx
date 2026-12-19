
import { useId } from "react";
import { ChevronDown } from "lucide-react";

function Select({
  id,
  label,
  name,
  value,
  defaultValue,
  onChange,
  options = [],
  placeholder = "Select an option",
  error,
  hint,
  disabled = false,
  required = false,
  className = "",
  wrapperClassName = "",
  ...props
}) {
  const generatedId = useId();
  const selectId = id ?? generatedId;

  const hintId = `${selectId}-hint`;
  const errorId = `${selectId}-error`;

  const describedBy = [
    props["aria-describedby"],
    hint ? hintId : null,
    error ? errorId : null,
  ]
    .filter(Boolean)
    .join(" ") || undefined;

  return (
    <div
      className={`flex w-full flex-col gap-1.5 ${wrapperClassName}`}
    >
      {label && (
        <label
          htmlFor={selectId}
          className="text-sm font-medium text-text-primary"
        >
          {label}

          {required && (
            <span
              aria-hidden="true"
              className="ml-1 text-expense"
            >
              *
            </span>
          )}
        </label>
      )}

      <div className="relative w-full">
        <select
          {...props}
          id={selectId}
          name={name}
          value={value}
          defaultValue={defaultValue}
          onChange={onChange}
          disabled={disabled}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={`
            w-full
            appearance-none
            rounded-default
            border
            bg-surface
            py-2.5
            pl-3
            pr-10
            text-sm
            text-text-primary
            outline-none
            transition-colors
            duration-150

            focus:border-navy-900
            focus:ring-1
            focus:ring-navy-900

            disabled:cursor-not-allowed
            disabled:bg-surface-secondary
            disabled:opacity-60

            ${error
              ? "border-expense focus:border-expense focus:ring-expense"
              : "border-border-default"
            }

            ${className}
          `}
        >
          <option value="" disabled={required}>
            {placeholder}
          </option>

          {options.map((option) => (
            <option
              key={option.value}
              value={option.value}
              disabled={option.disabled ?? false}
            >
              {option.label}
            </option>
          ))}
        </select>

        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary"
        />
      </div>

      {hint && (
        <p
          id={hintId}
          className="text-xs text-text-secondary"
        >
          {hint}
        </p>
      )}

      {error && (
        <p
          id={errorId}
          className="text-xs text-expense"
          role="alert"
        >
          {error}
        </p>
      )}
    </div>
  );
}

export default Select;
