"use client";

import React, { useCallback, useEffect, useId, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "react-toastify";
import {
  getWorkoutSheetById,
  updateWorkoutSheet,
  linkSheetToUser,
  unLinkSheetToUser,
  WorkoutSheet,
  WorkoutSheetUser,
} from "@/services/workoutSheetService";
import {
  createWorkout as apiCreateWorkout,
  updateWorkout as apiUpdateWorkout,
  deleteWorkout as apiDeleteWorkout,
} from "@/services/workoutService";
import {
  createExercise as apiCreateExercise,
  updateExercise as apiUpdateExercise,
  deleteExercise as apiDeleteExercise,
} from "@/services/exerciseService";
import { listUsers, User } from "@/services/usersServices";
import { useWorkoutSheets } from "@/hooks/useWorkoutSheets";
import { ConfirmDialog } from "@/components/modals/ConfirmDialog";
import {
  IconCheck,
  IconChevronDown,
  IconClose,
  IconEdit,
  IconPlus,
  IconTrash,
  IconUserMinus,
  IconUsers,
  IconVideo,
} from "@/components/landing/icons";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState, LoadingState } from "@/components/ui/States";
import { buttonClass, cardClass, focusRingClass, iconButtonClass, inputClass, labelClass } from "@/components/ui/styles";

// ─── Constants ────────────────────────────────────────────────────────────────

const MUSCLE_OPTIONS = [
  { value: "CHEST", label: "Peito" },
  { value: "BACK", label: "Costas" },
  { value: "LEGS", label: "Pernas" },
  { value: "SHOULDERS", label: "Ombros" },
  { value: "ARMS", label: "Braços" },
  { value: "CORE", label: "Core" },
];

const muscleLabel = (v: string) =>
  MUSCLE_OPTIONS.find((m) => m.value === v)?.label ?? v;

interface ExerciseForm {
  name: string;
  reps: number;
  sets: number;
  muscleGroup: string;
  restPeriod: number;
  videoLink: string;
}

const EMPTY_EXERCISE: ExerciseForm = {
  name: "",
  reps: 1,
  sets: 1,
  muscleGroup: "CHEST",
  restPeriod: 30,
  videoLink: "",
};

type Tab = "info" | "workouts" | "users";

const dashedAddClass = `flex h-12 w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-brand-line text-sm font-semibold text-brand-strong transition-colors hover:bg-brand-soft ${focusRingClass}`;

// ─── Exercise Inline Form ─────────────────────────────────────────────────────

