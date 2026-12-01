"use client";

import React, { useEffect, useState } from "react";
import { useUsers } from "@/hooks/useUsers";
import { User, CreateUserRequest, EditUserRequest } from "@/services/usersServices";
import { toast } from "react-toastify";
import { getApiErrorMessage } from "@/libs/apiError";
import { Select } from "../inputs/Select";
import { Input } from "../inputs/InputFormCreateWorkout";
import { Dialog } from "@/components/ui/Dialog";
import { buttonClass } from "@/components/ui/styles";

interface Props {
  user?: User;
  isOpen: boolean;
  onClose: () => void;
}

const FORM_ID = "user-form";

export default function CreateEditUserModal({ user, isOpen, onClose }: Props) {
  const { addUser, editUser } = useUsers();

  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setUsername(user.username);
      setRole(user.role);
      setPassword("");
    } else {
      setName("");
      setUsername("");
      setRole("");
      setPassword("");
    }
  }, [user, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedUsername = username.trim();
    const trimmedPassword = password.trim();
    if (!trimmedName || !trimmedUsername || (!user && !trimmedPassword) || !role) {
      toast.error("Preencha todos os campos obrigatórios.");
      return;
    }

    setSaving(true);
    try {
      // Success toasts come from the hook; errors are shown here with the API message.
      if (user) {
        const updatePayload: EditUserRequest = {
          name: trimmedName,
          username: trimmedUsername,
        };
        if (trimmedPassword) updatePayload.password = trimmedPassword;
        await editUser(updatePayload, user.id);
      } else {
        const payload: CreateUserRequest = {
          name: trimmedName,
          username: trimmedUsername,
          password: trimmedPassword,
          role: role as CreateUserRequest["role"],
        };
        await addUser(payload);
      }
      onClose();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Erro ao salvar usuário."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog
      open={isOpen}
      onClose={onClose}
      title={user ? "Editar usuário" : "Novo usuário"}
      description={user ? `Altere os dados de ${user.name}.` : "Crie o acesso de um aluno ou administrador."}
      footer={
        <>
          <button type="button" onClick={onClose} className={buttonClass("secondary")}>
            Cancelar
          </button>
          <button type="submit" form={FORM_ID} disabled={saving} className={buttonClass("primary")}>
            {saving ? "Salvando…" : user ? "Salvar alterações" : "Criar usuário"}
          </button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={handleSubmit} className="space-y-4 pb-2">
        <Input label="Nome" value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" required />
        <Input label="Usuário" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="off" required />
        <Input
          label="Senha"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="new-password"
          required={!user}
          hint={user ? "Deixe em branco para manter a senha atual." : undefined}
        />
        <div>
          <Select
            label="Função"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            disabled={!!user}
            options={[
              { value: "", label: "Selecione uma função" },
              { value: "admin", label: "Administrador" },
              { value: "client", label: "Aluno" },
            ]}
            required
          />
          {user && <p className="mt-1.5 text-sm text-muted">A função não pode ser alterada.</p>}
        </div>
      </form>
    </Dialog>
  );
}
