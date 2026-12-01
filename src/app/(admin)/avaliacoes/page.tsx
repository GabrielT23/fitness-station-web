"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { listUsers, User } from "@/services/usersServices";
import { toast } from "react-toastify";
import dayjs from "dayjs";
import { IconAlert, IconChevronRight, IconClipboard } from "@/components/landing/icons";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState, LoadingState } from "@/components/ui/States";
import { SearchField } from "@/components/ui/Filters";
import { focusRingClass } from "@/components/ui/styles";

export default function AvaliacoesAdminPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const data = await listUsers();
        if (!cancelled) setUsers(data.filter((u) => u.role !== "admin"));
      } catch {
        if (!cancelled) toast.error("Erro ao carregar usuários.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => { cancelled = true; };
  }, []);

  const filtered = users
    .filter(
      (u) =>
        u.name.toLowerCase().includes(query.toLowerCase()) ||
        u.username.toLowerCase().includes(query.toLowerCase())
    )
    .sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title="Avaliações físicas" description="Escolha um aluno para ver, criar ou editar as avaliações." />

      <SearchField
        label="Buscar aluno"
        placeholder="Buscar aluno por nome ou usuário"
        value={query}
        onChange={setQuery}
        className="mb-5"
      />

      {loading ? (
        <LoadingState rows={5} label="Carregando alunos…" />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<IconClipboard width={26} height={26} />}
          title={users.length === 0 ? "Nenhum aluno cadastrado" : "Nenhum aluno encontrado"}
          text={users.length === 0 ? "Cadastre alunos na tela de usuários." : "Tente outro nome."}
        />
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
          {filtered.map((user) => {
            const isOverdue = user.lastPayment
              ? dayjs().diff(dayjs(user.lastPayment), "day") > 30
              : true;

            return (
              <li key={user.id}>
                <Link
                  href={`/avaliacoes/aluno/${user.id}`}
                  className={`group flex items-center gap-4 px-4 py-3.5 hover:bg-canvas/60 sm:px-5 ${focusRingClass} focus-visible:outline-offset-[-2px]`}
                >
                  <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-soft text-sm font-bold text-brand-strong">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold text-ink">{user.name}</span>
                    <span className="block text-sm text-muted">@{user.username}</span>
                  </span>
                  {isOverdue && (
                    <span className="hidden items-center gap-1 text-sm font-medium text-red-700 sm:inline-flex">
                      <IconAlert width={15} height={15} />
                      Pagamento pendente
                    </span>
                  )}
                  <span className="hidden text-sm font-medium text-muted group-hover:text-ink md:inline">Avaliações</span>
                  <IconChevronRight width={18} height={18} className="shrink-0 text-muted transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none" />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
