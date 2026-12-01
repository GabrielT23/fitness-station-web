"use client";

import React from "react";
import { useForm, useFieldArray, Control, UseFormRegister, FieldErrors } from "react-hook-form";
import { useWorkoutSheets } from "@/hooks/useWorkoutSheets";
import { useAuth } from "@/hooks/useAuth";
import { CreateWorkoutSheetRequest } from "@/services/workoutSheetService";
import { Input } from "@/components/inputs/InputFormCreateWorkout";
import { Select } from "@/components/inputs/SelectFormCreateWorkout";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { IconPlus, IconTrash } from "@/components/landing/icons";
import { PageHeader } from "@/components/ui/PageHeader";
import { buttonClass, cardClass, iconButtonClass } from "@/components/ui/styles";

type FormValues = CreateWorkoutSheetRequest;

const muscleOptions = [
  { value: "CHEST", label: "Peito" },
  { value: "BACK", label: "Costas" },
  { value: "LEGS", label: "Pernas" },
  { value: "SHOULDERS", label: "Ombros" },
  { value: "ARMS", label: "Braços" },
  { value: "CORE", label: "Core" },
];

const NEW_EXERCISE = { name: "", reps: 1, sets: 1, muscleGroup: "CHEST", restPeriod: 30, videoLink: "" };

export default function CreateWorkoutSheetPageRHForm() {
  const { addSheet } = useWorkoutSheets();
  const { user } = useAuth();

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<FormValues>({
    defaultValues: {
      name: "",
      type: "default",
      isActive: true,
      companyId: user?.companyId || "",
      workouts: [],
    },
    mode: "onBlur",
  });

  const {
    fields: workouts,
    append: appendWorkout,
    remove: removeWorkout,
  } = useFieldArray({
    control,
    name: "workouts",
  });

  async function onSubmit(data: FormValues) {
    if (!data.companyId && user?.companyId) data.companyId = user.companyId;
    try {
      await addSheet(data);
      toast.success("Ficha criada com sucesso!");
      reset({
        name: "",
        type: "default",
        isActive: true,
        companyId: user?.companyId || "",
        workouts: [],
      });
    } catch (err) {
      console.error(err);
      toast.error("Erro ao salvar ficha.");
    }
  }

  return (
    <>
      <PageHeader backHref="/workout-sheets" title="Nova ficha de treino" description="Defina a ficha e monte os treinos com seus exercícios." />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 pb-24">
        <section aria-labelledby="dados-ficha" className={`${cardClass} p-5 sm:p-6`}>
          <h2 id="dados-ficha" className="mb-4 text-base font-bold text-ink">Dados da ficha</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Input
              label="Nome da ficha"
              placeholder="Ex.: Hipertrofia iniciante"
              {...register("name", { required: "Nome da ficha é obrigatório" })}
              aria-invalid={errors.name ? "true" : "false"}
              error={errors.name?.message}
            />
            <Select
              label="Tipo de treino"
              {...register("type", { required: "Tipo é obrigatório" })}
              options={[
                { value: "default", label: "Padrão" },
                { value: "custom", label: "Personalizada" },
              ]}
              aria-invalid={errors.type ? "true" : "false"}
              error={errors.type?.message}
            />
            <label htmlFor="isActive" className="flex cursor-pointer items-center gap-3 md:col-span-2">
              <input type="checkbox" {...register("isActive")} id="isActive" className="h-5 w-5 rounded accent-[var(--color-brand)]" />
              <span>
                <span className="block text-sm font-medium text-ink">Ficha ativa</span>
                <span className="block text-sm text-muted">Fichas inativas ficam ocultas para os alunos.</span>
              </span>
            </label>
          </div>
        </section>

        <section aria-labelledby="treinos" className="space-y-4">
          <div className="flex items-baseline justify-between">
            <h2 id="treinos" className="text-base font-bold text-ink">Treinos</h2>
            <span className="text-sm text-muted tabular-nums">{workouts.length} {workouts.length === 1 ? "treino" : "treinos"}</span>
          </div>

          {workouts.map((w, index) => (
            <WorkoutItem
              key={w.id}
              index={index}
              control={control}
              register={register}
              errors={errors}
              removeWorkout={() => removeWorkout(index)}
            />
          ))}

          <button
            type="button"
            onClick={() => appendWorkout({ name: "", exercises: [NEW_EXERCISE] })}
            className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-brand-line text-sm font-semibold text-brand-strong transition-colors hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            <IconPlus width={18} height={18} />
            Adicionar treino
          </button>
        </section>

        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-white/90 px-4 py-3 backdrop-blur-md md:left-64">
          <div className="mx-auto flex max-w-6xl justify-end">
            <button type="submit" disabled={isSubmitting} className={buttonClass("primary", "lg", "w-full sm:w-auto")}>
              {isSubmitting ? "Salvando…" : "Salvar ficha de treino"}
            </button>
          </div>
        </div>
      </form>
    </>
  );
}

