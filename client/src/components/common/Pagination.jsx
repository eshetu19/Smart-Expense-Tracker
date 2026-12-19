
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";

function getPageNumbers(totalPages, currentPage, siblingCount) {
  const totalPageNumbers = siblingCount * 2 + 5;

  if (totalPages <= totalPageNumbers) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const leftSibling = Math.max(currentPage - siblingCount, 1);
  const rightSibling = Math.min(currentPage + siblingCount, totalPages);

  const showLeftDots = leftSibling > 2;
  const showRightDots = rightSibling < totalPages - 1;

  if (!showLeftDots && showRightDots) {
    const leftRange = Array.from(
      { length: 3 + siblingCount * 2 },
      (_, index) => index + 1
    );

    return [...leftRange, "...", totalPages];
  }

  if (showLeftDots && !showRightDots) {
    const start = totalPages - (3 + siblingCount * 2) + 1;

    const rightRange = Array.from(
      { length: 3 + siblingCount * 2 },
      (_, index) => start + index
    );

    return [1, "...", ...rightRange];
  }

  const middleRange = Array.from(
    { length: rightSibling - leftSibling + 1 },
    (_, index) => leftSibling + index
  );

  return [1, "...", ...middleRange, "...", totalPages];
}

function Pagination({
  currentPage = 1,
  totalPages = 1,
  onPageChange,
  totalItems,
  pageSize,
  siblingCount = 1,
  showSummary = true,
  className = "",
}) {
  const safeTotalPages = Math.max(0, Math.floor(totalPages));
  const safeCurrentPage = Math.min(
    Math.max(1, Math.floor(currentPage)),
    Math.max(1, safeTotalPages)
  );

  const safeSiblingCount = Math.max(0, Math.floor(siblingCount));

  if (safeTotalPages === 0) return null;

  const canGoPrevious = safeCurrentPage > 1;
  const canGoNext = safeCurrentPage < safeTotalPages;

  const pages = getPageNumbers(
    safeTotalPages,
    safeCurrentPage,
    safeSiblingCount
  );

  const hasSummary =
    showSummary &&
    Number.isFinite(totalItems) &&
    Number.isFinite(pageSize) &&
    totalItems >= 0 &&
    pageSize > 0;

  const startItem =
    totalItems === 0 ? 0 : (safeCurrentPage - 1) * pageSize + 1;

  const endItem = Math.min(
    safeCurrentPage * pageSize,
    totalItems
  );

  function handlePageChange(page) {
    if (
      page < 1 ||
      page > safeTotalPages ||
      page === safeCurrentPage
    ) {
      return;
    }

    onPageChange?.(page);
  }

  const buttonBase = `
    inline-flex
    h-9
    min-w-9
    items-center
    justify-center
    rounded-default
    border
    border-border-default
    bg-surface
    text-sm
    font-medium
    text-text-primary
    transition-colors
    hover:bg-canvas
    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-navy-900
    focus-visible:ring-offset-2
    disabled:cursor-not-allowed
    disabled:opacity-40
  `;

  return (
    <nav
      aria-label="Pagination"
      className={`flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between ${className}`}
    >
      {hasSummary && (
        <p
          className="text-sm text-text-secondary"
          aria-live="polite"
          aria-atomic="true"
        >
          Showing{" "}
          <span className="font-medium text-text-primary">
            {startItem}–{endItem}
          </span>{" "}
          of{" "}
          <span className="font-medium text-text-primary">
            {totalItems}
          </span>{" "}
          results
        </p>
      )}

      <div className="flex flex-wrap items-center gap-1">
        <button
          type="button"
          aria-label="Go to first page"
          disabled={!canGoPrevious}
          onClick={() => handlePageChange(1)}
          className={buttonBase}
        >
          <ChevronsLeft size={16} aria-hidden="true" />
        </button>

        <button
          type="button"
          aria-label="Go to previous page"
          disabled={!canGoPrevious}
          onClick={() => handlePageChange(safeCurrentPage - 1)}
          className={buttonBase}
        >
          <ChevronLeft size={16} aria-hidden="true" />
        </button>

        {pages.map((page, index) =>
          page === "..." ? (
            <span
              key={`ellipsis-${index}`}
              aria-hidden="true"
              className="flex h-9 min-w-9 items-center justify-center text-text-tertiary"
            >
              ...
            </span>
          ) : (
            <button
              key={page}
              type="button"
              aria-label={`Go to page ${page}`}
              aria-current={
                page === safeCurrentPage ? "page" : undefined
              }
              onClick={() => handlePageChange(page)}
              className={`
                ${buttonBase}
                ${
                  page === safeCurrentPage
                    ? "border-navy-900 bg-navy-900 text-white hover:bg-navy-800"
                    : ""
                }
              `}
            >
              {page}
            </button>
          )
        )}

        <button
          type="button"
          aria-label="Go to next page"
          disabled={!canGoNext}
          onClick={() => handlePageChange(safeCurrentPage + 1)}
          className={buttonBase}
        >
          <ChevronRight size={16} aria-hidden="true" />
        </button>

        <button
          type="button"
          aria-label="Go to last page"
          disabled={!canGoNext}
          onClick={() => handlePageChange(safeTotalPages)}
          className={buttonBase}
        >
          <ChevronsRight size={16} aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}

export default Pagination;
