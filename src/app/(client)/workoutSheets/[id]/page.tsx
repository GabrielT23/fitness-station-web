"use client";
import { useEffect, useId, useRef, useState } from "react";
import { useParams } from "next/navigation";
import _ReactPlayer, { ReactPlayerProps } from 'react-player';
import { getWorkoutSheetById } from "@/services/workoutSheetService";
import { listWorkouts } from "@/services/workoutService";
import { listExercises } from "@/services/exerciseService";
import { IconChevronDown, IconDumbbell, IconVideo } from "@/components/landing/icons";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState, LoadingState } from "@/components/ui/States";
import { focusRingClass } from "@/components/ui/styles";

interface WorkoutSheet {
  id: string;
  name: string;
  type: string;
  isActive: boolean;
  companyId: string;
  createdAt: string;
  updatedAt: string;
}

interface Workout {
  id: string;
  name: string;
  workoutSheetId: string;
  createdAt: string;
  updatedAt: string;
}

interface Exercise {
  id: string;
  name: string;
  reps: number;
  sets: number;
  muscleGroup: string;
  restPeriod: number;
  videoLink: string;
  workoutId: string;
  createdAt: string;
  updatedAt: string;
}

const ReactPlayer = _ReactPlayer as unknown as React.FC<ReactPlayerProps>;

const TYPE_LABEL: Record<string, string> = { default: "Padrão", custom: "Personalizada" };

export default function WorkoutSheetDetailsPage() {
  const { id } = useParams();
  const [sheet, setSheet] = useState<WorkoutSheet | null>(null);
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [activeWorkoutId, setActiveWorkoutId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const tabsRef = useRef<HTMLDivElement>(null);
  const panelId = useId();

  useEffect(() => {
    async function fetchData() {
      try {
        const sheetData = await getWorkoutSheetById(id! as string);
        setSheet(sheetData);

        const workoutsData = await listWorkouts();
        const filtered = workoutsData.filter(w => w.workoutSheetId === id);
        setWorkouts(filtered);
        if (filtered.length) setActiveWorkoutId(filtered[0].id);

        const exercisesData = await listExercises();
        setExercises(exercisesData);
      } catch (error) {
        console.error("Erro ao buscar dados:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [id]);

  const activeExercises = exercises.filter(ex => ex.workoutId === activeWorkoutId);

  const onTabKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = (index + (e.key === "ArrowRight" ? 1 : -1) + workouts.length) % workouts.length;
    setActiveWorkoutId(workouts[next].id);
    tabsRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();
  };

  if (loading) {
    return (
      <>
        <PageHeader backHref="/workoutSheets" title="Ficha de treino" />
        <LoadingState rows={4} label="Carregando ficha de treino…" />
      </>
    );
  }

  if (!sheet) {
    return (
      <>
        <PageHeader backHref="/workoutSheets" title="Ficha de treino" />
        <EmptyState title="Ficha não encontrada" text="Ela pode ter sido removida. Volte e escolha outra ficha." />
      </>
    );
  }

  return (
    <>
      <PageHeader
        backHref="/workoutSheets"
        eyebrow={TYPE_LABEL[sheet.type] ?? sheet.type}
        title={sheet.name}
        description={
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className={`h-2 w-2 rounded-full ${sheet.isActive ? "bg-green-600" : "bg-gray-300"}`} />
            {sheet.isActive ? "Ficha ativa" : "Ficha inativa"} · {workouts.length} {workouts.length === 1 ? "treino" : "treinos"}
          </span>
        }
      />

      {workouts.length === 0 ? (
        <EmptyState icon={<IconDumbbell width={26} height={26} />} title="Esta ficha ainda não tem treinos" />
      ) : (
        <>
          <div
            ref={tabsRef}
            role="tablist"
            aria-label="Treinos da ficha"
            className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0"
          >
            {workouts.map((w, i) => {
              const selected = activeWorkoutId === w.id;
              return (
                <button
                  key={w.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls={panelId}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActiveWorkoutId(w.id)}
                  onKeyDown={(e) => onTabKeyDown(e, i)}
                  className={`h-10 shrink-0 whitespace-nowrap rounded-full px-4 text-sm font-semibold transition-colors ${focusRingClass} ${
                    selected ? "bg-ink text-white" : "border border-line bg-white text-muted hover:text-ink"
                  }`}
                >
                  {w.name}
                </button>
              );
            })}
          </div>

          <section id={panelId} role="tabpanel" aria-label="Exercícios do treino" className="mt-6">
            {activeExercises.length ? (
              <ol className="space-y-3">
                {activeExercises.map((ex, i) => (
                  <AccordionExercise key={ex.id} exercise={ex} position={i + 1} />
                ))}
              </ol>
            ) : (
              <EmptyState title="Nenhum exercício neste treino" />
            )}
          </section>
        </>
      )}
    </>
  );
}

interface AccordionExerciseProps { exercise: Exercise; position: number }

const muscleGroupTranslations: Record<string, string> = {
  CHEST: "Peito",
  BACK: "Costas",
  LEGS: "Pernas",
  SHOULDERS: "Ombros",
  ARMS: "Braços",
  CORE: "Core",
};

function AccordionExercise({ exercise, position }: AccordionExerciseProps) {
  const [open, setOpen] = useState(false);
  const contentId = useId();
  const stats = [
    { label: "séries", value: exercise.sets },
    { label: "repetições", value: exercise.reps },
    { label: "descanso", value: `${exercise.restPeriod}s` },
  ];

  return (
    <li className="overflow-hidden rounded-2xl border border-line bg-white">
      <h3>
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls={contentId}
          className={`flex w-full items-center gap-4 px-4 py-4 text-left hover:bg-canvas/60 sm:px-5 ${focusRingClass} focus-visible:outline-offset-[-2px]`}
        >
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-soft text-sm font-bold text-brand-strong tabular-nums">
            {position}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-semibold text-ink">{exercise.name}</span>
            <span className="mt-0.5 block text-sm text-muted tabular-nums">
              {exercise.sets} × {exercise.reps} · {muscleGroupTranslations[exercise.muscleGroup] || exercise.muscleGroup}
            </span>
          </span>
          {exercise.videoLink && (
            <>
              <IconVideo width={18} height={18} className="shrink-0 text-muted" />
              <span className="sr-only">(com vídeo)</span>
            </>
          )}
          <IconChevronDown
            className={`shrink-0 text-muted transition-transform duration-200 motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
          />
        </button>
      </h3>
      <div id={contentId} hidden={!open} className="border-t border-line px-4 py-4 sm:px-5">
        <dl className="grid grid-cols-3 gap-3">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col-reverse rounded-xl bg-canvas px-3 py-2.5 text-center">
              <dt className="text-xs text-muted">{s.label}</dt>
              <dd className="text-lg font-bold text-ink tabular-nums">{s.value}</dd>
            </div>
          ))}
        </dl>
        {exercise.videoLink && open && (
          <div className="mt-4 aspect-video overflow-hidden rounded-xl bg-ink">
            <ReactPlayer url={exercise.videoLink} light width="100%" height="100%" />
          </div>
        )}
      </div>
    </li>
  );
}
