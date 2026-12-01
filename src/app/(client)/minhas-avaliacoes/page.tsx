"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import dayjs from "dayjs";
import "dayjs/locale/pt-br";
import { listMyAssessmentSheets, AssessmentSheet } from "@/services/assessmentService";
import { IconChevronRight, IconClipboard } from "@/components/landing/icons";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState, LoadingState } from "@/components/ui/States";
import { focusRingClass } from "@/components/ui/styles";

dayjs.locale("pt-br");

function summary(sheet: AssessmentSheet): string {
  const parts: string[] = [];
  if (sheet.peso != null) parts.push(`${sheet.peso} kg`);
  if (sheet.gorduraPercent != null) parts.push(`${sheet.gorduraPercent}% gordura`);
  if (sheet.imc != null) parts.push(`IMC ${sheet.imc}`);
  if (sheet.altura != null) parts.push(`${sheet.altura} cm`);
  return parts.join(" · ");
}

export default function ClientAvaliacoesPage() {
  const [sheets, setSheets] = useState<AssessmentSheet[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listMyAssessmentSheets()
      .then(setSheets)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <PageHeader backHref="/dashboard" title="Minhas avaliações" description="Suas medidas e resultados de bioimpedância." />

      {loading ? (
        <LoadingState rows={3} label="Carregando avaliações…" />
      ) : sheets.length === 0 ? (
        <EmptyState
          icon={<IconClipboard width={26} height={26} />}
          title="Nenhuma avaliação disponível ainda"
          text="Fale com seu instrutor para agendar sua avaliação física."
        />
      ) : (
        <ul className="space-y-3">
          {sheets.map((sheet) => (
            <li key={sheet.id}>
              <Link
                href={`/minhas-avaliacoes/${sheet.id}`}
                className={`group flex items-center gap-4 rounded-2xl border border-line bg-white p-4 transition-[border-color,box-shadow] hover:border-brand-line hover:shadow-lg hover:shadow-brand/5 sm:p-5 ${focusRingClass}`}
              >
                <span className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-brand-soft text-brand-strong">
                  <span className="text-xl font-bold leading-none tabular-nums">{dayjs(sheet.date).format("DD")}</span>
                  <span className="mt-0.5 text-xs font-medium uppercase">{dayjs(sheet.date).format("MMM")}</span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-ink">Avaliação de {dayjs(sheet.date).format("DD/MM/YYYY")}</span>
                  {summary(sheet) && <span className="mt-0.5 block truncate text-sm text-muted tabular-nums">{summary(sheet)}</span>}
                </span>
                <IconChevronRight className="shrink-0 text-muted transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
