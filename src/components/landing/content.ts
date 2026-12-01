export const BRAND_NAME = "Espaço Fitness";

export const PWA_URL = "https://app.espacofitness.gabrielt.com.br/login";

const WHATSAPP_PHONE = "558882170864";

export function whatsappLink(message: string): string {
  return `https://api.whatsapp.com/send?phone=${WHATSAPP_PHONE}&text=${encodeURIComponent(message)}`;
}

export const SECTIONS = [
  { id: "inicio", label: "Início" },
  { id: "planos", label: "Planos" },
  { id: "app", label: "App" },
] as const;

export type SectionId = (typeof SECTIONS)[number]["id"];

export const PLAN = {
  name: "Plano Mensal",
  price: 50,
  benefits: [
    { title: "5 treinos por semana", detail: "Acesso à academia até cinco vezes por semana." },
    { title: "Treino funcional", detail: "Treinos funcionais incluídos no plano." },
    { title: "Aulas de dança", detail: "Participe das aulas de dança.", note: true },
    { title: "App Espaço Fitness", detail: "Fichas com vídeos, avaliações físicas e pagamento por PIX." },
  ],
  enrollMessage: "Olá! Tenho interesse no Plano Mensal de R$ 50 do Espaço Fitness.",
} as const;
