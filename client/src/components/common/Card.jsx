
function Card({
  children,
  className = "",
  padding = "p-5",
}) {
  return (
    <div
      className={`
        rounded-xl
        border border-border-default
        bg-surface
        ${padding}
        ${className}
      `}
    >
      {children}
    </div>
  );
}

export default Card;
