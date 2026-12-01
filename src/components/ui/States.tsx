import type { ReactNode } from "react";

/** Placeholder rows while data loads; announces the loading state to screen readers. */
export function LoadingState({ rows = 4, label = "Carregando…", variant = "list" }: { rows?: number; label?: string; variant?: "list" | "grid" }) {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">{label}</span>
      <div className={variant === "grid" ? "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" : "space-y-3"} aria-hidden="true">
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="flex items-center gap-4 rounded-2xl border border-line bg-white p-4">
            <div className="h-11 w-11 shrink-0 animate-pulse rounded-xl bg-canvas motion-reduce:animate-none" />
            <div className="flex-1 space-y-2">
              <div className="h-3.5 w-2/5 animate-pulse rounded-full bg-canvas motion-reduce:animate-none" />
              <div className="h-3 w-3/5 animate-pulse rounded-full bg-canvas motion-reduce:animate-none" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function EmptyState({ icon, title, text, action }: { icon?: ReactNode; title: string; text?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-3xl border border-dashed border-line bg-white px-6 py-14 text-center">
      {icon && <div className="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-brand-soft text-brand">{icon}</div>}
      <p className="text-base font-semibold text-ink">{title}</p>
      {text && <p className="mt-1 max-w-sm text-sm text-muted">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
