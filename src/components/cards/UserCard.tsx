import { useState, useEffect, useRef, useId } from "react";
import { User } from "@/services/usersServices";
import { useUsers } from "@/hooks/useUsers";
import dayjs from "dayjs";
import { ConfirmDialog } from "../modals/ConfirmDialog";
import { IconAlert, IconCheck, IconMore } from "@/components/landing/icons";
import { focusRingClass, iconButtonClass } from "@/components/ui/styles";

interface UserCardProps {
  user: User;
  onEdit: (user: User) => void;
  onDelete: (user: User) => void;
  onAssignWorkoutSheet?: (user: User) => void;
}

export const UserCard: React.FC<UserCardProps> = ({
  user,
  onEdit,
  onDelete,
  onAssignWorkoutSheet,
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isConfirmPayment, setIsConfirmPayment] = useState(false);
  const { setPaymentUser } = useUsers();
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const isAdmin = user.role === "admin";

  const isPaymentOverdue = user.lastPayment
    ? dayjs().diff(dayjs(user.lastPayment), "day") > 30
    : true;

  useEffect(() => {
    if (!isMenuOpen) return;
    menuRef.current?.querySelector<HTMLButtonElement>("[data-menu-item]")?.focus();
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) setIsMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsMenuOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, [isMenuOpen]);

  const run = (action: () => void) => () => {
    action();
    setIsMenuOpen(false);
  };

  const actions = [
    { label: "Editar", onClick: () => onEdit(user) },
    ...(onAssignWorkoutSheet ? [{ label: "Atribuir ficha", onClick: () => onAssignWorkoutSheet(user) }] : []),
    ...(!isAdmin ? [{ label: "Registrar pagamento", onClick: () => setIsConfirmPayment(true) }] : []),
    { label: "Excluir", onClick: () => onDelete(user), danger: true },
  ];

  return (
    <article className="flex items-center gap-4 rounded-2xl border border-line bg-white p-4">
      <span
        aria-hidden="true"
        className={`grid h-11 w-11 shrink-0 place-items-center rounded-full text-base font-bold ${
          isAdmin ? "bg-ink text-white" : "bg-brand-soft text-brand-strong"
        }`}
      >
        {user.name.charAt(0).toUpperCase()}
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-2">
          <h3 className="truncate font-semibold text-ink">{user.name}</h3>
          <span className="text-sm text-muted">@{user.username}</span>
        </div>
        {isAdmin ? (
          <p className="mt-0.5 text-sm text-muted">Administrador</p>
        ) : (
          <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-sm">
            {isPaymentOverdue ? (
              <span className="inline-flex items-center gap-1 font-semibold text-red-700">
                <IconAlert width={15} height={15} />
                Pagamento pendente
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 font-medium text-green-700">
                <IconCheck width={15} height={15} strokeWidth={2.5} />
                Em dia
              </span>
            )}
            <span className="text-muted">
              · {user.lastPayment ? `último em ${dayjs(user.lastPayment).format("DD/MM/YYYY")}` : "sem registro"}
            </span>
          </p>
        )}
      </div>

      <div className="relative shrink-0" ref={menuRef}>
        <button
          ref={buttonRef}
          type="button"
          onClick={() => setIsMenuOpen((v) => !v)}
          className={iconButtonClass()}
          aria-label={`Ações para ${user.name}`}
          aria-expanded={isMenuOpen}
          aria-controls={menuId}
        >
          <IconMore />
        </button>

        <div
          id={menuId}
          hidden={!isMenuOpen}
          className="absolute right-0 z-20 mt-1 w-52 rounded-2xl border border-line bg-white p-1.5 shadow-xl shadow-black/5"
        >
          {actions.map((a) => (
            <button
              key={a.label}
              type="button"
              data-menu-item
              onClick={run(a.onClick)}
              className={`block w-full rounded-xl px-3 py-2.5 text-left text-sm ${focusRingClass} focus-visible:outline-offset-[-2px] ${
                a.danger ? "text-red-700 hover:bg-red-50" : "text-ink hover:bg-canvas"
              }`}
            >
              {a.label}
            </button>
          ))}
        </div>
      </div>

      {!isAdmin && (
        <ConfirmDialog
          isOpen={isConfirmPayment}
          onClose={() => setIsConfirmPayment(false)}
          onConfirm={() => {
            setPaymentUser(user.id);
            setIsConfirmPayment(false);
          }}
          title="Registrar pagamento"
          message={`Deseja registrar o pagamento de ${user.name}?`}
          confirmLabel="Registrar pagamento"
          tone="primary"
        />
      )}
    </article>
  );
};
