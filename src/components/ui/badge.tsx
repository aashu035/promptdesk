import { cn } from "@/lib/utils";

type BadgeVariant = "default" | "success" | "warning" | "error" | "info" | "outline";

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  className?: string;
}

const variantStyles: Record<BadgeVariant, string> = {
  default: "bg-[var(--background-subtle)] text-[var(--foreground-muted)]",
  success: "bg-[var(--success-bg)] text-[var(--success)]",
  warning: "bg-[var(--warning-bg)] text-[var(--warning)]",
  error: "bg-[var(--error-bg)] text-[var(--error)]",
  info: "bg-[var(--info-bg)] text-[var(--info)]",
  outline: "border border-[var(--border)] text-[var(--foreground-muted)]",
};

export function Badge({ variant = "default", children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
        variantStyles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

// Status-specific badge for eval runs
export function StatusBadge({ status }: { status: string }) {
  const config: Record<string, { variant: BadgeVariant; label: string }> = {
    PENDING: { variant: "warning", label: "Pending" },
    RUNNING: { variant: "info", label: "Running" },
    COMPLETED: { variant: "success", label: "Completed" },
    FAILED: { variant: "error", label: "Failed" },
  };

  const { variant, label } = config[status] ?? {
    variant: "default" as BadgeVariant,
    label: status,
  };

  return (
    <Badge variant={variant}>
      {(status === "RUNNING") && (
        <span className="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-current animate-pulse" />
      )}
      {label}
    </Badge>
  );
}