function ExerciseFormInline({
  form,
  onChange,
  onSave,
  onCancel,
  saving,
  title,
}: {
  form: ExerciseForm;
  onChange: (f: ExerciseForm) => void;
  onSave: () => void;
  onCancel: () => void;
  saving: boolean;
  title: string;
}) {
  const uid = useId();
  const field = (key: keyof ExerciseForm, value: string | number) =>
    onChange({ ...form, [key]: value });

  return (
    <div className="space-y-4 rounded-2xl border border-brand-line bg-brand-soft/50 p-4">
      <p className="text-sm font-bold text-ink">{title}</p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor={`${uid}-name`} className={labelClass}>Nome do exercício</label>
          <input
            id={`${uid}-name`}
            autoFocus
            type="text"
            value={form.name}
            onChange={(e) => field("name", e.target.value)}
            placeholder="Ex.: Supino reto"
            className={inputClass()}
          />
        </div>
        <div>
          <label htmlFor={`${uid}-muscle`} className={labelClass}>Grupo muscular</label>
          <select
            id={`${uid}-muscle`}
            value={form.muscleGroup}
            onChange={(e) => field("muscleGroup", e.target.value)}
            className={inputClass(false, "appearance-auto")}
          >
            {MUSCLE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={`${uid}-sets`} className={labelClass}>Séries</label>
          <input
            id={`${uid}-sets`}
            type="number"
            inputMode="numeric"
            min={1}
            value={form.sets}
            onChange={(e) => field("sets", Number(e.target.value))}
            className={inputClass()}
          />
        </div>
        <div>
          <label htmlFor={`${uid}-reps`} className={labelClass}>Repetições</label>
          <input
            id={`${uid}-reps`}
            type="number"
            inputMode="numeric"
            min={1}
            value={form.reps}
            onChange={(e) => field("reps", Number(e.target.value))}
            className={inputClass()}
          />
        </div>
        <div>
          <label htmlFor={`${uid}-rest`} className={labelClass}>Descanso (segundos)</label>
          <input
            id={`${uid}-rest`}
            type="number"
            inputMode="numeric"
            min={0}
            value={form.restPeriod}
            onChange={(e) => field("restPeriod", Number(e.target.value))}
            className={inputClass()}
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor={`${uid}-video`} className={labelClass}>Link do vídeo (opcional)</label>
          <input
            id={`${uid}-video`}
            type="url"
            value={form.videoLink}
            onChange={(e) => field("videoLink", e.target.value)}
            placeholder="https://…"
            className={inputClass()}
          />
        </div>
      </div>
      <div className="flex justify-end gap-2">
        <button type="button" onClick={onCancel} className={buttonClass("secondary", "sm")}>
          Cancelar
        </button>
        <button type="button" onClick={onSave} disabled={saving || !form.name.trim()} className={buttonClass("primary", "sm")}>
          {saving ? "Salvando…" : "Salvar exercício"}
        </button>
      </div>
    </div>
  );
}

// ─── Exercise Row ─────────────────────────────────────────────────────────────

function ExerciseRow({
  exercise,
  onUpdate,
  onDelete,
}: {
  exercise: WorkoutSheet["workouts"][number]["exercises"][number];
  onUpdate: (updated: typeof exercise) => void;
  onDelete: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<ExerciseForm>({
    name: exercise.name,
    reps: exercise.reps,
    sets: exercise.sets,
    muscleGroup: exercise.muscleGroup,
    restPeriod: exercise.restPeriod,
    videoLink: exercise.videoLink ?? "",
  });
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleSave = async () => {
    if (!form.name.trim()) return;
    setSaving(true);
    try {
      const updated = await apiUpdateExercise(exercise.id, form);
      onUpdate({ ...exercise, ...updated });
      setEditing(false);
      toast.success("Exercício atualizado!");
    } catch {
      toast.error("Erro ao atualizar exercício.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await apiDeleteExercise(exercise.id);
      onDelete();
      toast.success("Exercício excluído.");
    } catch {
      toast.error("Erro ao excluir exercício.");
      setDeleting(false);
    }
  };

  if (editing) {
    return (
      <li className="p-3">
        <ExerciseFormInline
          form={form}
          onChange={setForm}
          onSave={handleSave}
          onCancel={() => { setEditing(false); setForm({ name: exercise.name, reps: exercise.reps, sets: exercise.sets, muscleGroup: exercise.muscleGroup, restPeriod: exercise.restPeriod, videoLink: exercise.videoLink ?? "" }); }}
          saving={saving}
          title="Editar exercício"
        />
      </li>
    );
  }

  return (
    <li className="flex items-center gap-3 px-5 py-3">
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-ink">{exercise.name}</p>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-sm text-muted tabular-nums">
          <span>{muscleLabel(exercise.muscleGroup)}</span>
          <span aria-hidden="true">·</span>
          <span>{exercise.sets} × {exercise.reps}</span>
          <span aria-hidden="true">·</span>
          <span>{exercise.restPeriod}s de descanso</span>
          {exercise.videoLink && (
            <a
              href={exercise.videoLink}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-1 inline-flex items-center gap-1 font-medium text-brand-strong hover:underline"
            >
              <IconVideo width={15} height={15} />
              Vídeo
            </a>
          )}
        </p>
      </div>
      <button type="button" onClick={() => setEditing(true)} className={iconButtonClass()} aria-label={`Editar exercício ${exercise.name}`}>
        <IconEdit width={18} height={18} />
      </button>
      <button
        type="button"
        onClick={() => setConfirmDelete(true)}
        disabled={deleting}
        className={iconButtonClass("danger")}
        aria-label={`Excluir exercício ${exercise.name}`}
      >
        <IconTrash width={18} height={18} />
      </button>

      <ConfirmDialog
        isOpen={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={handleDelete}
        title="Excluir exercício"
        message={`Deseja excluir o exercício "${exercise.name}"? Esta ação não pode ser desfeita.`}
        confirmLabel="Excluir exercício"
      />
    </li>
  );
}

// ─── Workout Card ─────────────────────────────────────────────────────────────

function WorkoutCard({
  workout,
  sheet,
  onUpdate,
}: {
  workout: WorkoutSheet["workouts"][number];
  sheet: WorkoutSheet;
  onUpdate: (s: WorkoutSheet) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [nameValue, setNameValue] = useState(workout.name);
  const [savingName, setSavingName] = useState(false);
  const [deletingWorkout, setDeletingWorkout] = useState(false);
  const [confirmDeleteWorkout, setConfirmDeleteWorkout] = useState(false);
  const [addingExercise, setAddingExercise] = useState(false);
  const [exerciseForm, setExerciseForm] = useState<ExerciseForm>(EMPTY_EXERCISE);
  const [savingExercise, setSavingExercise] = useState(false);
  const contentId = useId();

  const handleSaveName = async () => {
    if (!nameValue.trim()) return;
    setSavingName(true);
    try {
      await apiUpdateWorkout(workout.id, { name: nameValue.trim() });
      onUpdate({
        ...sheet,
        workouts: sheet.workouts.map((w) =>
          w.id === workout.id ? { ...w, name: nameValue.trim() } : w
        ),
      });
      setEditingName(false);
      toast.success("Treino atualizado!");
    } catch {
      toast.error("Erro ao atualizar treino.");
    } finally {
      setSavingName(false);
    }
  };

  const handleDeleteWorkout = async () => {
    setDeletingWorkout(true);
    try {
      await apiDeleteWorkout(workout.id);
      onUpdate({ ...sheet, workouts: sheet.workouts.filter((w) => w.id !== workout.id) });
      toast.success("Treino excluído.");
    } catch {
      toast.error("Erro ao excluir treino.");
      setDeletingWorkout(false);
    }
  };

  const handleAddExercise = async () => {
    if (!exerciseForm.name.trim()) return;
    setSavingExercise(true);
    try {
      const created = await apiCreateExercise({ ...exerciseForm, workoutId: workout.id });
      onUpdate({
        ...sheet,
        workouts: sheet.workouts.map((w) =>
          w.id === workout.id ? { ...w, exercises: [...w.exercises, created] } : w
        ),
      });
      setExerciseForm(EMPTY_EXERCISE);
      setAddingExercise(false);
      toast.success("Exercício adicionado!");
    } catch {
      toast.error("Erro ao criar exercício.");
    } finally {
      setSavingExercise(false);
    }
  };

  const handleExerciseUpdated = (
    exerciseId: string,
    updated: WorkoutSheet["workouts"][number]["exercises"][number]
  ) => {
    onUpdate({
      ...sheet,
      workouts: sheet.workouts.map((w) =>
        w.id === workout.id
          ? { ...w, exercises: w.exercises.map((e) => (e.id === exerciseId ? updated : e)) }
          : w
      ),
    });
  };

  const handleExerciseDeleted = (exerciseId: string) => {
    onUpdate({
      ...sheet,
      workouts: sheet.workouts.map((w) =>
        w.id === workout.id
          ? { ...w, exercises: w.exercises.filter((e) => e.id !== exerciseId) }
          : w
      ),
    });
  };

  const cancelRename = () => { setEditingName(false); setNameValue(workout.name); };
  const count = workout.exercises.length;

  return (
    <div className={`${cardClass} overflow-hidden`}>
      <div className="flex items-center gap-2 px-3 py-2 sm:px-4">
        {editingName ? (
          <input
            autoFocus
            type="text"
            aria-label="Nome do treino"
            value={nameValue}
            onChange={(e) => setNameValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSaveName();
              if (e.key === "Escape") cancelRename();
            }}
            className={inputClass(false, "h-10 flex-1 font-semibold")}
          />
        ) : (
          <button
            type="button"
            onClick={() => setExpanded((s) => !s)}
            aria-expanded={expanded}
            aria-controls={contentId}
            className={`flex min-w-0 flex-1 items-center gap-3 rounded-xl px-2 py-2 text-left hover:bg-canvas/60 ${focusRingClass}`}
          >
            <IconChevronDown
              width={18}
              height={18}
              className={`shrink-0 text-muted transition-transform duration-200 motion-reduce:transition-none ${expanded ? "" : "-rotate-90"}`}
            />
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold text-ink">{workout.name}</span>
              <span className="block text-sm text-muted tabular-nums">
                {count} {count === 1 ? "exercício" : "exercícios"}
              </span>
            </span>
          </button>
        )}

        {editingName ? (
          <>
            <button
              type="button"
              onClick={handleSaveName}
              disabled={savingName}
              className={buttonClass("primary", "sm")}
            >
              <IconCheck width={16} height={16} />
              {savingName ? "Salvando…" : "Salvar"}
            </button>
            <button type="button" onClick={cancelRename} className={iconButtonClass()} aria-label="Cancelar edição do nome">
              <IconClose width={18} height={18} />
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => { setEditingName(true); setExpanded(true); }}
            className={iconButtonClass()}
            aria-label={`Renomear treino ${workout.name}`}
          >
            <IconEdit width={18} height={18} />
          </button>
        )}
        <button
          type="button"
          onClick={() => setConfirmDeleteWorkout(true)}
          disabled={deletingWorkout}
          className={iconButtonClass("danger")}
          aria-label={`Excluir treino ${workout.name}`}
        >
          <IconTrash width={18} height={18} />
        </button>
      </div>

      <ConfirmDialog
        isOpen={confirmDeleteWorkout}
        onClose={() => setConfirmDeleteWorkout(false)}
        onConfirm={handleDeleteWorkout}
        title="Excluir treino"
        message={`Deseja excluir o treino "${workout.name}" e todos os seus exercícios? Esta ação não pode ser desfeita.`}
        confirmLabel="Excluir treino"
      />

      <div id={contentId} hidden={!expanded} className="border-t border-line">
        {workout.exercises.length === 0 && !addingExercise && (
          <p className="px-5 py-5 text-center text-sm text-muted">Nenhum exercício ainda. Adicione o primeiro.</p>
        )}

        <ul className="divide-y divide-line">
          {workout.exercises.map((ex) => (
            <ExerciseRow
              key={ex.id}
              exercise={ex}
              onUpdate={(updated) => handleExerciseUpdated(ex.id, updated)}
              onDelete={() => handleExerciseDeleted(ex.id)}
            />
          ))}
        </ul>

        <div className="p-3">
          {addingExercise ? (
            <ExerciseFormInline
              form={exerciseForm}
              onChange={setExerciseForm}
              onSave={handleAddExercise}
              onCancel={() => { setAddingExercise(false); setExerciseForm(EMPTY_EXERCISE); }}
              saving={savingExercise}
              title="Novo exercício"
            />
          ) : (
            <button type="button" onClick={() => setAddingExercise(true)} className={dashedAddClass}>
              <IconPlus width={18} height={18} />
              Adicionar exercício
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Info Tab ─────────────────────────────────────────────────────────────────

function InfoTab({
  sheet,
  onUpdate,
}: {
  sheet: WorkoutSheet;
  onUpdate: (s: WorkoutSheet) => void;
}) {
  const [form, setForm] = useState({
    name: sheet.name,
    type: sheet.type,
    isActive: sheet.isActive,
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!form.name.trim()) { toast.error("Nome é obrigatório."); return; }
    setSaving(true);
    try {
      const updated = await updateWorkoutSheet(sheet.id, form);
      onUpdate({ ...sheet, ...updated });
      toast.success("Ficha atualizada!");
    } catch {
      toast.error("Erro ao atualizar ficha.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={`${cardClass} space-y-5 p-5 sm:p-6`}>
      <div>
        <label htmlFor="sheet-name" className={labelClass}>Nome da ficha</label>
        <input
          id="sheet-name"
          type="text"
          value={form.name}
          onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
          className={inputClass()}
        />
      </div>

      <div>
        <label htmlFor="sheet-type" className={labelClass}>Tipo</label>
        <select
          id="sheet-type"
          value={form.type}
          onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))}
          className={inputClass(false, "appearance-auto")}
        >
          <option value="default">Padrão</option>
          <option value="custom">Personalizada</option>
        </select>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          role="switch"
          aria-checked={form.isActive}
          aria-labelledby="sheet-active-label"
          onClick={() => setForm((p) => ({ ...p, isActive: !p.isActive }))}
          className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${focusRingClass} ${
            form.isActive ? "bg-brand" : "bg-gray-300"
          }`}
        >
          <span
            className={`absolute left-1 top-1 h-5 w-5 rounded-full bg-white shadow transition-transform motion-reduce:transition-none ${
              form.isActive ? "translate-x-5" : "translate-x-0"
            }`}
          />
        </button>
        <span id="sheet-active-label">
          <span className="block text-sm font-medium text-ink">{form.isActive ? "Ficha ativa" : "Ficha inativa"}</span>
          <span className="block text-sm text-muted">Fichas inativas ficam ocultas para os alunos.</span>
        </span>
      </div>

      <div className="flex flex-col gap-4 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted">
          Criada em {new Date(sheet.createdAt).toLocaleDateString("pt-BR")} · atualizada em{" "}
          {new Date(sheet.updatedAt).toLocaleDateString("pt-BR")}
        </p>
        <button type="button" onClick={handleSave} disabled={saving} className={buttonClass("primary")}>
          {saving ? "Salvando…" : "Salvar alterações"}
        </button>
      </div>
    </div>
  );
}

// ─── Workouts Tab ─────────────────────────────────────────────────────────────

function WorkoutsTab({
  sheet,
  onUpdate,
}: {
  sheet: WorkoutSheet;
  onUpdate: (s: WorkoutSheet) => void;
}) {
  const [addingWorkout, setAddingWorkout] = useState(false);
  const [newWorkoutName, setNewWorkoutName] = useState("");
  const [savingNewWorkout, setSavingNewWorkout] = useState(false);

  const handleAddWorkout = async () => {
    if (!newWorkoutName.trim()) return;
    setSavingNewWorkout(true);
    try {
      const created = await apiCreateWorkout({ name: newWorkoutName.trim(), workoutSheetId: sheet.id });
      onUpdate({ ...sheet, workouts: [...sheet.workouts, { ...created, exercises: [] }] });
      setNewWorkoutName("");
      setAddingWorkout(false);
      toast.success("Treino adicionado!");
    } catch {
      toast.error("Erro ao criar treino.");
    } finally {
      setSavingNewWorkout(false);
    }
  };

  const cancelAdd = () => { setAddingWorkout(false); setNewWorkoutName(""); };

  return (
    <div className="space-y-3">
      {sheet.workouts.length === 0 && !addingWorkout && (
        <EmptyState title="Nenhum treino cadastrado" text="Adicione o primeiro treino desta ficha." />
      )}

      {sheet.workouts.map((workout) => (
        <WorkoutCard
          key={workout.id}
          workout={workout}
          sheet={sheet}
          onUpdate={onUpdate}
        />
      ))}

      {addingWorkout ? (
        <div className={`${cardClass} flex flex-col gap-2 p-4 sm:flex-row`}>
          <input
            autoFocus
            type="text"
            aria-label="Nome do novo treino"
            value={newWorkoutName}
            onChange={(e) => setNewWorkoutName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleAddWorkout();
              if (e.key === "Escape") cancelAdd();
            }}
            placeholder="Nome do novo treino (ex.: Treino A)"
            className={inputClass(false, "flex-1")}
          />
          <div className="flex gap-2">
            <button type="button" onClick={cancelAdd} className={buttonClass("secondary", "md", "flex-1 sm:flex-none")}>
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleAddWorkout}
              disabled={savingNewWorkout || !newWorkoutName.trim()}
              className={buttonClass("primary", "md", "flex-1 sm:flex-none")}
            >
              {savingNewWorkout ? "Adicionando…" : "Adicionar"}
            </button>
          </div>
        </div>
      ) : (
        <button type="button" onClick={() => setAddingWorkout(true)} className={dashedAddClass}>
          <IconPlus width={18} height={18} />
          Adicionar treino
        </button>
      )}
    </div>
  );
}

// ─── Users Tab ────────────────────────────────────────────────────────────────

function UsersTab({
  sheet,
  onUpdate,
  allUsers,
}: {
  sheet: WorkoutSheet;
  onUpdate: (s: WorkoutSheet) => void;
  allUsers: User[];
}) {
  const [selectedUserId, setSelectedUserId] = useState("");
  const [linking, setLinking] = useState(false);
  const [unlinkingId, setUnlinkingId] = useState<string | null>(null);
  const [userToUnlink, setUserToUnlink] = useState<WorkoutSheetUser | null>(null);

  const linkedUserIds = new Set(sheet.WorkoutSheetUsers.map((wsu) => wsu.userId));
  const availableUsers = allUsers.filter(
    (u) => !linkedUserIds.has(u.id) && u.role !== "admin"
  );

  const handleLink = async () => {
    if (!selectedUserId) return;
    setLinking(true);
    try {
      await linkSheetToUser({ userId: selectedUserId, workoutSheetId: sheet.id });
      const user = allUsers.find((u) => u.id === selectedUserId)!;
      const newWsu: WorkoutSheetUser = {
        userId: user.id,
        workoutSheetId: sheet.id,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        user: {
          id: user.id,
          name: user.name,
          username: user.username,
          role: user.role,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
          companyId: user.companyId,
        },
      };
      onUpdate({ ...sheet, WorkoutSheetUsers: [...sheet.WorkoutSheetUsers, newWsu] });
      setSelectedUserId("");
      toast.success("Usuário vinculado à ficha!");
    } catch (err) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      toast.error(axiosErr.response?.data?.message ?? "Erro ao vincular usuário.");
    } finally {
      setLinking(false);
    }
  };

  const handleUnlink = async () => {
    if (!userToUnlink) return;
    const { userId } = userToUnlink;
    setUnlinkingId(userId);
    try {
      await unLinkSheetToUser({ userId, workoutSheetId: sheet.id });
      onUpdate({
        ...sheet,
        WorkoutSheetUsers: sheet.WorkoutSheetUsers.filter((wsu) => wsu.userId !== userId),
      });
      toast.success("Usuário desvinculado.");
    } catch {
      toast.error("Erro ao desvincular usuário.");
    } finally {
      setUnlinkingId(null);
      setUserToUnlink(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className={`${cardClass} p-5`}>
        <label htmlFor="link-user" className="mb-3 block text-sm font-bold text-ink">Vincular aluno</label>
        {availableUsers.length === 0 ? (
          <p className="text-sm text-muted">Todos os alunos já estão vinculados a esta ficha.</p>
        ) : (
          <div className="flex flex-col gap-2 sm:flex-row">
            <select
              id="link-user"
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
              className={inputClass(false, "appearance-auto flex-1")}
            >
              <option value="">Selecione um aluno…</option>
              {availableUsers.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.username})
                </option>
              ))}
            </select>
            <button type="button" onClick={handleLink} disabled={linking || !selectedUserId} className={buttonClass("primary")}>
              {linking ? "Vinculando…" : "Vincular"}
            </button>
          </div>
        )}
      </div>

      <div className={`${cardClass} overflow-hidden`}>
        <div className="flex items-baseline justify-between border-b border-line px-5 py-3">
          <h3 className="text-sm font-bold text-ink">Alunos vinculados</h3>
          <span className="text-sm text-muted tabular-nums">{sheet.WorkoutSheetUsers.length}</span>
        </div>

        {sheet.WorkoutSheetUsers.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted">Nenhum aluno vinculado a esta ficha.</p>
        ) : (
          <ul className="divide-y divide-line">
            {sheet.WorkoutSheetUsers.map((wsu) => (
              <li key={wsu.userId} className="flex items-center gap-3 px-5 py-3">
                <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-soft text-sm font-bold text-brand-strong">
                  {wsu.user.name.charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-ink">{wsu.user.name}</p>
                  <p className="text-sm text-muted">
                    @{wsu.user.username} · vinculado em {new Date(wsu.createdAt).toLocaleDateString("pt-BR")}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setUserToUnlink(wsu)}
                  disabled={unlinkingId === wsu.userId}
                  className={buttonClass("danger", "sm")}
                >
                  <IconUserMinus width={16} height={16} />
                  <span className="hidden sm:inline">{unlinkingId === wsu.userId ? "Removendo…" : "Desvincular"}</span>
                  <span className="sr-only sm:hidden">Desvincular {wsu.user.name}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <ConfirmDialog
        isOpen={!!userToUnlink}
        onClose={() => setUserToUnlink(null)}
        onConfirm={handleUnlink}
        title="Desvincular aluno"
        message={`${userToUnlink?.user.name} deixará de ver esta ficha. Deseja continuar?`}
        confirmLabel="Desvincular"
      />
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function EditWorkoutSheetPage() {
  const params = useParams();
  const id = params?.id as string;
  const router = useRouter();
  const { refreshSheets } = useWorkoutSheets();

  const [sheet, setSheet] = useState<WorkoutSheet | null>(null);
  const [loading, setLoading] = useState(true);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [activeTab, setActiveTab] = useState<Tab>("info");
  const panelId = useId();

  const load = useCallback(async () => {
    try {
      const [sheetData, usersData] = await Promise.all([
        getWorkoutSheetById(id),
        listUsers(),
      ]);
      setSheet(sheetData);
      setAllUsers(usersData);
    } catch {
      toast.error("Erro ao carregar ficha de treino.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const handleBack = () => {
    refreshSheets();
    router.push("/workout-sheets");
  };

  if (loading) {
    return (
      <>
        <PageHeader onBack={handleBack} title="Editar ficha" />
        <LoadingState rows={4} label="Carregando ficha…" />
      </>
    );
  }

  if (!sheet) {
    return (
      <>
        <PageHeader onBack={handleBack} title="Editar ficha" />
        <EmptyState
          title="Ficha não encontrada"
          action={<button type="button" onClick={handleBack} className={buttonClass("secondary")}>Voltar para as fichas</button>}
        />
      </>
    );
  }

  const TABS: { key: Tab; label: string; count?: number }[] = [
    { key: "info", label: "Informações" },
    { key: "workouts", label: "Treinos", count: sheet.workouts.length },
    { key: "users", label: "Alunos", count: sheet.WorkoutSheetUsers.length },
  ];

  const onTabKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = (index + (e.key === "ArrowRight" ? 1 : -1) + TABS.length) % TABS.length;
    setActiveTab(TABS[next].key);
    document.getElementById(`tab-${TABS[next].key}`)?.focus();
  };

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        onBack={handleBack}
        eyebrow="Editar ficha"
        title={sheet.name}
        description={
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className={`h-2 w-2 rounded-full ${sheet.isActive ? "bg-green-600" : "bg-gray-300"}`} />
            {sheet.isActive ? "Ativa" : "Inativa"} · {sheet.type === "default" ? "Padrão" : "Personalizada"}
          </span>
        }
      />

      <div role="tablist" aria-label="Seções da ficha" className="mb-6 grid grid-cols-3 gap-1 rounded-full border border-line bg-white p-1">
        {TABS.map((tab, i) => {
          const selected = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              id={`tab-${tab.key}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={panelId}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActiveTab(tab.key)}
              onKeyDown={(e) => onTabKeyDown(e, i)}
              className={`flex h-10 items-center justify-center gap-1.5 rounded-full px-2 text-sm font-semibold transition-colors ${focusRingClass} ${
                selected ? "bg-ink text-white" : "text-muted hover:text-ink"
              }`}
            >
              {tab.key === "users" && <IconUsers width={16} height={16} className="hidden sm:block" />}
              {tab.label}
              {tab.count !== undefined && (
                <span className={`text-xs tabular-nums ${selected ? "text-white/70" : "text-muted/80"}`}>{tab.count}</span>
              )}
            </button>
          );
        })}
      </div>

      <div id={panelId} role="tabpanel" aria-labelledby={`tab-${activeTab}`}>
        {activeTab === "info" && (
          <InfoTab sheet={sheet} onUpdate={setSheet} />
        )}
        {activeTab === "workouts" && (
          <WorkoutsTab sheet={sheet} onUpdate={setSheet} />
        )}
        {activeTab === "users" && (
          <UsersTab sheet={sheet} onUpdate={setSheet} allUsers={allUsers} />
        )}
      </div>
    </div>
  );
}
