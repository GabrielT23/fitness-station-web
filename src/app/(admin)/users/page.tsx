"use client";

import React, { useEffect, useState } from "react";
import { useUsers } from "@/hooks/useUsers";
import { useAuth } from "@/hooks/useAuth";
import CreateEditUserModal from "@/components/modals/CreateEditUserModal";
import AssignWorkoutSheetModal from "@/components/modals/AssignWorkoutSheetModal";
import { ConfirmDialog } from "@/components/modals/ConfirmDialog";
import { UserCard } from "@/components/cards/UserCard";
import { User } from "@/services/usersServices";
import { IconPlus, IconUsers } from "@/components/landing/icons";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState, LoadingState } from "@/components/ui/States";
import { SearchField, SegmentedFilter } from "@/components/ui/Filters";
import { buttonClass } from "@/components/ui/styles";

type RoleFilter = "all" | "client" | "admin";

export default function UserPage() {
  const { users, fetchUsers, loading, removeUser } = useUsers();
  const { user: loggedInUser } = useAuth();

  const [selectedUser, setSelectedUser] = useState<User | undefined>(undefined);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [isConfirmDeleteOpen, setIsConfirmDeleteOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<User | undefined>(undefined);

  const [searchTerm, setSearchTerm] = useState("");
  const [filterRole, setFilterRole] = useState<RoleFilter>("all");

  useEffect(() => {
    if (loggedInUser) fetchUsers();
  }, [loggedInUser, fetchUsers]);

  const handleCreateUser = () => {
    setSelectedUser(undefined);
    setIsModalOpen(true);
  };

  const handleEditUser = (u: User) => {
    setSelectedUser(u);
    setIsModalOpen(true);
  };

  const handleAssignWorkoutSheet = (u: User) => {
    setSelectedUser(u);
    setIsAssignModalOpen(true);
  };

  const confirmDeleteUser = (u: User) => {
    setUserToDelete(u);
    setIsConfirmDeleteOpen(true);
  };

  const handleDeleteUser = async (userId?: string) => {
    if (!userId) return;
    await removeUser(userId);
    setIsConfirmDeleteOpen(false);
  };

  const applyFilters = () => {
    let list = users.slice();
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      list = list.filter((u) => u.name.toLowerCase().includes(q) || u.username.toLowerCase().includes(q));
    }
    if (filterRole !== "all") list = list.filter((u) => u.role === filterRole);
    list.sort((a, b) => a.name.localeCompare(b.name));
    return list;
  };

  const filteredUsers = applyFilters();
  const countBy = (role: string) => users.filter((u) => u.role === role).length;

  return (
    <>
      <PageHeader
        title="Usuários"
        description="Gerencie alunos, administradores e as fichas de cada um."
        actions={
          <button type="button" onClick={handleCreateUser} className={buttonClass("primary")}>
            <IconPlus width={18} height={18} />
            Novo usuário
          </button>
        }
      />

      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center">
        <SearchField
          label="Pesquisar usuários"
          placeholder="Pesquisar por nome ou usuário"
          value={searchTerm}
          onChange={setSearchTerm}
          className="lg:max-w-sm lg:flex-1"
        />
        <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <SegmentedFilter
            label="Filtrar por função"
            value={filterRole}
            onChange={setFilterRole}
            options={[
              { value: "all", label: "Todos", count: users.length },
              { value: "client", label: "Alunos", count: countBy("client") },
              { value: "admin", label: "Administradores", count: countBy("admin") },
            ]}
          />
        </div>
      </div>

      {loading ? (
        <LoadingState rows={5} label="Carregando usuários…" />
      ) : filteredUsers.length === 0 ? (
        <EmptyState
          icon={<IconUsers width={26} height={26} />}
          title={users.length === 0 ? "Nenhum usuário cadastrado" : "Nenhum usuário encontrado"}
          text={users.length === 0 ? "Crie o primeiro acesso para um aluno ou administrador." : "Tente outro nome ou mude o filtro."}
          action={
            users.length === 0 ? (
              <button type="button" onClick={handleCreateUser} className={buttonClass("primary")}>Novo usuário</button>
            ) : undefined
          }
        />
      ) : (
        <ul className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          {filteredUsers.map((u) => (
            <li key={u.id}>
              <UserCard
                user={u}
                onEdit={() => handleEditUser(u)}
                onAssignWorkoutSheet={() => handleAssignWorkoutSheet(u)}
                onDelete={() => confirmDeleteUser(u)}
              />
            </li>
          ))}
        </ul>
      )}

      <CreateEditUserModal
        user={selectedUser}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />

      {isAssignModalOpen && selectedUser && (
        <AssignWorkoutSheetModal
          user={selectedUser}
          onClose={() => setIsAssignModalOpen(false)}
        />
      )}

      <ConfirmDialog
        isOpen={isConfirmDeleteOpen}
        onClose={() => setIsConfirmDeleteOpen(false)}
        onConfirm={() => handleDeleteUser(userToDelete?.id)}
        title="Excluir usuário"
        message={`Deseja excluir ${userToDelete?.name}? Esta ação não pode ser desfeita.`}
        confirmLabel="Excluir usuário"
      />
    </>
  );
}
