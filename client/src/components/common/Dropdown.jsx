
import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";

function Dropdown({
  trigger = "Actions",
  triggerLabel = "Open menu",
  items = [],
  align = "right",
  className = "",
  triggerClassName = "",
}) {
  const [isOpen, setIsOpen] = useState(false);

  const dropdownRef = useRef(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const itemRefs = useRef([]);
  const focusLastItemRef = useRef(false);

  const menuId = useId();

  const enabledItems = items.filter((item) => !item.disabled);

  useEffect(() => {
    if (!isOpen) return;

    const menuItems = itemRefs.current.filter(Boolean);

    if (focusLastItemRef.current) {
      menuItems[menuItems.length - 1]?.focus();
      focusLastItemRef.current = false;
    } else {
      menuItems[0]?.focus();
    }

    function handleOutsideClick(event) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener("pointerdown", handleOutsideClick);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
    };
  }, [isOpen]);

  function openMenu(focusLast = false) {
    focusLastItemRef.current = focusLast;
    setIsOpen(true);
  }

  function closeMenu(restoreFocus = false) {
    setIsOpen(false);

    if (restoreFocus) {
      triggerRef.current?.focus();
    }
  }

  function handleTriggerKeyDown(event) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      openMenu(false);
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      openMenu(true);
    }
  }

  function handleMenuKeyDown(event) {
    const currentIndex = itemRefs.current.indexOf(document.activeElement);
    const menuItems = itemRefs.current.filter(Boolean);

    if (!menuItems.length) return;

    if (event.key === "Escape") {
      event.preventDefault();
      closeMenu(true);
      return;
    }

    if (event.key === "Tab") {
      closeMenu(false);
      return;
    }

    let nextIndex = currentIndex;

    if (event.key === "ArrowDown") {
      nextIndex = (currentIndex + 1) % menuItems.length;
    } else if (event.key === "ArrowUp") {
      nextIndex =
        (currentIndex - 1 + menuItems.length) % menuItems.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = menuItems.length - 1;
    } else {
      return;
    }

    event.preventDefault();
    menuItems[nextIndex]?.focus();
  }

  function handleItemClick(item) {
    if (item.disabled) return;

    closeMenu(true);
    item.onClick?.();
  }

  return (
    <div
      ref={dropdownRef}
      className={`relative inline-block ${className}`}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-label={triggerLabel}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={menuId}
        onClick={() => setIsOpen((previous) => !previous)}
        onKeyDown={handleTriggerKeyDown}
        className={`
          inline-flex
          items-center
          justify-center
          gap-2
          rounded-default
          border
          border-border-default
          bg-surface
          px-3
          py-2
          text-sm
          font-medium
          text-text-primary
          transition-colors
          hover:bg-canvas
          focus-visible:outline-none
          focus-visible:ring-2
          focus-visible:ring-navy-900
          focus-visible:ring-offset-2
          ${triggerClassName}
        `}
      >
        {trigger}
        <ChevronDown
          size={16}
          aria-hidden="true"
          className={`transition-transform ${isOpen ? "rotate-180" : ""}`}
        />
      </button>

      {isOpen && (
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          aria-label={`${triggerLabel} options`}
          onKeyDown={handleMenuKeyDown}
          className={`
            absolute
            top-full
            z-50
            mt-2
            min-w-44
            rounded-md
            border
            border-border-default
            bg-surface
            p-1
            shadow-lg
            ${align === "left" ? "left-0" : "right-0"}
          `}
        >
          {items.map((item, index) => (
            <button
              key={item.id ?? item.label}
              ref={(element) => {
                itemRefs.current[index] = element;
              }}
              type="button"
              role="menuitem"
              tabIndex={item.disabled ? -1 : 0}
              disabled={item.disabled}
              onClick={() => handleItemClick(item)}
              className={`
                flex
                w-full
                items-center
                gap-3
                rounded-default
                px-3
                py-2
                text-left
                text-sm
                transition-colors
                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-inset
                focus-visible:ring-navy-900
                disabled:cursor-not-allowed
                disabled:opacity-50
                ${
                  item.variant === "danger"
                    ? "text-expense hover:bg-expense-subtle"
                    : "text-text-primary hover:bg-canvas"
                }
              `}
            >
              {item.icon && (
                <span aria-hidden="true" className="shrink-0">
                  {item.icon}
                </span>
              )}

              <span>{item.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default Dropdown;
