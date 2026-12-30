
import { useEffect, useState } from "react";
import Input from "../common/Input";
import Button from "../common/Button";

function TagForm({
  tag = null,
  onSubmit,
  onCancel,
  submitting = false,
  error = null,
}) {
  const [name, setName] = useState("");
  const [color, setColor] = useState("");
  const [nameError, setNameError] = useState("");

  const isEditing = Boolean(tag);

  useEffect(() => {
    setName(tag?.name || "");
    setColor(tag?.color || "");
    setNameError("");
  }, [tag]);

  const handleSubmit = (event) => {
    event.preventDefault();

    const trimmedName = name.trim();

    if (!trimmedName) {
      setNameError("Tag name is required.");
      return;
    }

    if (trimmedName.length > 50) {
      setNameError("Tag name cannot exceed 50 characters.");
      return;
    }

    onSubmit?.({
      name: trimmedName,
      color: color.trim() || null,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <Input
        label="Tag name"
        value={name}
        onChange={(event) => {
          setName(event.target.value);
          setNameError("");
        }}
        placeholder="e.g. Essential"
        maxLength={50}
        required
        error={nameError}
      />

      <Input
        label="Tag color"
        value={color}
        onChange={(event) => setColor(event.target.value)}
        placeholder="e.g. #16A36A"
        maxLength={20}
        hint="Optional. Use a color value such as #16A36A."
      />

      {error && (
        <p className="text-sm text-expense" role="alert">
          {error}
        </p>
      )}

      <div className="flex flex-col-reverse gap-2 border-t border-border-default pt-4 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
          disabled={submitting}
        >
          Cancel
        </Button>

        <Button type="submit" loading={submitting}>
          {isEditing ? "Save changes" : "Create tag"}
        </Button>
      </div>
    </form>
  );
}

export default TagForm;
