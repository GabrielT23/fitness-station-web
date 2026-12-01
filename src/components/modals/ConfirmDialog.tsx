"use client";

import { useState } from "react";
import { Dialog } from "@/components/ui/Dialog";
import { buttonClass } from "@/components/ui/styles";

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title?: string;
  message: string;
  confirmLabel?: string;
  tone?: "danger" | "primary";
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  message,
  title = "Confirmar",
  confirmLabel = "Confirmar",
  tone = "danger",
}) => {
  const [busy, setBusy] = useState(false);

  const handleConfirm = async () => {
    setBusy(true);
    try {
      await onConfirm();
    } finally {
      setBusy(false);
    }
  };

  const confirmClass =
    tone === "danger"
      ? buttonClass("primary", "md", "bg-red-600 shadow-red-600/20 hover:bg-red-700")
      : buttonClass("primary", "md");

  return (
    <Dialog
      open={isOpen}
      onClose={onClose}
      title={title}
      description={message}
      size="sm"
      footer={
        <>
          <button type="button" onClick={onClose} className={buttonClass("secondary")} data-autofocus>
            Cancelar
          </button>
          <button type="button" onClick={handleConfirm} disabled={busy} className={confirmClass}>
            {busy ? "Aguarde…" : confirmLabel}
          </button>
        </>
      }
    />
  );
};
