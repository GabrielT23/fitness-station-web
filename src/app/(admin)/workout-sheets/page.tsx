"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useWorkoutSheets } from "@/hooks/useWorkoutSheets";
import { WorkoutSheet } from "@/services/workoutSheetService";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { IconDumbbell, IconEdit, IconPlus, IconTrash, IconUserMinus, IconUsers } from "@/components/landing/icons";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState, LoadingState } from "@/components/ui/States";
import { SearchField, SegmentedFilter } from "@/components/ui/Filters";
import { Dialog } from "@/components/ui/Dialog";
import { ConfirmDialog } from "@/components/modals/ConfirmDialog";
import { buttonClass, iconButtonClass } from "@/components/ui/styles";

type StatusFilter = "all" | "active" | "inactive";

const TYPE_LABEL: Record<string, string> = { default: "Padrão", custom: "Personalizada" };

export default function WorkoutSheetList() {
  const { sheets, loading, removeSheet, unLinkSheet } = useWorkoutSheets();
  const [selectedSheet, setSelectedSheet] = useState<WorkoutSheet | null>(null);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [unlinkingUserId, setUnlinkingUserId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [sheetToDelete, setSheetToDelete] = useState<WorkoutSheet | null>(null);
  const [userToUnlink, setUserToUnlink] = useState<{ userId: string; name: string } | null>(null);

  const handleDelete = async () => {
    if (!sheetToDelete) return;
    try {
      await removeSheet(sheetToDelete.id);
      toast.success("Ficha excluída com sucesso.");
    } catch (err) {
      console.error(err);
      toast.error("Erro ao excluir ficha.");
    } finally {
      setSheetToDelete(null);
    }
  };

  const handleViewUsers = (sheet: WorkoutSheet) => {
    setSelectedSheet(sheet);
    setIsUserModalOpen(true);
  };

  const handleUnlinkUser = async () => {
    if (!userToUnlink || !selectedSheet) return;
    const { userId } = userToUnlink;
    setUnlinkingUserId(userId);
    try {
      await unLinkSheet(userId, selectedSheet.id);
      setSelectedSheet((prev) =>
        prev
          ? {
              ...prev,
              WorkoutSheetUsers: prev.WorkoutSheetUsers.filter((wsu) => wsu.userId !== userId),
            }
          : prev
      );
    } catch {
      // toast já tratado no hook
    } finally {
      setUnlinkingUserId(null);
      setUserToUnlink(null);
    }
  };

  const filtered = useMemo(() => {
    let list = sheets;
    if (filter === "active") list = list.filter((s) => s.isActive);
    if (filter === "inactive") list = list.filter((s) => !s.isActive);
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (s) => s.name.toLowerCase().includes(q) || s.type.toLowerCase().includes(q)
      );
    }
    return list;
  }, [sheets, filter, query]);

  const newSheetLink = (
    <Link href="/workout-sheets/create" className={buttonClass("primary")}>
      <IconPlus width={18} height={18} />
      Nova ficha
    </Link>
  );

  return (
    <>
      <PageHeader title="Fichas de treino" description="Crie, edite e vincule fichas aos alunos." actions={newSheetLink} />

      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center">
        <SearchField
          label="Buscar fichas"
          placeholder="Buscar por nome ou tipo"
          value={query}
          onChange={setQuery}
          className="lg:max-w-sm lg:flex-1"
        />
        <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <SegmentedFilter
            label="Filtrar por situação"
            value={filter}
            onChange={setFilter}
            options={[
              { value: "all", label: "Todas", count: sheets.length },
              { value: "active", label: "Ativas", count: sheets.filter((s) => s.isActive).length },
              { value: "inactive", label: "Inativas", count: sheets.filter((s) => !s.isActive).length },
            ]}
          />
        </div>
      </div>

      {loading ? (
        <LoadingState rows={6} variant="grid" label="Carregando fichas…" />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<IconDumbbell width={26} height={26} />}
          title={sheets.length === 0 ? "Nenhuma ficha criada ainda" : "Nenhuma ficha encontrada"}
          text={sheets.length === 0 ? "Monte a primeira ficha com treinos e exercícios." : "Tente outro nome ou mude o filtro."}
          action={sheets.length === 0 ? newSheetLink : undefined}
        />
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((sheet) => (
            <li key={sheet.id}>
              <article
                className="flex h-full flex-col rounded-2xl border border-line bg-white p-5 transition-shadow hover:shadow-lg hover:shadow-black/[0.04]"
                aria-labelledby={`sheet-${sheet.id}`}
              >
                <div className="flex items-start gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand">
                    <IconDumbbell width={20} height={20} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 id={`sheet-${sheet.id}`} className="truncate font-semibold text-ink">
                      {sheet.name}
                    </h3>
                    <p className="mt-0.5 flex items-center gap-1.5 text-sm text-muted">
                      <span aria-hidden="true" className={`h-2 w-2 rounded-full ${sheet.isActive ? "bg-green-600" : "bg-gray-300"}`} />
                      {sheet.isActive ? "Ativa" : "Inativa"} · {TYPE_LABEL[sheet.type] ?? sheet.type}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex items-center gap-2 border-t border-line pt-4">
                  <Link
                    href={`/workout-sheets/${sheet.id}/edit`}
                    className={buttonClass("secondary", "sm", "flex-1")}
                    aria-label={`Editar ficha ${sheet.name}`}
                  >
                    <IconEdit width={16} height={16} />
                    Editar
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleViewUsers(sheet)}
                    className={buttonClass("secondary", "sm", "flex-1")}
                    aria-label={`Ver alunos da ficha ${sheet.name}`}
                  >
                    <IconUsers width={16} height={16} />
                    Alunos
                    <span className="tabular-nums text-muted">{sheet.WorkoutSheetUsers?.length ?? 0}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSheetToDelete(sheet)}
                    className={iconButtonClass("danger")}
                    aria-label={`Excluir ficha ${sheet.name}`}
                  >
                    <IconTrash width={18} height={18} />
                  </button>
                </div>
              </article>
            </li>
          ))}
        </ul>
      )}

      <Dialog
        open={isUserModalOpen && !!selectedSheet}
        onClose={() => setIsUserModalOpen(false)}
        title="Alunos vinculados"
        description={selectedSheet?.name}
        size="lg"
        footer={
          <button type="button" onClick={() => setIsUserModalOpen(false)} className={buttonClass("secondary")}>
            Fechar
          </button>
        }
      >
        {selectedSheet && selectedSheet.WorkoutSheetUsers.length > 0 ? (
          <ul className="divide-y divide-line pb-2">
            {selectedSheet.WorkoutSheetUsers.map((w) => (
              <li key={w.user.id} className="flex items-center gap-3 py-3">
                <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-soft text-sm font-bold text-brand-strong">
                  {w.user.name.charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-ink">{w.user.name}</p>
                  <p className="text-sm text-muted">
                    @{w.user.username} · vinculado em {new Date(w.createdAt).toLocaleDateString("pt-BR")}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setUserToUnlink({ userId: w.userId, name: w.user.name })}
                  disabled={unlinkingUserId === w.userId}
                  className={buttonClass("danger", "sm")}
                >
                  <IconUserMinus width={16} height={16} />
                  {unlinkingUserId === w.userId ? "Removendo…" : "Desvincular"}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="pb-4 text-sm text-muted">Nenhum aluno vinculado a esta ficha.</p>
        )}
      </Dialog>

      <ConfirmDialog
        isOpen={!!sheetToDelete}
        onClose={() => setSheetToDelete(null)}
        onConfirm={handleDelete}
        title="Excluir ficha"
        message={`Deseja excluir a ficha "${sheetToDelete?.name}"? Esta ação não pode ser desfeita.`}
        confirmLabel="Excluir ficha"
      />

      <ConfirmDialog
        isOpen={!!userToUnlink}
        onClose={() => setUserToUnlink(null)}
        onConfirm={handleUnlinkUser}
        title="Desvincular aluno"
        message={`${userToUnlink?.name} deixará de ver esta ficha. Deseja continuar?`}
        confirmLabel="Desvincular"
      />
    </>
  );
}
