"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import Logo from "@/assets/logo.png";
import { logout as logoutService } from "@/services/authService";
import { IconClipboard, IconDumbbell, IconHome, IconLogout } from "@/components/landing/icons";
import { focusRingClass } from "@/components/ui/styles";

const NAV = [
  { href: "/dashboard", label: "Início", icon: IconHome },
  { href: "/workoutSheets", label: "Treinos", icon: IconDumbbell },
  { href: "/minhas-avaliacoes", label: "Avaliações", icon: IconClipboard },
];

const isActive = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);

export function ClientNav() {
  const pathname = usePathname();
  const router = useRouter();
  const [leaving, setLeaving] = useState(false);

  const logout = async () => {
    setLeaving(true);
    await logoutService();
    router.replace("/login");
  };

  return (
    <>
      <header className="no-print sticky top-0 z-30 border-b border-line bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center gap-4 px-4 sm:px-6">
          <Link href="/" className={`flex items-center gap-2.5 rounded-lg ${focusRingClass}`}>
            <Image src={Logo} alt="" width={36} height={36} className="h-9 w-9" />
            <span className="text-base font-bold tracking-tight text-ink">Espaço Fitness</span>
          </Link>

          <nav aria-label="Área do aluno" className="ml-auto hidden items-center gap-1 md:flex">
            {NAV.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-medium transition-colors ${focusRingClass} ${
                    active ? "bg-brand-soft text-brand-strong" : "text-muted hover:text-ink"
                  }`}
                >
                  <item.icon width={18} height={18} />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={logout}
            disabled={leaving}
            className={`ml-auto inline-flex h-10 items-center gap-2 rounded-full px-3 text-sm font-medium text-muted transition-colors hover:bg-canvas hover:text-ink disabled:opacity-60 md:ml-2 ${focusRingClass}`}
          >
            <IconLogout width={18} height={18} />
            {leaving ? "Saindo…" : "Sair"}
          </button>
        </div>
      </header>

      <nav
        aria-label="Área do aluno"
        className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
      >
        <ul className="grid grid-cols-3">
          {NAV.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex h-16 flex-col items-center justify-center gap-1 text-xs font-medium ${focusRingClass} ${
                    active ? "text-brand" : "text-muted"
                  }`}
                >
                  <item.icon width={22} height={22} strokeWidth={active ? 2.4 : 1.8} />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
