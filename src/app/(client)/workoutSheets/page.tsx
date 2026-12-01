"use client";
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { listWorkoutSheetsClient } from '../../../services/workoutSheetService';
import { IconChevronRight, IconDumbbell } from '@/components/landing/icons';
import { PageHeader } from '@/components/ui/PageHeader';
import { EmptyState, LoadingState } from '@/components/ui/States';
import { buttonClass, focusRingClass } from '@/components/ui/styles';

interface WorkoutSheet {
  id: string;
  name: string;
  type: string;
  isActive: boolean;
  companyId: string;
  createdAt: string;
  updatedAt: string;
}

export default function WorkoutSheetsPage() {
  const [sheets, setSheets] = useState<WorkoutSheet[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  const fetchSheets = useCallback(async () => {
    setLoading(true);
    setFailed(false);
    try {
      const data = await listWorkoutSheetsClient();
      setSheets(data);
    } catch (error) {
      console.error('Erro ao buscar fichas de treino:', error);
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSheets();
  }, [fetchSheets]);

  return (
    <>
      <PageHeader backHref="/dashboard" title="Fichas de treino" description="Toque em uma ficha para ver os treinos e exercícios." />

      {loading ? (
        <LoadingState rows={3} label="Carregando fichas de treino…" />
      ) : failed ? (
        <EmptyState
          title="Não foi possível carregar suas fichas"
          text="Verifique sua conexão e tente novamente."
          action={<button type="button" onClick={fetchSheets} className={buttonClass('secondary')}>Tentar novamente</button>}
        />
      ) : sheets.length === 0 ? (
        <EmptyState
          icon={<IconDumbbell width={26} height={26} />}
          title="Você ainda não tem fichas de treino"
          text="Fale com seu instrutor para receber sua primeira ficha."
        />
      ) : (
        <ul className="space-y-3">
          {sheets.map((sheet) => (
            <li key={sheet.id}>
              <Link
                href={`/workoutSheets/${sheet.id}`}
                className={`group flex items-center gap-4 rounded-2xl border border-line bg-white p-4 transition-[border-color,box-shadow] hover:border-brand-line hover:shadow-lg hover:shadow-brand/5 sm:p-5 ${focusRingClass}`}
              >
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand">
                  <IconDumbbell width={22} height={22} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-base font-semibold text-ink">{sheet.name}</span>
                  <span className="mt-0.5 flex items-center gap-1.5 text-sm text-muted">
                    <span aria-hidden="true" className={`h-2 w-2 rounded-full ${sheet.isActive ? 'bg-green-600' : 'bg-gray-300'}`} />
                    {sheet.isActive ? 'Ficha ativa' : 'Ficha inativa'}
                  </span>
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
