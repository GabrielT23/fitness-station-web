"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import { toast } from "react-toastify";
import { logout } from "@/services/authService";
import { BillingStatus, checkBillingStatus, getMyInvoices, UserInvoice } from "@/services/billingService";
import { Dialog } from "@/components/ui/Dialog";
import { IconLogout } from "@/components/landing/icons";
import { buttonClass } from "@/components/ui/styles";
import { PixDialog } from "./PixDialog";

const WARNED_KEY = "billing_warned_user";

function wasWarned(userId: string): boolean {
  try { return sessionStorage.getItem(WARNED_KEY) === userId; } catch { return false; }
}

function markWarned(userId: string): void {
  try { sessionStorage.setItem(WARNED_KEY, userId); } catch { /* private mode: warn again next time */ }
}

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" width={44} height={44} fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" />
      <path d="M8 10.5V7.5a4 4 0 018 0v3M12 14.5v2" />
    </svg>
  );
}

/**
 * Billing gate of the student area. Overdue invoice: everything is covered by the block screen,
 * and the only way out is the PIX payment; closing it brings the block back.
 */
export function BillingGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [status, setStatus] = useState<BillingStatus | null>(null);
  const [showWarning, setShowWarning] = useState(false);
  const [payingInvoice, setPayingInvoice] = useState<UserInvoice | null>(null);
  const [preparing, setPreparing] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const blockTitleRef = useRef<HTMLHeadingElement>(null);

  const refresh = useCallback(async (): Promise<BillingStatus | null> => {
    try {
      const next = await checkBillingStatus();
      setStatus(next);
      return next;
    } catch {
      // falha silenciosa — não bloqueia o aluno por erro de rede
      return null;
    }
  }, []);

  useEffect(() => {
    refresh().then((next) => {
      const userId = Cookies.get("userId") ?? "";
      if (next === "UNPAID_WARNING" && !wasWarned(userId)) {
        markWarned(userId);
        setShowWarning(true);
      }
    });
    const onVisible = () => document.visibilityState === "visible" && void refresh();
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [refresh]);

  const requestPayment = async () => {
    setShowWarning(false);
    setPreparing(true);
    try {
      const invoices = await getMyInvoices();
      const target = invoices.find((i) => i.status === "OVERDUE") ?? invoices.find((i) => i.status === "UNPAID");
      if (target) {
        setPayingInvoice(target);
      } else {
        toast.info("Nenhuma fatura em aberto para pagar.");
        void refresh();
      }
    } catch {
      toast.error("Não foi possível carregar suas faturas.");
    } finally {
      setPreparing(false);
    }
  };

  const handlePaid = () => {
    setVerifying(true);
    refresh().finally(() => setVerifying(false));
  };

  const handleLogout = async () => {
    setLeaving(true);
    await logout();
    router.replace("/login");
  };

  const blocked = status === "BLOCKED" && !payingInvoice && !verifying;

  useEffect(() => {
    if (blocked) blockTitleRef.current?.focus();
  }, [blocked]);

  return (
    <>
      <div inert={blocked} aria-hidden={blocked || undefined}>
        {children}
      </div>

      {blocked && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="block-title"
          aria-describedby="block-text"
          className="animate-[fade-in_200ms_ease-out] fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-white px-4 py-10 font-sans text-ink antialiased motion-reduce:animate-none"
        >
          <div className="flex w-full max-w-sm flex-col items-center text-center">
            <span className="grid h-24 w-24 place-items-center rounded-[1.75rem] bg-red-50 text-red-600">
              <LockIcon />
            </span>
            <h1 id="block-title" ref={blockTitleRef} tabIndex={-1} className="mt-6 text-2xl font-extrabold tracking-tight text-red-700 outline-none">
              Acesso suspenso
            </h1>
            <p id="block-text" className="mt-2 text-muted">
              Você possui faturas em atraso. Regularize seu pagamento para recuperar o acesso à plataforma.
            </p>
            <p className="mt-6 w-full rounded-2xl border border-line bg-canvas px-5 py-4 text-sm text-muted">
              Pague agora por PIX ou entre em contato com a academia para resolver sua situação.
            </p>
            <button type="button" onClick={requestPayment} disabled={preparing} className={buttonClass("primary", "lg", "mt-6 w-full")}>
              {preparing ? "Carregando fatura…" : "Pagar fatura"}
            </button>
            <button type="button" onClick={handleLogout} disabled={leaving} className={buttonClass("ghost", "lg", "mt-2 w-full")}>
              <IconLogout width={18} height={18} />
              {leaving ? "Saindo…" : "Sair da conta"}
            </button>
          </div>
        </div>
      )}

      <Dialog
        open={showWarning && !blocked}
        onClose={() => setShowWarning(false)}
        title="Fatura em aberto"
        description="Você possui uma fatura pendente de pagamento. Pague por PIX para evitar a suspensão do acesso."
        size="sm"
        footer={
          <>
            <button type="button" onClick={() => setShowWarning(false)} className={buttonClass("secondary")}>Entendi</button>
            <button type="button" onClick={requestPayment} disabled={preparing} className={buttonClass("primary")}>
              {preparing ? "Carregando…" : "Pagar fatura"}
            </button>
          </>
        }
      />

      <PixDialog invoice={payingInvoice} onClose={() => setPayingInvoice(null)} onPaid={handlePaid} />
    </>
  );
}
