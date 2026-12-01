"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Logo from "../../../../assets/logo.png";
import dayjs from "dayjs";
import "dayjs/locale/pt-br";
dayjs.locale("pt-br");
import { getAssessmentSheetById, AssessmentSheet } from "@/services/assessmentService";
import { IconPrinter } from "@/components/landing/icons";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState, LoadingState } from "@/components/ui/States";
import { buttonClass } from "@/components/ui/styles";

type FieldKey = keyof Omit<AssessmentSheet, "id" | "userId" | "createdAt" | "updatedAt" | "date">;
interface FieldDef { key: FieldKey; label: string; unit?: string }
interface Group { title: string; fields: FieldDef[] }

const FIELD_GROUPS: Group[] = [
  {
    title: "Medidas Gerais",
    fields: [
      { key: "altura", label: "Altura", unit: "cm" },
      { key: "peso", label: "Peso", unit: "kg" },
    ],
  },
  {
    title: "Membros Superiores",
    fields: [
      { key: "bracoD", label: "Braço D", unit: "cm" },
      { key: "bracoE", label: "Braço E", unit: "cm" },
      { key: "antebracoD", label: "Antebraço D", unit: "cm" },
      { key: "antebracoE", label: "Antebraço E", unit: "cm" },
      { key: "bicepsD", label: "Bíceps D", unit: "cm" },
      { key: "bicepsE", label: "Bíceps E", unit: "cm" },
    ],
  },
  {
    title: "Tronco",
    fields: [
      { key: "torax1", label: "Tórax 1", unit: "cm" },
      { key: "torax2", label: "Tórax 2", unit: "cm" },
      { key: "cintura", label: "Cintura", unit: "cm" },
      { key: "abdomen", label: "Abdômen", unit: "cm" },
      { key: "quadril", label: "Quadril", unit: "cm" },
    ],
  },
  {
    title: "Membros Inferiores",
    fields: [
      { key: "coxaSupD", label: "Coxa Sup D", unit: "cm" },
      { key: "coxaSupE", label: "Coxa Sup E", unit: "cm" },
      { key: "coxaMedD", label: "Coxa Med D", unit: "cm" },
      { key: "coxaMedE", label: "Coxa Med E", unit: "cm" },
      { key: "coxaInfD", label: "Coxa Inf D", unit: "cm" },
      { key: "coxaInfE", label: "Coxa Inf E", unit: "cm" },
      { key: "pantD", label: "Panturrilha D", unit: "cm" },
      { key: "pantE", label: "Panturrilha E", unit: "cm" },
    ],
  },
  {
    title: "Bioimpedância",
    fields: [
      { key: "imc", label: "IMC" },
      { key: "gorduraPercent", label: "Gordura", unit: "%" },
      { key: "musculoPercent", label: "Músculo", unit: "%" },
      { key: "visceralFat", label: "Gordura Visceral" },
      { key: "idadeCorporal", label: "Idade Corporal" },
      { key: "metabolismoBasal", label: "Metabolismo Basal", unit: "kcal" },
    ],
  },
];

export default function ClientAssessmentDetailPage() {
  const params = useParams();
  const id = params?.id as string;

  const [sheet, setSheet] = useState<AssessmentSheet | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAssessmentSheetById(id)
      .then(setSheet)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <>
        <PageHeader backHref="/minhas-avaliacoes" title="Ficha de avaliação" />
        <LoadingState rows={3} label="Carregando avaliação…" />
      </>
    );
  }

  if (!sheet) {
    return (
      <>
        <PageHeader backHref="/minhas-avaliacoes" title="Ficha de avaliação" />
        <EmptyState title="Avaliação não encontrada" text="Volte para a lista e escolha outra avaliação." />
      </>
    );
  }

  return (
    <>
      <style>{`
        @page { margin: 0; }
        @media print {
          body { background: white !important; padding: 16mm 14mm; }
          .print-card { break-inside: avoid; border: 1px solid #e5e7eb !important; }
        }
      `}</style>

      <div className="no-print">
        <PageHeader
          backHref="/minhas-avaliacoes"
          title="Ficha de avaliação"
          description={dayjs(sheet.date).format("DD [de] MMMM [de] YYYY")}
          actions={
            <button type="button" onClick={() => window.print()} className={buttonClass("secondary")}>
              <IconPrinter width={18} height={18} />
              Imprimir ou salvar PDF
            </button>
          }
        />
      </div>

      <div className="mb-6 hidden items-center justify-between print:flex">
        <div>
          <h1 className="text-2xl font-bold text-ink">Ficha de avaliação</h1>
          <p className="text-sm text-muted">{dayjs(sheet.date).format("DD [de] MMMM [de] YYYY")}</p>
        </div>
        <div className="flex items-center gap-2">
          <Image src={Logo} alt="" width={36} height={36} />
          <span className="font-bold text-brand">Espaço Fitness</span>
        </div>
      </div>

      <div className="space-y-4">
        {FIELD_GROUPS.map((group) => {
          const filled = group.fields.filter((f) => sheet[f.key] != null);
          if (filled.length === 0) return null;
          return (
            <section key={group.title} aria-labelledby={`g-${group.title}`} className="print-card rounded-2xl border border-line bg-white p-5 sm:p-6">
              <h2 id={`g-${group.title}`} className="mb-4 text-sm font-bold text-ink">
                {group.title}
              </h2>
              <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {filled.map((f) => (
                  <div key={f.key} className="rounded-xl bg-canvas p-3">
                    <dt className="text-xs text-muted">{f.label}</dt>
                    <dd className="mt-0.5 text-lg font-bold text-ink tabular-nums">
                      {sheet[f.key]}
                      {f.unit && <span className="ml-1 text-sm font-normal text-muted">{f.unit}</span>}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          );
        })}
      </div>
    </>
  );
}
