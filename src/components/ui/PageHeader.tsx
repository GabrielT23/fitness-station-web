import Link from "next/link";
import type { ReactNode } from "react";
import { IconChevronLeft } from "@/components/landing/icons";
import { iconButtonClass } from "./styles";

interface PageHeaderProps {
  title: ReactNode;
  description?: ReactNode;
  eyebrow?: string;
  backHref?: string;
  onBack?: () => void;
  actions?: ReactNode;
}

export function PageHeader({ title, description, eyebrow, backHref, onBack, actions }: PageHeaderProps) {
  const back = backHref ? (
    <Link href={backHref} className={iconButtonClass("neutral", "-ml-2 mt-0.5")} aria-label="Voltar">
      <IconChevronLeft />
    </Link>
  ) : onBack ? (
    <button type="button" onClick={onBack} className={iconButtonClass("neutral", "-ml-2 mt-0.5")} aria-label="Voltar">
      <IconChevronLeft />
    </button>
  ) : null;

  return (
    <header className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex min-w-0 items-start gap-2">
        {back}
        <div className="min-w-0">
          {eyebrow && <p className="text-sm font-semibold text-brand-strong">{eyebrow}</p>}
          <h1 className="text-2xl font-extrabold tracking-tight text-ink text-balance sm:text-3xl">{title}</h1>
          {description && <div className="mt-1 text-sm text-muted sm:text-base">{description}</div>}
        </div>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}
