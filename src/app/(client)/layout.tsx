import Link from "next/link";
import { ClientNav } from "@/components/menu/ClientNav";
import { BillingGate } from "@/components/billing/BillingGate";

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-canvas font-sans text-ink antialiased">
      <BillingGate>
        <ClientNav />
        <main className="mx-auto max-w-5xl px-4 pb-28 pt-6 sm:px-6 md:pb-16 md:pt-10">{children}</main>
        <footer className="no-print hidden pb-8 text-center md:block">
          <Link href="/privacidade" className="text-xs text-muted hover:text-ink">
            Política de privacidade
          </Link>
        </footer>
      </BillingGate>
    </div>
  );
}
