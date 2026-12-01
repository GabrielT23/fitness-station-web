import type { Metadata } from "next";
import Link from "next/link";
import { BannerCarousel } from "@/components/landing/BannerCarousel";
import { SiteHeader } from "@/components/landing/SiteHeader";
import { readSessionRole } from "@/libs/sessionRole";
import { BRAND_NAME, PLAN, PWA_URL, whatsappLink } from "@/components/landing/content";
import {
  IconArrowRight,
  IconCheck,
  IconGooglePlay,
  IconPlusSquare,
  IconSafari,
  IconShare,
  IconWhatsapp,
} from "@/components/landing/icons";
import { PhoneArt } from "@/components/landing/illustrations";

export const metadata: Metadata = {
  title: `${BRAND_NAME} | Academia`,
  description:
    "Plano mensal de R$ 50 com treinos 5 vezes por semana, treino funcional, aulas de dança e o app Espaço Fitness.",
};

const APP_FEATURES = [
  "Fichas de treino com vídeos dos exercícios",
  "Histórico das suas avaliações físicas",
  "Faturas e pagamento por PIX",
];

const IOS_STEPS = [
  { Icon: IconSafari, text: "Abra o link no Safari do iPhone." },
  { Icon: IconShare, text: "Toque em Compartilhar, na barra inferior." },
  { Icon: IconPlusSquare, text: "Escolha “Adicionar à Tela de Início”." },
];

export default async function LandingPage() {
  const role = await readSessionRole();
  const price = PLAN.price.toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 0 });

  return (
    <div className="min-h-dvh bg-white font-sans text-ink antialiased">
      <SiteHeader role={role} />

      <main id="conteudo">
        <section id="inicio" aria-label="Destaques" className="mx-auto max-w-6xl px-4 pt-4 sm:px-6 sm:pt-6">
          <BannerCarousel />
        </section>

        <section id="planos" aria-labelledby="planos-titulo" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 md:py-28">
          <div className="grid items-center gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:gap-16">
            <div>
              <p className="text-sm font-semibold text-brand-strong">Planos</p>
              <h2 id="planos-titulo" className="mt-2 text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">
                Um plano simples, com tudo o que você precisa para treinar
              </h2>
              <p className="mt-4 max-w-lg text-lg leading-relaxed text-muted">
                Treine até cinco vezes por semana, participe do treino funcional e acompanhe tudo pelo
                app. Sem complicação: um valor mensal e você já começa.
              </p>
            </div>

            <article
              aria-labelledby="plano-nome"
              className="relative rounded-3xl border border-brand-line bg-white p-6 shadow-xl shadow-brand/10 sm:p-8"
            >
              <h3 id="plano-nome" className="text-lg font-bold">{PLAN.name}</h3>

              <p className="mt-4 flex items-baseline gap-1">
                <span className="text-5xl font-extrabold tracking-tight tabular-nums sm:text-6xl">{price}</span>
                <span className="text-base text-muted">/mês</span>
              </p>

              <ul className="mt-6 space-y-4 border-t border-line pt-6">
                {PLAN.benefits.map((b) => (
                  <li key={b.title} className="flex gap-3">
                    <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-soft text-brand">
                      <IconCheck width={14} height={14} strokeWidth={3} />
                    </span>
                    <span>
                      <span className="font-semibold">
                        {b.title}
                        {"note" in b && b.note && <span className="text-brand-strong">*</span>}
                      </span>
                      <span className="block text-sm text-muted">{b.detail}</span>
                    </span>
                  </li>
                ))}
              </ul>

              <a
                href={whatsappLink(PLAN.enrollMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-8 flex h-13 items-center justify-center gap-2 rounded-full bg-brand px-6 text-base font-semibold text-white shadow-lg shadow-brand/25 transition-colors hover:bg-brand-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                <IconWhatsapp width={20} height={20} />
                Quero me matricular
                <span className="sr-only">(abre o WhatsApp em nova aba)</span>
              </a>

              <p className="mt-4 text-xs leading-relaxed text-muted">
                * As aulas de dança podem ter cobrança adicional. Consulte a academia.
              </p>
            </article>
          </div>
        </section>

        <section id="app" aria-labelledby="app-titulo" className="bg-canvas">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 sm:px-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:py-28">
            <PhoneArt className="mx-auto h-64 w-auto sm:h-80 md:order-2 md:h-[26rem]" />

            <div className="md:order-1">
              <p className="text-sm font-semibold text-brand-strong">App {BRAND_NAME}</p>
              <h2 id="app-titulo" className="mt-2 text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">
                Seu treino acompanha você, no Android e no iPhone
              </h2>
              <ul className="mt-6 space-y-3">
                {APP_FEATURES.map((f) => (
                  <li key={f} className="flex items-center gap-3 text-base">
                    <IconCheck width={18} height={18} strokeWidth={2.5} className="shrink-0 text-brand" />
                    {f}
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <div
                  aria-disabled="true"
                  className="flex h-14 cursor-not-allowed items-center gap-3 rounded-2xl border border-line bg-white px-4 text-left opacity-70"
                >
                  <IconGooglePlay />
                  <span className="leading-tight">
                    <span className="block text-xs text-muted">Em breve na</span>
                    <span className="block text-sm font-semibold">Google Play</span>
                  </span>
                </div>
                <a
                  href={PWA_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-14 items-center gap-3 rounded-2xl bg-ink px-5 text-left text-white transition-colors hover:bg-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                  <IconSafari width={22} height={22} />
                  <span className="leading-tight">
                    <span className="block text-xs text-white/70">Usuários de iPhone</span>
                    <span className="block text-sm font-semibold">Acessar o app web</span>
                  </span>
                  <IconArrowRight width={16} height={16} className="ml-auto" />
                  <span className="sr-only">(abre em nova aba)</span>
                </a>
              </div>

              <div className="mt-8 rounded-2xl border border-line bg-white p-5">
                <h3 className="text-sm font-bold">No iPhone, instale como app (PWA)</h3>
                <p className="mt-1 text-sm text-muted">
                  O app ainda não está na App Store, mas funciona no iPhone direto da tela de início, sem
                  baixar nada:
                </p>
                <ol className="mt-4 space-y-3">
                  {IOS_STEPS.map(({ Icon, text }, i) => (
                    <li key={text} className="flex items-center gap-3 text-sm">
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-soft text-xs font-bold text-brand-strong tabular-nums">
                        {i + 1}
                      </span>
                      <Icon width={18} height={18} className="shrink-0 text-muted" />
                      {text}
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>
            © {new Date().getFullYear()} {BRAND_NAME}
          </p>
          <nav aria-label="Rodapé" className="flex flex-wrap gap-x-6 gap-y-2">
            <Link href="/privacidade" className="hover:text-ink">Política de privacidade</Link>
            <a
              href={whatsappLink("Olá! Gostaria de mais informações sobre o Espaço Fitness.")}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-ink"
            >
              Fale conosco no WhatsApp
            </a>
            <Link href="/login" className="hover:text-ink">Área do aluno</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
