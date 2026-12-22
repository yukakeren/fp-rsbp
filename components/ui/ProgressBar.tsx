
interface ProgressBarProps {
  value: number;
  label?: string;
  className?: string;
}

export default function ProgressBar({
  value,
  label = "Progres",
  className = "",
}: ProgressBarProps) {
  const safeValue = Number.isFinite(value)
    ? Math.min(100, Math.max(0, value))
    : 0;

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={safeValue}
      aria-valuemin={0}
      aria-valuemax={100}
      className={`
        h-2.5 w-full overflow-hidden
        rounded-full bg-sand
        ${className}
      `}
    >
      <div
        className="
          h-full rounded-full bg-brand
          transition-all duration-300 ease-out
        "
        style={{ width: `${safeValue}%` }}
      />
    </div>
  );
}
