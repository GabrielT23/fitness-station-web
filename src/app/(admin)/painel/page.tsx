"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import type { SVGProps } from "react";
import { useUsers } from "@/hooks/useUsers";
import { useWorkoutSheets } from "@/hooks/useWorkoutSheets";
import { listExercises } from "@/services/exerciseService";
import { IconChevronRight, IconDumbbell, IconPlus, IconUser, IconUsers, IconClipboard } from "@/components/landing/icons";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState, LoadingState } from "@/components/ui/States";
import { buttonClass, focusRingClass } from "@/components/ui/styles";

interface MetricCardProps {
  title: string;
  value: number;
  icon: (p: SVGProps<SVGSVGElement>) => React.ReactElement;
}

function MetricCard({ title, value, icon: Icon }: MetricCardProps) {
  return (
    <div className="rounded-2xl border border-line bg-white p-5">
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-soft text-brand">
        <Icon width={20} height={20} />
      </span>
      <p className="mt-4 text-3xl font-extrabold tracking-tight text-ink tabular-nums">{value}</p>
      <p className="mt-0.5 text-sm text-muted">{title}</p>
    </div>
  );
}

export default function AdminHomePage() {
  const { users, loading: loadingUsers } = useUsers();
  const { sheets, loading: loadingSheets } = useWorkoutSheets();
  const [exercisesCount, setExercisesCount] = useState<number | null>(null);
  const [newUsers7d, setNewUsers7d] = useState(0);
  const [activeUsers, setActiveUsers] = useState(0);

  useEffect(() => {
    listExercises()
      .then((exList) => setExercisesCount(exList.length))
      .catch(() => setExercisesCount(0));
  }, []);

  useEffect(() => {
    if (!loadingUsers) {
      const now = Date.now();
      const SEVEN = 1000 * 60 * 60 * 24 * 7;
      const THIRTY = SEVEN * 30;

      setNewUsers7d(
        users.filter((u) => now - new Date(u.createdAt).getTime() <= SEVEN)
          .length
      );
      setActiveUsers(
        users.filter(
          (u) =>
            u.lastPayment &&
            now - new Date(u.lastPayment).getTime() <= THIRTY
        ).length
      );
    }
  }, [users, loadingUsers]);

  const loadingAll = loadingUsers || loadingSheets || exercisesCount === null;

  const recentSheets = sheets
    .slice()
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  return (
    <>
      <PageHeader
        eyebrow="Administração"
        title="Painel"
        description="Um resumo da academia hoje."
        actions={
          <Link href="/workout-sheets/create" className={buttonClass("primary")}>
            <IconPlus width={18} height={18} />
            Nova ficha
          </Link>
        }
      />

      {loadingAll ? (
        <LoadingState rows={2} variant="grid" label="Carregando métricas…" />
      ) : (
        <div className="mb-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <MetricCard title="Alunos ativos" value={activeUsers} icon={IconUser} />
          <MetricCard title="Fichas de treino" value={sheets.length} icon={IconDumbbell} />
          <MetricCard title="Exercícios cadastrados" value={exercisesCount!} icon={IconClipboard} />
          <MetricCard title="Novos cadastros (7 dias)" value={newUsers7d} icon={IconUsers} />
        </div>
      )}

      <section aria-labelledby="recentes">
        <div className="mb-4 flex items-baseline justify-between">
          <h2 id="recentes" className="text-lg font-bold text-ink">Fichas recentes</h2>
          <Link href="/workout-sheets" className="text-sm font-semibold text-brand-strong hover:underline">
            Ver todas
          </Link>
        </div>
        {loadingSheets ? (
          <LoadingState rows={3} label="Carregando fichas…" />
        ) : recentSheets.length ? (
          <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
            {recentSheets.map((sheet) => (
              <li key={sheet.id}>
                <Link
                  href={`/workout-sheets/${sheet.id}/edit`}
                  className={`group flex items-center gap-4 px-5 py-4 hover:bg-canvas/60 ${focusRingClass} focus-visible:outline-offset-[-2px]`}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold text-ink">{sheet.name}</span>
                    <span className="text-sm text-muted">
                      Criada em {new Date(sheet.createdAt).toLocaleDateString("pt-BR")}
                    </span>
                  </span>
                  <span className="text-sm font-medium text-muted group-hover:text-ink">Ver detalhes</span>
                  <IconChevronRight width={18} height={18} className="text-muted" />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            icon={<IconDumbbell width={26} height={26} />}
            title="Nenhuma ficha criada ainda"
            action={<Link href="/workout-sheets/create" className={buttonClass("primary")}>Criar a primeira ficha</Link>}
          />
        )}
      </section>
    </>
  );
}
