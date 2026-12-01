"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Logo from "@/assets/logo.png";
import { logout as logoutService } from "@/services/authService";
import {
  IconChart,
  IconClipboard,
  IconClose,
  IconDumbbell,
  IconLogout,
  IconMenu,
  IconPlus,
  IconUsers,
} from "@/components/landing/icons";
import { focusRingClass } from "@/components/ui/styles";

const MENU_ITEMS = [
  { href: "/painel", label: "Painel", icon: IconChart },
  { href: "/users", label: "Usuários", icon: IconUsers },
  { href: "/workout-sheets", label: "Fichas de treino", icon: IconDumbbell },
  { href: "/workout-sheets/create", label: "Criar ficha", icon: IconPlus },
  { href: "/avaliacoes", label: "Avaliações", icon: IconClipboard },
];

function isActive(pathname: string, href: string): boolean {
  if (href === "/workout-sheets") {
    return pathname === href || (pathname.startsWith("/workout-sheets/") && !pathname.endsWith("/create"));
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

const DrawerMenu = () => {
  const pathname = usePathname();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => setIsOpen(false), [pathname]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setIsOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isOpen]);

  const logout = async () => {
    setLeaving(true);
    await logoutService();
    router.replace("/login");
  };

  const brand = (
    <Link href="/" className={`flex items-center gap-2.5 rounded-lg ${focusRingClass}`}>
      <Image src={Logo} alt="" width={36} height={36} className="h-9 w-9" />
      <span className="leading-tight">
        <span className="block text-sm font-bold text-ink">Espaço Fitness</span>
        <span className="block text-xs text-muted">Administração</span>
      </span>
    </Link>
  );

  return (
    <>
      {/* Mobile top bar */}
      <div className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line bg-white/90 px-4 backdrop-blur-md md:hidden">
        {brand}
        <button
          type="button"
          className={`grid h-11 w-11 place-items-center rounded-full text-ink hover:bg-canvas ${focusRingClass}`}
          onClick={() => setIsOpen(true)}
          aria-label="Abrir menu"
          aria-expanded={isOpen}
          aria-controls="admin-menu"
        >
          <IconMenu />
        </button>
      </div>

      {isOpen && (
        <div className="animate-[fade-in_150ms_ease-out] fixed inset-0 z-40 bg-ink/40 motion-reduce:animate-none md:hidden" onClick={() => setIsOpen(false)} aria-hidden="true" />
      )}

      <aside
        id="admin-menu"
        aria-label="Menu de administração"
        className={`fixed left-0 top-0 z-50 flex h-dvh w-72 flex-col border-r border-line bg-white transition-transform duration-300 ease-[var(--ease-out-soft)] motion-reduce:transition-none md:w-64 md:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full max-md:invisible"
        }`}
      >
        <div className="flex h-16 items-center justify-between px-5 md:h-20">
          {brand}
          <button
            type="button"
            className={`grid h-10 w-10 place-items-center rounded-full text-muted hover:bg-canvas md:hidden ${focusRingClass}`}
            onClick={() => setIsOpen(false)}
            aria-label="Fechar menu"
          >
            <IconClose />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-2">
          <ul className="space-y-1">
            {MENU_ITEMS.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors ${focusRingClass} ${
                      active ? "bg-brand-soft text-brand-strong" : "text-muted hover:bg-canvas hover:text-ink"
                    }`}
                  >
                    <item.icon width={20} height={20} />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="border-t border-line p-3">
          <button
            type="button"
            onClick={logout}
            disabled={leaving}
            className={`flex h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium text-muted transition-colors hover:bg-canvas hover:text-ink disabled:opacity-60 ${focusRingClass}`}
          >
            <IconLogout width={20} height={20} />
            {leaving ? "Saindo…" : "Sair da conta"}
          </button>
        </div>
      </aside>
    </>
  );
};

export default DrawerMenu;
