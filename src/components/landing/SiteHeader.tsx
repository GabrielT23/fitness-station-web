"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Logo from "@/assets/logo.png";
import { AccountMenu, SessionRole } from "./AccountMenu";
import { BRAND_NAME, SECTIONS, SectionId } from "./content";
import { IconClose, IconMenu } from "./icons";

function useActiveSection(enabled: boolean): SectionId | null {
  const [active, setActive] = useState<SectionId>("inicio");

  useEffect(() => {
    if (!enabled) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((e) => e.isIntersecting);
        if (visible) setActive(visible.target.id as SectionId);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    for (const { id } of SECTIONS) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [enabled]);

  return enabled ? active : null;
}

const linkBase =
  "relative rounded-full px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

export function SiteHeader({ role }: { role: SessionRole | null }) {
  const pathname = usePathname();
  const onHome = pathname === "/";
  const onPrivacy = pathname === "/privacidade";
  const active = useActiveSection(onHome);
  const sectionHref = (id: string) => (onHome ? `#${id}` : `/#${id}`);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    firstLinkRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header
      className={`sticky top-0 z-40 border-b bg-white/90 backdrop-blur-md transition-[border-color,box-shadow] duration-200 ${
        scrolled ? "border-line shadow-sm shadow-black/[0.03]" : "border-transparent"
      }`}
    >
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-ink focus:px-4 focus:py-2 focus:text-white"
      >
        Pular para o conteúdo
      </a>

      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand">
          <Image src={Logo} alt="" width={36} height={36} className="h-9 w-9" priority />
          <span className="text-base font-bold tracking-tight text-ink">{BRAND_NAME}</span>
        </Link>

        <nav aria-label="Seções da página" className="ml-auto hidden items-center gap-1 md:flex">
          {SECTIONS.map((s) => {
            const isActive = active === s.id;
            return (
              <a
                key={s.id}
                href={sectionHref(s.id)}
                aria-current={isActive ? "location" : undefined}
                className={`${linkBase} ${isActive ? "text-brand" : "text-muted hover:text-ink"}`}
              >
                {s.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-3 -bottom-0.5 h-0.5 origin-left rounded-full bg-brand transition-transform duration-300 ease-[var(--ease-out-soft)] motion-reduce:transition-none ${
                    isActive ? "scale-x-100" : "scale-x-0"
                  }`}
                />
              </a>
            );
          })}
          <Link
            href="/privacidade"
            aria-current={onPrivacy ? "page" : undefined}
            className={`${linkBase} ${onPrivacy ? "text-brand" : "text-muted hover:text-ink"}`}
          >
            Privacidade
          </Link>
        </nav>

        <div className="ml-auto flex items-center gap-2 md:ml-4">
          <AccountMenu role={role} />
          <button
            ref={menuButtonRef}
            type="button"
            className="grid h-11 w-11 place-items-center rounded-full text-ink hover:bg-canvas focus-visible:outline-2 focus-visible:outline-brand md:hidden"
            aria-expanded={menuOpen}
            aria-controls="menu-mobile"
            aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
            onClick={() => setMenuOpen((v) => !v)}
          >
            {menuOpen ? <IconClose /> : <IconMenu />}
          </button>
        </div>
      </div>

      <nav
        id="menu-mobile"
        aria-label="Menu"
        hidden={!menuOpen}
        className="border-t border-line bg-white px-4 pb-4 pt-2 md:hidden"
      >
        <ul className="flex flex-col">
          {SECTIONS.map((s, i) => (
            <li key={s.id}>
              <a
                ref={i === 0 ? firstLinkRef : undefined}
                href={sectionHref(s.id)}
                onClick={closeMenu}
                aria-current={active === s.id ? "location" : undefined}
                className={`flex h-12 items-center rounded-xl px-3 text-base font-medium focus-visible:outline-2 focus-visible:outline-brand ${
                  active === s.id ? "bg-brand-soft text-brand" : "text-ink"
                }`}
              >
                {s.label}
              </a>
            </li>
          ))}
          <li>
            <Link
              href="/privacidade"
              onClick={closeMenu}
              aria-current={onPrivacy ? "page" : undefined}
              className={`flex h-12 items-center rounded-xl px-3 text-base font-medium focus-visible:outline-2 focus-visible:outline-brand ${
                onPrivacy ? "bg-brand-soft text-brand" : "text-ink"
              }`}
            >
              Política de privacidade
            </Link>
          </li>
        </ul>
      </nav>
    </header>
  );
}
