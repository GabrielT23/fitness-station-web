"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { apiMessage, cpfError, emailError, formatCpf, onlyDigits } from "@/libs/personalData";
import {
  createPixPayment,
  getMyInvoices,
  getMyProfile,
  updateMyProfile,
  UserInvoice,
} from "@/services/billingService";
import { Dialog } from "@/components/ui/Dialog";
import { IconAlert, IconCheck } from "@/components/landing/icons";
import { buttonClass, inputClass, labelClass } from "@/components/ui/styles";

type Step = "loading" | "form" | "qr" | "success" | "timeout";

const POLL_MS = 5000;
const PIX_TIMEOUT_MS = 5 * 60 * 1000;

const TITLE: Record<Step, string> = {
  loading: "Pagar via PIX",
  form: "Pagar via PIX",
  qr: "QR Code PIX",
  success: "Pagamento confirmado",
  timeout: "Tempo esgotado",
};

const formatMoney = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const formatMonth = (ref: string) => ref.split("-").reverse().join("/");

interface Props {
  invoice: UserInvoice | null;
  onClose: () => void;
  onPaid: () => void;
}

/** PIX payment for one invoice. Payment is detected by polling the invoice while the QR code is shown. */
export function PixDialog({ invoice, onClose, onPaid }: Props) {
  const uid = useId();
  const [step, setStep] = useState<Step>("loading");
  const [cpf, setCpf] = useState("");
  const [email, setEmail] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [cpfErr, setCpfErr] = useState<string | null>(null);
  const [emailErr, setEmailErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [qr, setQr] = useState<{ code: string; base64: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onPaidRef = useRef(onPaid);
  onPaidRef.current = onPaid;

  const stopWatching = useCallback(() => {
    if (pollRef.current) { clearInterval(pollRef.current); pollRef.current = null; }
    if (timeoutRef.current) { clearTimeout(timeoutRef.current); timeoutRef.current = null; }
  }, []);

  const checkPaid = useCallback(async (invoiceId: string) => {
    try {
      const data = await getMyInvoices();
      if (data.find((i) => i.id === invoiceId)?.status === "PAID") {
        stopWatching();
        setStep("success");
        onPaidRef.current();
      }
    } catch {
      // keep polling; a transient failure must not end the payment
    }
  }, [stopWatching]);

  const generate = useCallback(async (invoiceId: string, rawCpf: string, rawMail: string) => {
    const cleanCpf = onlyDigits(rawCpf);
    const mail = rawMail.trim();
    setBusy(true);
    setFormError(null);
    try {
      const result = await createPixPayment(invoiceId, cleanCpf, mail);
      // Saved only after Mercado Pago accepted them, so invalid data never reaches the profile.
      await updateMyProfile({ cpf: cleanCpf, email: mail }).catch(() => {});
      setQr({ code: result.qrCode, base64: result.qrCodeBase64 });
      setStep("qr");
      stopWatching();
      pollRef.current = setInterval(() => void checkPaid(invoiceId), POLL_MS);
      timeoutRef.current = setTimeout(() => { stopWatching(); setStep("timeout"); }, PIX_TIMEOUT_MS);
    } catch (err) {
      const msg = apiMessage(err);
      setFormError(msg ?? "Não foi possível gerar o PIX. Confira se o CPF e o e-mail estão corretos e tente novamente.");
      if (msg && /cpf|identification/i.test(msg)) setCpfErr("O Mercado Pago recusou este CPF. Confira os números.");
      if (msg && /e-?mail/i.test(msg)) setEmailErr(msg);
      setStep("form");
    } finally {
      setBusy(false);
    }
  }, [checkPaid, stopWatching]);

  useEffect(() => {
    if (!invoice) return;
    let cancelled = false;
    setStep("loading");
    setQr(null);
    setCopied(false);
    setFormError(null);
    setCpfErr(null);
    setEmailErr(null);
    getMyProfile()
      .catch(() => ({ cpf: null, email: null }))
      .then((profile) => {
        if (cancelled) return;
        const knownCpf = profile.cpf ?? "";
        const knownEmail = profile.email ?? "";
        setCpf(formatCpf(knownCpf));
        setEmail(knownEmail);
        const savedCpfErr = knownCpf ? cpfError(knownCpf) : null;
        const savedEmailErr = knownEmail ? emailError(knownEmail) : null;
        if (knownCpf && knownEmail && !savedCpfErr && !savedEmailErr) {
          void generate(invoice.id, knownCpf, knownEmail);
        } else {
          if (savedCpfErr) setCpfErr(`O CPF salvo no seu perfil é inválido. ${savedCpfErr}`);
          if (savedEmailErr) setEmailErr(`O e-mail salvo no seu perfil é inválido. ${savedEmailErr}`);
          setStep("form");
        }
      });
    return () => { cancelled = true; stopWatching(); };
  }, [invoice, generate, stopWatching]);

  // Returning from the bank app or another tab: check at once instead of waiting for the next poll.
  useEffect(() => {
    if (step !== "qr" || !invoice) return;
    const onVisible = () => document.visibilityState === "visible" && void checkPaid(invoice.id);
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [step, invoice, checkPaid]);

  const submitForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!invoice) return;
    const nextCpfErr = cpfError(cpf, true);
    const nextEmailErr = emailError(email, true);
    setCpfErr(nextCpfErr);
    setEmailErr(nextEmailErr);
    setFormError(null);
    if (nextCpfErr || nextEmailErr) return;
    void generate(invoice.id, cpf, email);
  };

  const copyCode = async () => {
    if (!qr) return;
    try {
      await navigator.clipboard.writeText(qr.code);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleClose = () => {
    stopWatching();
    onClose();
  };

  const formId = `${uid}-form`;

  const footer =
    step === "form" ? (
      <>
        <button type="button" onClick={handleClose} className={buttonClass("secondary")}>Cancelar</button>
        <button type="submit" form={formId} disabled={busy} className={buttonClass("primary")}>
          {busy ? "Gerando…" : "Gerar QR Code"}
        </button>
      </>
    ) : step === "timeout" && invoice ? (
      <>
        <button type="button" onClick={handleClose} className={buttonClass("secondary")}>Fechar</button>
        <button type="button" onClick={() => void generate(invoice.id, cpf, email)} disabled={busy} className={buttonClass("primary")}>
          {busy ? "Gerando…" : "Gerar novo QR Code"}
        </button>
      </>
    ) : (
      <button type="button" onClick={handleClose} className={buttonClass(step === "success" ? "primary" : "secondary")}>
        {step === "success" ? "Continuar" : "Fechar"}
      </button>
    );

  return (
    <Dialog
      open={!!invoice}
      onClose={handleClose}
      title={TITLE[step]}
      description={invoice ? `Fatura ${formatMonth(invoice.referenceMonth)} · ${formatMoney(invoice.amount)}` : undefined}
      footer={footer}
    >
      <div className="pb-2" aria-live="polite">
        {step === "loading" && (
          <p role="status" className="py-8 text-center text-sm text-muted">Preparando o pagamento…</p>
        )}

        {step === "form" && (
          <form id={formId} onSubmit={submitForm} className="space-y-4" noValidate>
            <p className="text-sm text-muted">Informe seus dados para gerar o PIX. Eles ficam salvos para os próximos pagamentos.</p>
            {formError && (
              <p role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
                <IconAlert width={18} height={18} className="mt-0.5 shrink-0" />
                {formError}
              </p>
            )}
            <div>
              <label htmlFor={`${uid}-cpf`} className={labelClass}>CPF</label>
              <input
                id={`${uid}-cpf`}
                inputMode="numeric"
                autoComplete="off"
                maxLength={14}
                value={cpf}
                onChange={(e) => { setCpf(formatCpf(e.target.value)); setCpfErr(null); }}
                onBlur={() => setCpfErr(cpfError(cpf))}
                placeholder="000.000.000-00"
                aria-invalid={cpfErr ? "true" : undefined}
                aria-describedby={cpfErr ? `${uid}-cpf-err` : undefined}
                className={inputClass(!!cpfErr)}
              />
              {cpfErr && <p id={`${uid}-cpf-err`} className="mt-1.5 text-sm text-red-700">{cpfErr}</p>}
            </div>
            <div>
              <label htmlFor={`${uid}-email`} className={labelClass}>E-mail</label>
              <input
                id={`${uid}-email`}
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setEmailErr(null); }}
                onBlur={() => setEmailErr(emailError(email))}
                placeholder="voce@email.com"
                aria-invalid={emailErr ? "true" : undefined}
                aria-describedby={emailErr ? `${uid}-email-err` : undefined}
                className={inputClass(!!emailErr)}
              />
              {emailErr && <p id={`${uid}-email-err`} className="mt-1.5 text-sm text-red-700">{emailErr}</p>}
            </div>
          </form>
        )}

        {step === "qr" && qr && (
          <div className="flex flex-col items-center gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element -- base64 data URI from the payment API */}
            <img src={`data:image/png;base64,${qr.base64}`} alt="QR Code do PIX" width={224} height={224} className="h-56 w-56 rounded-xl border border-line" />
            <p className="text-center text-sm text-muted">
              Escaneie com o app do seu banco ou copie o código. A confirmação aparece aqui sozinha.
            </p>
            <div className="w-full">
              <label htmlFor={`${uid}-code`} className={labelClass}>PIX copia e cola</label>
              <div className="flex gap-2">
                <input id={`${uid}-code`} readOnly value={qr.code} onFocus={(e) => e.currentTarget.select()} className={inputClass(false, "flex-1 font-mono text-sm")} />
                <button type="button" onClick={copyCode} className={buttonClass("secondary")}>
                  {copied ? "Copiado!" : "Copiar"}
                </button>
              </div>
            </div>
            <p role="status" className="flex items-center gap-2 text-sm text-muted">
              <span className="h-2 w-2 animate-pulse rounded-full bg-brand motion-reduce:animate-none" aria-hidden="true" />
              Aguardando pagamento…
            </p>
          </div>
        )}

        {step === "success" && (
          <div className="flex flex-col items-center py-6 text-center">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-green-50 text-green-700">
              <IconCheck width={32} height={32} strokeWidth={2.5} />
            </span>
            <p className="mt-4 text-lg font-bold text-ink">Pagamento recebido!</p>
            <p className="mt-1 text-sm text-muted">Obrigado. Seu acesso será atualizado em instantes.</p>
          </div>
        )}

        {step === "timeout" && (
          <p className="py-4 text-sm text-muted">
            O QR Code expirou antes da confirmação. Se você já pagou, aguarde alguns minutos e recarregue a página. Caso contrário, gere um novo QR Code.
          </p>
        )}
      </div>
    </Dialog>
  );
}
