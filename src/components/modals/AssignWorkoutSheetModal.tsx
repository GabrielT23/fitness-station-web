"use client";

import React, { useState } from "react";
import { useWorkoutSheets } from "@/hooks/useWorkoutSheets";
import { toast } from "react-toastify";
import { Select } from "../inputs/Select";
import { Dialog } from "@/components/ui/Dialog";
import { buttonClass } from "@/components/ui/styles";

interface Props {
  user: { id: string; name?: string };
  onClose: () => void;
}

export default function AssignWorkoutSheetModal({ user, onClose }: Props) {
  const { sheets, linkSheet } = useWorkoutSheets();
  const [selectedSheetId, setSelectedSheetId] = useState("");
  const [saving, setSaving] = useState(false);

  const handleAssign = async () => {
    if (!selectedSheetId) {
      toast.error("Selecione uma ficha primeiro.");
      return;
    }
    setSaving(true);
    try {
      await linkSheet(user.id, selectedSheetId);
      onClose();
    } catch {
      // toast já disparado pelo hook useWorkoutSheets
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog
      open
      onClose={onClose}
      title="Atribuir ficha de treino"
      description={user.name ? `A ficha escolhida ficará disponível para ${user.name}.` : undefined}
      footer={
        <>
          <button type="button" onClick={onClose} className={buttonClass("secondary")}>
            Cancelar
          </button>
          <button type="button" onClick={handleAssign} disabled={saving || !selectedSheetId} className={buttonClass("primary")}>
            {saving ? "Atribuindo…" : "Atribuir ficha"}
          </button>
        </>
      }
    >
      <div className="pb-2">
        <Select
          label="Ficha de treino"
          value={selectedSheetId}
          onChange={(e) => setSelectedSheetId(e.target.value)}
          options={[{ value: "", label: "Selecione uma ficha" }, ...sheets.map((s) => ({ value: s.id, label: s.name }))]}
        />
      </div>
    </Dialog>
  );
}
