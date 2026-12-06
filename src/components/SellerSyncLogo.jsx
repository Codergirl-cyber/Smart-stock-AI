export default function SellerSyncLogo({
  size = 28,
  variant = "default", // default | compact
  className = "",
}) {
  const textSize = variant === "compact" ? 14 : Math.max(15, Math.round(size * 0.56));

  return (
    <div
      className={className}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 10,
        userSelect: "none",
      }}
    >
      <span
        style={{
          fontWeight: 900,
          fontSize: textSize,
          letterSpacing: "-0.4px",
          color: "var(--text-primary)",
        }}
      >
        SellerSync
      </span>
    </div>
  );
}

