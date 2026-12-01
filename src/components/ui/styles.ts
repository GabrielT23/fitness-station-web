/** Shared class names: one source for the look of controls across the app. */

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "dark";
type Size = "sm" | "md" | "lg";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-brand text-white shadow-sm shadow-brand/20 hover:bg-brand-strong",
  secondary: "border border-line bg-white text-ink hover:border-brand-line hover:bg-brand-soft",
  ghost: "text-muted hover:bg-canvas hover:text-ink",
  danger: "border border-red-200 bg-white text-red-700 hover:bg-red-50",
  dark: "bg-ink text-white hover:bg-black",
};

const SIZES: Record<Size, string> = {
  sm: "h-9 px-3 text-sm gap-1.5",
  md: "h-11 px-5 text-sm gap-2",
  lg: "h-12 px-6 text-base gap-2",
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", extra = ""): string {
  return `inline-flex items-center justify-center rounded-full font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${focusRing} ${VARIANTS[variant]} ${SIZES[size]} ${extra}`;
}

export function iconButtonClass(tone: "neutral" | "danger" = "neutral", extra = ""): string {
  const colors = tone === "danger" ? "text-red-600 hover:bg-red-50" : "text-muted hover:bg-canvas hover:text-ink";
  return `grid h-10 w-10 shrink-0 place-items-center rounded-full transition-colors disabled:opacity-50 ${focusRing} ${colors} ${extra}`;
}

export const labelClass = "mb-1.5 block text-sm font-medium text-ink";

export function inputClass(hasError = false, extra = ""): string {
  const border = hasError ? "border-red-400 focus:border-red-500 focus:ring-red-100" : "border-line focus:border-brand focus:ring-brand/15";
  return `h-11 w-full rounded-xl border bg-white px-4 text-base text-ink placeholder:text-muted/70 shadow-xs outline-none transition focus:ring-4 disabled:bg-canvas disabled:text-muted ${border} ${extra}`;
}

export const cardClass = "rounded-2xl border border-line bg-white";

export const focusRingClass = focusRing;
