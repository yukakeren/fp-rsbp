
import type { ButtonHTMLAttributes } from "react";

type ButtonVariant = "primary" | "outline" | "soft" | "ghost";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-brand text-ink hover:bg-brand-dark",
  outline:
    "border border-brand bg-transparent text-ink hover:bg-peach",
  soft:
    "bg-sand text-ink hover:bg-peach",
  ghost:
    "bg-transparent text-body hover:text-brand-dark",
};

export default function Button({
  variant = "primary",
  className = "",
  children,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`
        inline-flex items-center justify-center gap-2
        rounded-full px-6 py-3
        text-sm font-semibold
        transition-colors duration-200
        focus-visible:outline-2
        focus-visible:outline-offset-2
        focus-visible:outline-brand
        disabled:cursor-not-allowed
        disabled:opacity-50
        ${variants[variant]}
        ${className}
      `}
      {...props}
    >
      {children}
    </button>
  );
}