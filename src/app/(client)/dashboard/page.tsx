"use client";

import Link from "next/link";
import { IconArrowRight, IconClipboard, IconDumbbell } from "@/components/landing/icons";
import { PageHeader } from "@/components/ui/PageHeader";
import { focusRingClass } from "@/components/ui/styles";

const SHORTCUTS = [
  {
    href: "/workoutSheets",
    title: "Fichas de treino",
    text: "Veja seus treinos, séries, repetições e os vídeos de cada exercício.",
    icon: IconDumbbell,
  },
  {
    href: "/minhas-avaliacoes",
    title: "Minhas avaliações",
    text: "Acompanhe suas medidas e sua evolução física ao longo do tempo.",
    icon: IconClipboard,
  },
];

export default function Dashboard() {
  return (
    <>
      <PageHeader eyebrow="Área do aluno" title="Que bom ter você aqui!" description="Escolha por onde começar hoje." />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {SHORTCUTS.map(({ href, title, text, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={`group flex flex-col rounded-3xl border border-line bg-white p-6 transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-brand-line hover:shadow-xl hover:shadow-brand/5 motion-reduce:transform-none sm:p-7 ${focusRingClass}`}
          >
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-soft text-brand">
              <Icon width={24} height={24} />
            </span>
            <span className="mt-5 text-lg font-bold text-ink">{title}</span>
            <span className="mt-1 text-sm leading-relaxed text-muted">{text}</span>
            <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-strong">
              Acessar
              <IconArrowRight width={16} height={16} className="transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transform-none" />
            </span>
          </Link>
        ))}
      </div>
    </>
  );
}
