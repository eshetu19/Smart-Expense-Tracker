
import { useId } from "react";

function Input({
  id,
  label,
  type = "text",
  value,
  defaultValue,
  onChange,
  placeholder = "",
  error,
  hint,
  disabled = false,
  readOnly = false,
  required = false,
  className = "",
  wrapperClassName = "",
  ...props
}) {
  // Generate a stable unique ID when the parent doesn't provide one.
  const generatedId = useId();

  const inputId = id ?? generatedId;

  // Generate IDs for the hint and error messages.
  const hintId = `${inputId}-hint`;
  const errorId = `${inputId}-error`;

  // Connect the input to its descriptive messages.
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
      {/* Label */}
      {label && (
        <label
          htmlFor={inputId}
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

      {/* Input field */}
      <input
        {...props}
        id={inputId}
        type={type}
        value={value}
        defaultValue={defaultValue}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        readOnly={readOnly}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={`
          w-full
          rounded-default
          border
          bg-surface
          px-3
          py-2.5
          text-sm
          text-text-primary
          placeholder:text-text-tertiary
          outline-none
          transition-colors
          duration-150

          focus:border-navy-900
          focus:ring-1
          focus:ring-navy-900

          disabled:cursor-not-allowed
          disabled:bg-surface-secondary
          disabled:opacity-60

          read-only:cursor-default

          ${error
            ? "border-expense focus:border-expense focus:ring-expense"
            : "border-border-default"
          }

          ${className}
        `}
      />

      {/* Hint message */}
      {hint && (
        <p
          id={hintId}
          className="text-xs text-text-secondary"
        >
          {hint}
        </p>
      )}

      {/* Validation error */}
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

export default Input;
