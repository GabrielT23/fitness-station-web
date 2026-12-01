"use client";

import { useCallback, useEffect, useRef, useState, type ComponentType } from "react";
import { IconArrowRight, IconChevronLeft, IconChevronRight, IconPause, IconPlay } from "./icons";
import { DanceArt, PhoneArt, StrengthArt } from "./illustrations";

interface Slide {
  eyebrow: string;
  title: string;
  text: string;
  cta: { label: string; href: string };
  Art: ComponentType<{ className?: string }>;
}

const SLIDES: Slide[] = [
  {
    eyebrow: "Plano mensal",
    title: "Treine 5 vezes por semana por R$ 50 ao mês",
    text: "Treino funcional e o app incluídos no plano. Comece hoje mesmo.",
    cta: { label: "Ver o plano", href: "#planos" },
    Art: StrengthArt,
  },
  {
    eyebrow: "Aulas coletivas",
    title: "Dança e treino funcional para sair da rotina",
    text: "Participe das aulas e treine com a turma. As aulas de dança podem ter cobrança adicional.",
    cta: { label: "Conhecer o plano", href: "#planos" },
    Art: DanceArt,
  },
  {
    eyebrow: "App Espaço Fitness",
    title: "Seu treino na palma da mão",
    text: "Fichas com vídeos, avaliações e pagamento por PIX no celular, Android ou iPhone.",
    cta: { label: "Conhecer o app", href: "#app" },
    Art: PhoneArt,
  },
];

const AUTOPLAY_MS = 6000;
const SWIPE_PX = 50;

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

export function BannerCarousel() {
  const reducedMotion = usePrefersReducedMotion();
  const [index, setIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [interacting, setInteracting] = useState(false);
  const pointerStart = useRef<number | null>(null);

  const count = SLIDES.length;
  const go = useCallback((next: number) => setIndex((next + count) % count), [count]);
  const playing = !userPaused && !reducedMotion;

  useEffect(() => {
    if (!playing || interacting) return;
    const timer = window.setTimeout(() => go(index + 1), AUTOPLAY_MS);
    return () => window.clearTimeout(timer);
  }, [playing, interacting, index, go]);

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") pointerStart.current = e.clientX;
  };
  const onPointerUp = (e: React.PointerEvent) => {
    if (pointerStart.current === null) return;
    const dx = e.clientX - pointerStart.current;
    pointerStart.current = null;
    if (Math.abs(dx) > SWIPE_PX) go(dx < 0 ? index + 1 : index - 1);
  };

  return (
    <section
      aria-roledescription="carrossel"
      aria-label="Destaques do Espaço Fitness"
      className="relative"
      onMouseEnter={() => setInteracting(true)}
      onMouseLeave={() => setInteracting(false)}
      onFocus={() => setInteracting(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setInteracting(false);
      }}
    >
      <div
        className="overflow-hidden rounded-3xl bg-brand-soft"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (pointerStart.current = null)}
        style={{ touchAction: "pan-y" }}
      >
        <div
          className="flex transition-transform duration-700 ease-[var(--ease-out-soft)] motion-reduce:transition-none"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {SLIDES.map((slide, i) => {
            const isCurrent = i === index;
            return (
              <div
                key={slide.title}
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} de ${count}`}
                aria-hidden={!isCurrent}
                inert={!isCurrent}
                className="grid w-full shrink-0 grid-cols-1 items-center gap-2 px-6 pb-20 pt-8 sm:px-10 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:gap-8 md:py-14 md:pl-14"
              >
                <div className="order-2 md:order-1">
                  <p className="text-sm font-semibold text-brand-strong">{slide.eyebrow}</p>
                  <h2 className="mt-2 text-[1.75rem] font-extrabold leading-[1.1] tracking-tight text-ink text-balance sm:text-4xl lg:text-5xl">
                    {slide.title}
                  </h2>
                  <p className="mt-4 max-w-md text-base leading-relaxed text-muted sm:text-lg">{slide.text}</p>
                  <a
                    href={slide.cta.href}
                    className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-brand px-6 text-base font-semibold text-white shadow-lg shadow-brand/25 transition-colors hover:bg-brand-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                  >
                    {slide.cta.label}
                    <IconArrowRight width={18} height={18} />
                  </a>
                </div>
                <slide.Art className="order-1 mx-auto h-44 w-auto sm:h-56 md:order-2 md:h-80" />
              </div>
            );
          })}
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-5 flex items-center justify-between px-6 sm:px-10 md:pl-14">
        <div className="flex items-center gap-1">
          {SLIDES.map((slide, i) => (
            <button
              key={slide.title}
              type="button"
              onClick={() => go(i)}
              aria-label={`Ir para o destaque ${i + 1}: ${slide.eyebrow}`}
              aria-current={i === index ? "true" : undefined}
              className="grid h-6 w-6 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-brand"
            >
              <span
                className={`block h-2 rounded-full transition-[width,background-color] duration-300 motion-reduce:transition-none ${
                  i === index ? "w-6 bg-brand" : "w-2 bg-ink/25"
                }`}
              />
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {!reducedMotion && (
            <button
              type="button"
              onClick={() => setUserPaused((p) => !p)}
              aria-label={userPaused ? "Retomar passagem automática" : "Pausar passagem automática"}
              className="grid h-10 w-10 place-items-center rounded-full bg-white/80 text-ink shadow-sm hover:bg-white focus-visible:outline-2 focus-visible:outline-brand"
            >
              {userPaused ? <IconPlay width={16} height={16} /> : <IconPause width={16} height={16} />}
            </button>
          )}
          <button
            type="button"
            onClick={() => go(index - 1)}
            aria-label="Destaque anterior"
            className="grid h-10 w-10 place-items-center rounded-full bg-white/80 text-ink shadow-sm hover:bg-white focus-visible:outline-2 focus-visible:outline-brand"
          >
            <IconChevronLeft />
          </button>
          <button
            type="button"
            onClick={() => go(index + 1)}
            aria-label="Próximo destaque"
            className="grid h-10 w-10 place-items-center rounded-full bg-white/80 text-ink shadow-sm hover:bg-white focus-visible:outline-2 focus-visible:outline-brand"
          >
            <IconChevronRight />
          </button>
        </div>
      </div>

      <p className="sr-only" aria-live={playing && !interacting ? "off" : "polite"}>
        Destaque {index + 1} de {count}: {SLIDES[index].title}
      </p>
    </section>
  );
}
