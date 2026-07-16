import { cn } from "@/lib/utils";
import { forwardRef, type TextareaHTMLAttributes } from "react";

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, hint, id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");

    return (
      <div className="space-y-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-sm font-medium text-[var(--foreground)]"
          >
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={inputId}
          className={cn(
            "flex min-h-[120px] w-full rounded-[var(--radius-md)] border border-[var(--border)]",
            "bg-[var(--background-card)] px-3 py-2 text-sm text-[var(--foreground)]",
            "placeholder:text-[var(--foreground-subtle)]",
            "transition-colors duration-150 resize-y",
            "hover:border-[var(--border-hover)]",
            "focus:outline-none focus:ring-2 focus:ring-[var(--ring)] focus:border-transparent",
            "disabled:opacity-50 disabled:cursor-not-allowed",
            "font-mono",
            error && "border-[var(--error)] focus:ring-[var(--error)]",
            className
          )}
          {...props}
        />
        {error && (
          <p className="text-xs text-[var(--error)]">{error}</p>
        )}
        {hint && !error && (
          <p className="text-xs text-[var(--foreground-subtle)]">{hint}</p>
        )}
      </div>
    );
  }
);

Textarea.displayName = "Textarea";
export { Textarea };
