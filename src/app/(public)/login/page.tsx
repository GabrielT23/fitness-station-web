"use client";
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Logo from '../../../assets/logo.png';
import { login } from '../../../services/authService';
import { setSession } from '../../../libs/session';
import { toast } from 'react-toastify';
import { AxiosError } from 'axios';
import { IconAlert, IconChevronLeft, IconWhatsapp } from '@/components/landing/icons';
import { StrengthArt } from '@/components/landing/illustrations';
import { whatsappLink } from '@/components/landing/content';
import { buttonClass, focusRingClass, inputClass, labelClass } from '@/components/ui/styles';

function loginErrorMessage(error: unknown): string {
  const status = (error as AxiosError).response?.status;
  if (status === 401) return 'Usuário ou senha incorretos';
  if (status === 429) return 'Muitas tentativas. Tente novamente em instantes.';
  if (!(error as AxiosError).response) {
    return 'Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.';
  }
  return 'Não foi possível entrar. Tente novamente.';
}

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const u = username.trim(), p = password.trim();
    setUsername(u);
    if (!u || !p) {
      toast.error('Preencha todos os campos');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const data = await login({ username: u, password: p });
      setSession({
        access_token: data.access_token,
        refresh_token: data.refresh_token,
        role: data.role,
        userId: data.userId,
        companyId: data.companyId,
      });
      router.push(data.role === 'client' ? '/dashboard' : '/users');
    } catch (err) {
      setError(loginErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid min-h-dvh bg-white font-sans text-ink antialiased lg:grid-cols-2">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-brand-soft p-12 lg:flex">
        <Link href="/" className={`flex w-fit items-center gap-2.5 rounded-lg ${focusRingClass}`}>
          <Image src={Logo} alt="" width={40} height={40} />
          <span className="text-lg font-bold tracking-tight">Espaço Fitness</span>
        </Link>
        <StrengthArt className="mx-auto h-80 w-auto" />
        <div>
          <p className="text-3xl font-extrabold leading-tight tracking-tight text-balance">
            Seus treinos, avaliações e evolução em um só lugar.
          </p>
          <p className="mt-3 text-muted">Acesse a área do aluno ou o painel de administração.</p>
        </div>
      </aside>

      <main className="flex flex-col px-4 py-6 sm:px-8">
        <Link href="/" className={buttonClass('ghost', 'sm', 'w-fit -ml-2')}>
          <IconChevronLeft width={18} height={18} />
          Voltar ao site
        </Link>

        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">
          <Image src={Logo} alt="Espaço Fitness" width={72} height={72} className="mb-6 lg:hidden" priority />
          <h1 className="text-3xl font-extrabold tracking-tight">Entrar</h1>
          <p className="mt-1 text-muted">Use o usuário e a senha fornecidos pela academia.</p>

          {error && (
            <p role="alert" className="mt-6 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
              <IconAlert width={18} height={18} className="mt-0.5 shrink-0" />
              {error}
            </p>
          )}

          <form onSubmit={handleLogin} className="mt-6 space-y-5" noValidate>
            <div>
              <label htmlFor="username" className={labelClass}>Usuário</label>
              <input
                id="username"
                type="text"
                autoComplete="username"
                autoCapitalize="none"
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="Seu usuário"
                aria-invalid={error ? 'true' : undefined}
                className={inputClass(!!error)}
              />
            </div>
            <div>
              <label htmlFor="password" className={labelClass}>Senha</label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Sua senha"
                  disabled={loading}
                  aria-invalid={error ? 'true' : undefined}
                  className={inputClass(!!error, 'pr-20')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-pressed={showPassword}
                  className={`absolute right-1.5 top-1/2 h-8 -translate-y-1/2 rounded-lg px-3 text-sm font-medium text-muted hover:bg-canvas hover:text-ink ${focusRingClass}`}
                >
                  {showPassword ? 'Ocultar' : 'Mostrar'}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className={buttonClass('primary', 'lg', 'w-full')}>
              {loading ? 'Entrando…' : 'Entrar'}
            </button>
          </form>

          <div className="mt-8 rounded-2xl border border-line p-4 text-sm">
            <p className="font-semibold">Ainda não tem acesso?</p>
            <p className="mt-0.5 text-muted">As contas são criadas pela academia.</p>
            <a
              href={whatsappLink('Olá! Gostaria de solicitar a criação de uma conta na plataforma da academia.')}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-2 font-semibold text-brand-strong hover:underline"
            >
              <IconWhatsapp width={18} height={18} />
              Pedir acesso pelo WhatsApp
              <span className="sr-only">(abre em nova aba)</span>
            </a>
          </div>
        </div>

        <p className="text-center">
          <Link href="/privacidade" className="text-xs text-muted hover:text-ink">
            Política de privacidade
          </Link>
        </p>
      </main>
    </div>
  );
}