function WorkoutItem({
  index,
  control,
  register,
  errors,
  removeWorkout,
}: {
  index: number;
  control: Control<FormValues>;
  register: UseFormRegister<FormValues>;
  errors: FieldErrors<FormValues>;
  removeWorkout: () => void;
}) {
  const { fields: exercises, append: appendExercise, remove: removeExercise } = useFieldArray({
    control,
    name: `workouts.${index}.exercises` as const,
  });

  const workoutErrors = errors.workouts?.[index];

  return (
    <div className={`${cardClass} overflow-hidden`}>
      <div className="flex items-center gap-3 border-b border-line bg-canvas/60 px-5 py-3">
        <span className="grid h-8 w-8 place-items-center rounded-full bg-ink text-sm font-bold text-white tabular-nums">{index + 1}</span>
        <h3 className="flex-1 font-semibold text-ink">Treino {index + 1}</h3>
        <button type="button" onClick={removeWorkout} className={iconButtonClass("danger")} aria-label={`Remover treino ${index + 1}`}>
          <IconTrash width={18} height={18} />
        </button>
      </div>

      <div className="space-y-5 p-5">
        <div className="md:max-w-md">
          <Input
            label="Nome do treino"
            placeholder="Ex.: Treino A — Peito e tríceps"
            {...register(`workouts.${index}.name` as const, { required: "Nome do treino é obrigatório" })}
            aria-invalid={workoutErrors?.name ? "true" : "false"}
            error={workoutErrors?.name?.message}
          />
        </div>

        <ol className="space-y-4">
          {exercises.map((ex, ei) => {
            const exErrors = workoutErrors?.exercises?.[ei];
            return (
              <li key={ex.id} className="rounded-xl border border-line p-4">
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-sm font-semibold text-ink">Exercício {ei + 1}</p>
                  <button
                    type="button"
                    onClick={() => removeExercise(ei)}
                    className={buttonClass("ghost", "sm", "text-red-700 hover:bg-red-50 hover:text-red-700")}
                  >
                    Remover
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6">
                  <div className="sm:col-span-2 lg:col-span-3">
                    <Input
                      label="Nome do exercício"
                      placeholder="Ex.: Supino reto"
                      {...register(`workouts.${index}.exercises.${ei}.name` as const, { required: "Nome do exercício é obrigatório" })}
                      error={exErrors?.name?.message}
                    />
                  </div>
                  <div className="sm:col-span-2 lg:col-span-3">
                    <Select
                      label="Grupo muscular"
                      {...register(`workouts.${index}.exercises.${ei}.muscleGroup` as const, { required: "Grupo muscular obrigatório" })}
                      options={muscleOptions}
                      error={exErrors?.muscleGroup?.message}
                    />
                  </div>
                  <div className="lg:col-span-2">
                    <Input
                      label="Séries"
                      type="number"
                      inputMode="numeric"
                      {...register(`workouts.${index}.exercises.${ei}.sets` as const, {
                        required: "Séries obrigatórias",
                        valueAsNumber: true,
                        min: { value: 1, message: "Mínimo de 1 série" },
                      })}
                      error={exErrors?.sets?.message}
                    />
                  </div>
                  <div className="lg:col-span-2">
                    <Input
                      label="Repetições"
                      type="number"
                      inputMode="numeric"
                      {...register(`workouts.${index}.exercises.${ei}.reps` as const, {
                        required: "Repetições obrigatórias",
                        valueAsNumber: true,
                        min: { value: 1, message: "Mínimo de 1 repetição" },
                      })}
                      error={exErrors?.reps?.message}
                    />
                  </div>
                  <div className="sm:col-span-2 lg:col-span-2">
                    <Input
                      label="Descanso (segundos)"
                      type="number"
                      inputMode="numeric"
                      {...register(`workouts.${index}.exercises.${ei}.restPeriod` as const, {
                        required: "Tempo de descanso obrigatório",
                        valueAsNumber: true,
                        min: { value: 0, message: "Descanso inválido" },
                      })}
                      error={exErrors?.restPeriod?.message}
                    />
                  </div>
                  <div className="sm:col-span-2 lg:col-span-6">
                    <Input
                      label="Link do vídeo (opcional)"
                      placeholder="https://youtube.com/…"
                      {...register(`workouts.${index}.exercises.${ei}.videoLink` as const)}
                    />
                  </div>
                </div>
              </li>
            );
          })}
        </ol>

        <button type="button" onClick={() => appendExercise(NEW_EXERCISE)} className={buttonClass("secondary", "sm")}>
          <IconPlus width={16} height={16} />
          Adicionar exercício
        </button>
      </div>
    </div>
  );
}
