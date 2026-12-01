"use client";

import React, { useEffect, useId, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "react-toastify";
import dayjs from "dayjs";
import "dayjs/locale/pt-br";
import { getUserById, User } from "@/services/usersServices";
import {
  AssessmentSheet,
  CreateAssessmentRequest,
  UpdateAssessmentRequest,
  createAssessmentSheet,
  deleteAssessmentSheet,
  listAssessmentSheetsByUser,
  updateAssessmentSheet,
} from "@/services/assessmentService";
import { IconClipboard, IconEdit, IconPlus, IconTrash } from "@/components/landing/icons";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState, LoadingState } from "@/components/ui/States";
import { Dialog } from "@/components/ui/Dialog";
import { ConfirmDialog } from "@/components/modals/ConfirmDialog";
import { buttonClass, iconButtonClass, inputClass, labelClass } from "@/components/ui/styles";

dayjs.locale("pt-br");

// ─── Field definitions ────────────────────────────────────────────────────────

type FieldKey = keyof Omit<AssessmentSheet, "id" | "userId" | "createdAt" | "updatedAt" | "date">;

interface FieldDef {
  key: FieldKey;
  label: string;
  unit?: string;
}

const FIELD_GROUPS: { title: string; fields: FieldDef[] }[] = [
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

type FormValues = Record<FieldKey, string> & { date: string };

function emptyForm(date = ""): FormValues {
  const base: Partial<FormValues> = { date };
  for (const group of FIELD_GROUPS) {
    for (const f of group.fields) {
      base[f.key] = "";
    }
  }
  return base as FormValues;
}

function sheetToForm(sheet: AssessmentSheet): FormValues {
  const form: Partial<FormValues> = {
    date: dayjs(sheet.date).format("YYYY-MM-DD"),
  };
  for (const group of FIELD_GROUPS) {
    for (const f of group.fields) {
      const v = sheet[f.key];
      form[f.key] = v != null ? String(v) : "";
    }
  }
  return form as FormValues;
}

function formToPayload(form: FormValues): Partial<CreateAssessmentRequest> {
  const payload: Record<string, unknown> = { date: form.date };
  for (const group of FIELD_GROUPS) {
    for (const f of group.fields) {
      const v = form[f.key];
      payload[f.key] = v !== "" ? parseFloat(v) : null;
    }
  }
  return payload as Partial<CreateAssessmentRequest>;
}

function summary(sheet: AssessmentSheet): string {
  const parts: string[] = [];
  if (sheet.peso != null) parts.push(`${sheet.peso} kg`);
  if (sheet.gorduraPercent != null) parts.push(`${sheet.gorduraPercent}% gordura`);
  if (sheet.imc != null) parts.push(`IMC ${sheet.imc}`);
  if (sheet.altura != null) parts.push(`${sheet.altura} cm`);
  return parts.join(" · ");
}

// ─── Assessment Form Modal ────────────────────────────────────────────────────

function AssessmentModal({
  userId,
  editing,
  onClose,
  onSaved,
}: {
  userId: string;
  editing: AssessmentSheet | null;
  onClose: () => void;
  onSaved: (sheet: AssessmentSheet) => void;
}) {
  const uid = useId();
  const [form, setForm] = useState<FormValues>(() =>
    editing ? sheetToForm(editing) : emptyForm(dayjs().format("YYYY-MM-DD"))
  );
  const [saving, setSaving] = useState(false);

  const field = (key: keyof FormValues, value: string) =>
    setForm((p) => ({ ...p, [key]: value }));

  const handleSave = async () => {
    if (!form.date) { toast.error("Data é obrigatória."); return; }
    setSaving(true);
    try {
      if (editing) {
        const updated = await updateAssessmentSheet(editing.id, formToPayload(form) as UpdateAssessmentRequest);
        toast.success("Avaliação atualizada!");
        onSaved(updated);
      } else {
        const created = await createAssessmentSheet({ ...formToPayload(form), userId, date: form.date } as CreateAssessmentRequest);
        toast.success("Avaliação criada!");
        onSaved(created);
      }
      onClose();
    } catch {
      toast.error("Erro ao salvar avaliação.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog
      open
      onClose={onClose}
      size="lg"
      title={editing ? "Editar avaliação" : "Nova avaliação"}
      description="Preencha só as medidas coletadas; os campos vazios ficam de fora."
      footer={
        <>
          <button type="button" onClick={onClose} className={buttonClass("secondary")}>
            Cancelar
          </button>
          <button type="button" onClick={handleSave} disabled={saving} className={buttonClass("primary")}>
            {saving ? "Salvando…" : "Salvar avaliação"}
          </button>
        </>
      }
    >
      <div className="space-y-6 pb-2">
        <div className="sm:max-w-56">
          <label htmlFor={`${uid}-date`} className={labelClass}>Data da avaliação</label>
          <input
            id={`${uid}-date`}
            type="date"
            required
            value={form.date}
            onChange={(e) => field("date", e.target.value)}
            className={inputClass()}
          />
        </div>

        {FIELD_GROUPS.map((group) => (
          <fieldset key={group.title}>
            <legend className="mb-3 text-sm font-bold text-ink">{group.title}</legend>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {group.fields.map((f) => (
                <div key={f.key}>
                  <label htmlFor={`${uid}-${f.key}`} className="mb-1 block text-sm text-muted">
                    {f.label}{f.unit ? ` (${f.unit})` : ""}
                  </label>
                  <input
                    id={`${uid}-${f.key}`}
                    type="number"
                    inputMode="decimal"
                    step="0.01"
                    min="0"
                    value={form[f.key]}
                    onChange={(e) => field(f.key, e.target.value)}
                    placeholder="—"
                    className={inputClass(false, "tabular-nums")}
                  />
                </div>
              ))}
            </div>
          </fieldset>
        ))}
      </div>
    </Dialog>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function UserAssessmentsPage() {
  const params = useParams();
  const userId = params?.id as string;
  const router = useRouter();

  const [user, setUser] = useState<User | null>(null);
  const [sheets, setSheets] = useState<AssessmentSheet[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AssessmentSheet | null>(null);
  const [sheetToDelete, setSheetToDelete] = useState<AssessmentSheet | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const [userData, sheetsData] = await Promise.all([
          getUserById(userId),
          listAssessmentSheetsByUser(userId),
        ]);
        if (cancelled) return;
        setUser(userData);
        setSheets(sheetsData);
      } catch {
        if (!cancelled) toast.error("Erro ao carregar dados.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => { cancelled = true; };
  }, [userId]);

  const handleSaved = (sheet: AssessmentSheet) => {
    setSheets((prev) => {
      const idx = prev.findIndex((s) => s.id === sheet.id);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = sheet;
        return updated;
      }
      return [sheet, ...prev];
    });
  };

  const handleDelete = async () => {
    if (!sheetToDelete) return;
    const id = sheetToDelete.id;
    try {
      await deleteAssessmentSheet(id);
      setSheets((prev) => prev.filter((s) => s.id !== id));
      toast.success("Avaliação excluída.");
    } catch {
      toast.error("Erro ao excluir avaliação.");
    } finally {
      setSheetToDelete(null);
    }
  };

  const openCreate = () => { setEditing(null); setModalOpen(true); };
  const openEdit = (sheet: AssessmentSheet) => { setEditing(sheet); setModalOpen(true); };

  const newButton = (
    <button type="button" onClick={openCreate} className={buttonClass("primary")}>
      <IconPlus width={18} height={18} />
      Nova avaliação
    </button>
  );

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl">
        <PageHeader onBack={() => router.push("/avaliacoes")} title="Avaliações do aluno" />
        <LoadingState rows={3} label="Carregando avaliações…" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        onBack={() => router.push("/avaliacoes")}
        eyebrow="Avaliações físicas"
        title={user?.name ?? "Aluno"}
        description={
          <span className="tabular-nums">
            @{user?.username} · {sheets.length} {sheets.length === 1 ? "avaliação" : "avaliações"}
          </span>
        }
        actions={sheets.length > 0 ? newButton : undefined}
      />

      {sheets.length === 0 ? (
        <EmptyState
          icon={<IconClipboard width={26} height={26} />}
          title="Nenhuma avaliação cadastrada"
          text="Registre a primeira avaliação física deste aluno."
          action={newButton}
        />
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
          {sheets.map((sheet) => (
            <li key={sheet.id} className="flex items-center gap-4 px-4 py-3.5 sm:px-5">
              <span className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-brand-soft text-brand-strong">
                <span className="text-lg font-bold leading-none tabular-nums">{dayjs(sheet.date).format("DD")}</span>
                <span className="mt-0.5 text-xs font-medium uppercase">{dayjs(sheet.date).format("MMM")}</span>
              </span>

              <div className="min-w-0 flex-1">
                <p className="font-semibold text-ink">Avaliação de {dayjs(sheet.date).format("DD/MM/YYYY")}</p>
                {summary(sheet) && <p className="mt-0.5 truncate text-sm text-muted tabular-nums">{summary(sheet)}</p>}
              </div>

              <button type="button" onClick={() => openEdit(sheet)} className={iconButtonClass()} aria-label={`Editar avaliação de ${dayjs(sheet.date).format("DD/MM/YYYY")}`}>
                <IconEdit width={18} height={18} />
              </button>
              <button type="button" onClick={() => setSheetToDelete(sheet)} className={iconButtonClass("danger")} aria-label={`Excluir avaliação de ${dayjs(sheet.date).format("DD/MM/YYYY")}`}>
                <IconTrash width={18} height={18} />
              </button>
            </li>
          ))}
        </ul>
      )}

      {modalOpen && (
        <AssessmentModal
          userId={userId}
          editing={editing}
          onClose={() => setModalOpen(false)}
          onSaved={handleSaved}
        />
      )}

      <ConfirmDialog
        isOpen={!!sheetToDelete}
        onClose={() => setSheetToDelete(null)}
        onConfirm={handleDelete}
        title="Excluir avaliação"
        message={`Deseja excluir a avaliação de ${sheetToDelete ? dayjs(sheetToDelete.date).format("DD/MM/YYYY") : ""}? Esta ação não pode ser desfeita.`}
        confirmLabel="Excluir avaliação"
      />
    </div>
  );
}
