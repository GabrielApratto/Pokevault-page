import React, { useState } from 'react';
import { CheckCircle2, CircleUserRound, KeyRound, LockKeyhole, X } from 'lucide-react';

export default function ProfileMenu({ session, podeAcessarApp, onForgotPassword }) {
  const [isOpen, setIsOpen] = useState(false);
  const [showRecoveryForm, setShowRecoveryForm] = useState(false);
  const [email, setEmail] = useState(session?.user?.email || '');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  function openMenu() {
    setEmail(session?.user?.email || '');
    setMessage('');
    setError('');
    setShowRecoveryForm(false);
    setIsOpen((open) => !open);
  }

  async function handleRecoverySubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setMessage('');
    setError('');
    try {
      await onForgotPassword(email);
      setMessage('Se este e-mail estiver cadastrado, você receberá um link para redefinir sua senha.');
    } catch (recoveryError) {
      setError(recoveryError?.message || 'Não foi possível enviar o link de recuperação.');
    } finally {
      setSubmitting(false);
    }
  }

  const userName = session?.user?.user_metadata?.full_name
    || session?.user?.user_metadata?.name
    || session?.user?.email;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={openMenu}
        aria-expanded={isOpen}
        aria-label="Abrir perfil"
        className="inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-white/[0.04] px-3 py-2 text-xs font-bold text-slate-200 transition hover:bg-white/[0.09]"
      >
        <CircleUserRound className="h-4 w-4 text-[#fda4af]" />
        <span className="hidden sm:inline">Perfil</span>
      </button>

      {isOpen && (
        <section
          aria-label="Área do perfil"
          className="absolute left-0 top-full z-40 mt-3 w-[min(20rem,calc(100vw-2rem))] rounded-2xl border border-white/[0.1] bg-[#0b101d] p-4 shadow-2xl shadow-black/40"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-start gap-3">
              <div className="rounded-xl border border-[#e11d48]/25 bg-[#e11d48]/10 p-2 text-[#fda4af]">
                <CircleUserRound className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-extrabold text-white">Meu perfil</p>
                <p className="mt-1 break-all text-xs text-slate-400">
                  {session ? userName : 'Você ainda não entrou'}
                </p>
                {session && userName !== session.user.email && (
                  <p className="mt-0.5 break-all text-xs text-slate-500">{session.user.email}</p>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Fechar perfil"
              className="rounded-lg p-1 text-slate-400 transition hover:bg-white/[0.08] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className={`mt-4 flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-bold ${
            session && podeAcessarApp
              ? 'border-emerald-500/25 bg-emerald-500/[0.08] text-emerald-300'
              : 'border-amber-500/25 bg-amber-500/[0.07] text-amber-200'
          }`}>
            {session && podeAcessarApp
              ? <CheckCircle2 className="h-4 w-4 shrink-0" />
              : <LockKeyhole className="h-4 w-4 shrink-0" />}
            {session && podeAcessarApp
              ? 'Acesso liberado'
              : session ? 'Sem acesso ativo' : 'Acesso não liberado'}
          </div>

          {!session && (
            <a
              href="#acesso"
              onClick={() => setIsOpen(false)}
              className="mt-3 block text-xs font-semibold text-slate-300 transition hover:text-white"
            >
              Entrar ou criar uma conta
            </a>
          )}

          {!showRecoveryForm ? (
            <button
              type="button"
              onClick={() => {
                setEmail(session?.user?.email || '');
                setMessage('');
                setError('');
                setShowRecoveryForm(true);
              }}
              className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-[#fda4af] transition hover:text-white"
            >
              <KeyRound className="h-3.5 w-3.5" />
              Esqueci minha senha
            </button>
          ) : (
            <form onSubmit={handleRecoverySubmit} className="mt-4 space-y-3">
              <label htmlFor="recovery-email" className="block text-xs font-semibold text-slate-300">
                Enviaremos um link para redefinir sua senha
              </label>
              <input
                id="recovery-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Seu e-mail"
                className="w-full rounded-xl border border-white/[0.1] bg-[#070b14] px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#e11d48] focus:outline-none"
              />
              {message && <p role="status" className="text-xs leading-relaxed text-emerald-300">{message}</p>}
              {error && <p role="alert" className="text-xs leading-relaxed text-red-300">{error}</p>}
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 rounded-xl bg-[#e11d48] px-3 py-2.5 text-xs font-extrabold text-white transition hover:bg-[#f43f5e] disabled:opacity-50"
                >
                  {submitting ? 'Enviando...' : 'Enviar link'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowRecoveryForm(false);
                    setMessage('');
                    setError('');
                  }}
                  className="rounded-xl bg-white/[0.07] px-3 py-2.5 text-xs font-bold text-slate-300 transition hover:bg-white/[0.12]"
                >
                  Voltar
                </button>
              </div>
            </form>
          )}
        </section>
      )}
    </div>
  );
}
