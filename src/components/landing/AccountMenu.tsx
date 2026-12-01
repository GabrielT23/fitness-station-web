"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { logout } from "@/services/authService";
import { IconArrowRight, IconChevronDown, IconLogout, IconUser } from "./icons";

export type SessionRole = "admin" | "client";

const PLATFORM = {
  client: { href: "/dashboard", label: "Painel do aluno" },
  admin: { href: "/users", label: "Painel administrativo" },
} as const;

export function AccountMenu({ role }: { role: SessionRole | null }) {
  const router = useRouter();
  const panelId = useId();
  const [open, setOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const firstItemRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (!open) return;
    firstItemRef.current?.focus();
    const onPointer = (e: PointerEvent) => {
      if (!wrapperRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!role) {
    return (
      <Link
        href="/login"
        className="inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-sm font-semibold text-white transition-colors hover:bg-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        Entrar
        <IconArrowRight width={16} height={16} />
      </Link>
    );
  }

  const platform = PLATFORM[role];

  const handleLogout = async () => {
    setLeaving(true);
    try {
      await logout();
    } finally {
      setOpen(false);
      setLeaving(false);
      router.refresh();
    }
  };

  return (
    <div ref={wrapperRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex h-11 items-center gap-2 rounded-full border border-line bg-white pl-1.5 pr-3 text-sm font-semibold text-ink transition-colors hover:border-brand-line hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:pl-2 sm:pr-4"
      >
        <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-soft text-brand">
          <IconUser width={18} height={18} />
        </span>
        <span className="sr-only sm:not-sr-only">Minha conta</span>
        <IconChevronDown
          width={16}
          height={16}
          className={`transition-transform duration-200 motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
        />
      </button>

      <div
        id={panelId}
        hidden={!open}
        className="absolute right-0 mt-2 w-64 origin-top-right rounded-2xl border border-line bg-white p-2 shadow-xl shadow-black/5"
      >
        <p className="px-3 pb-2 pt-1 text-xs text-muted">Você está conectado</p>
        <Link
          ref={firstItemRef}
          href={platform.href}
          className="flex items-center justify-between rounded-xl px-3 py-3 text-sm font-semibold text-ink hover:bg-brand-soft focus-visible:bg-brand-soft focus-visible:outline-2 focus-visible:outline-brand"
        >
          <span>
            Acessar a plataforma
            <span className="block text-xs font-normal text-muted">{platform.label}</span>
          </span>
          <IconArrowRight width={16} height={16} className="text-brand" />
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          disabled={leaving}
          className="flex w-full items-center gap-2 rounded-xl px-3 py-3 text-left text-sm text-muted hover:bg-canvas hover:text-ink focus-visible:outline-2 focus-visible:outline-brand disabled:opacity-60"
        >
          <IconLogout width={16} height={16} />
          {leaving ? "Saindo…" : "Sair da conta"}
        </button>
      </div>
    </div>
  );
}
