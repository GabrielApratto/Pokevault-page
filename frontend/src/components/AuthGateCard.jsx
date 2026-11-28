import React, { useState } from 'react';
import { Lock, LogIn, LogOut, RefreshCw, ShieldAlert, UserPlus } from 'lucide-react';

export default function AuthGateCard({
  session,
  podeAcessarApp,
  authLoading,
  paymentLoading,
  onLoginGoogle,
  onLoginEmail,
  onForgotPassword,
  onSignUpEmail,
  onLogout,
  onPurchase,
  onRefreshAccess,
}) {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [recoveryMessage, setRecoveryMessage] = useState('');
  const [recoveryError, setRecoveryError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setRecoveryMessage('');
    setRecoveryError('');
    try {
      if (mode === 'login') {
        await onLoginEmail(email, password);
      } else if (mode === 'signup') {
        await onSignUpEmail(email, password);
      } else {
        await onForgotPassword(email);
        setRecoveryMessage('Se este e-mail estiver cadastrado, você receberá um link para redefinir sua senha.');
      }
    } catch (error) {
      if (mode === 'recovery') {
        setRecoveryError(error?.message || 'Não foi possível enviar o link de recuperação.');
      } else {
        throw error;
      }
    } finally {
      setSubmitting(false);
      setPassword('');
    }
  }

  if (authLoading) {
    return (
      <div className="rounded-3xl bg-[#0b101d] border border-white/[0.08] p-6 text-sm text-slate-400">
        Verificando sessão e status de pagamento...
      </div>
    );
  }

  if (!session) {
    return (
      <div id="acesso" className="rounded-3xl bg-[#0b101d] border border-white/[0.08] p-6 space-y-5">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#f43f5e]">
            <Lock className="w-3.5 h-3.5" />
            Acesso Restrito
          </div>
          <h3 className="text-lg font-extrabold text-white">
            {mode === 'recovery'
              ? 'Recupere o acesso à sua conta'
              : 'Entre ou cadastre-se para verificar seu acesso'}
          </h3>
          <p className="text-xs text-slate-400">
            O acesso ao app do emulador e aos jogos requer pagamento confirmado.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-stretch gap-5">
          <form onSubmit={handleSubmit} className="space-y-3">
            {mode !== 'recovery' && (
              <div className="inline-flex rounded-xl bg-white/[0.06] p-1">
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${mode === 'login' ? 'bg-[#e11d48] text-white' : 'text-slate-400 hover:text-white'}`}
                >
                  Entrar
                </button>
                <button
                  type="button"
                  onClick={() => setMode('signup')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${mode === 'signup' ? 'bg-[#e11d48] text-white' : 'text-slate-400 hover:text-white'}`}
                >
                  Cadastrar
                </button>
              </div>
            )}

            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="E-mail"
              autoComplete="email"
              className="w-full rounded-xl bg-[#070b14] border border-white/[0.1] px-3.5 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#e11d48]"
            />
            {mode !== 'recovery' && (
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Senha"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                className="w-full rounded-xl bg-[#070b14] border border-white/[0.1] px-3.5 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#e11d48]"
              />
            )}
            {recoveryMessage && (
              <p role="status" className="text-xs leading-relaxed text-emerald-300">{recoveryMessage}</p>
            )}
            {recoveryError && (
              <p role="alert" className="text-xs leading-relaxed text-red-300">{recoveryError}</p>
            )}
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#e11d48] hover:bg-[#f43f5e] text-white font-extrabold text-xs disabled:opacity-50 transition cursor-pointer"
            >
              {mode === 'login' ? <LogIn className="w-4 h-4" /> : mode === 'signup' ? <UserPlus className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
              {submitting
                ? 'Processando...'
                : mode === 'login' ? 'Entrar com e-mail' : mode === 'signup' ? 'Criar conta' : 'Enviar link de recuperação'}
            </button>
            {mode === 'login' && (
              <button
                type="button"
                onClick={() => {
                  setMode('recovery');
                  setRecoveryMessage('');
                  setRecoveryError('');
                }}
                className="text-xs font-semibold text-[#fda4af] transition hover:text-white"
              >
                Esqueci minha senha
              </button>
            )}
            {mode === 'recovery' && (
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setRecoveryMessage('');
                  setRecoveryError('');
                }}
                className="text-xs font-semibold text-slate-300 transition hover:text-white"
              >
                Voltar para entrar
              </button>
            )}
          </form>

          {mode !== 'recovery' && (
            <div className="hidden md:flex items-center">
              <span className="h-full w-px bg-white/[0.08]" />
            </div>
          )}

          {mode !== 'recovery' && <div className="flex md:items-center">
            <button
              type="button"
              onClick={onLoginGoogle}
              className="inline-flex w-full md:w-auto items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-white hover:bg-slate-200 text-slate-950 font-extrabold text-xs transition cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              Entrar com Google
            </button>
          </div>}
        </div>
      </div>
    );
  }

  if (!podeAcessarApp) {
    return (
      <div id="acesso" className="rounded-3xl bg-[#140d14] border border-amber-500/35 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-300">
            <ShieldAlert className="w-4 h-4" />
            Pagamento Pendente
          </div>
          <h3 className="text-lg font-extrabold text-white">
            Conta conectada ({session.user.email}), mas sem acesso ativo
          </h3>
          <p className="text-xs text-slate-400">
            Faça o pagamento seguro de R$ 12,99. O acesso aos jogos é liberado automaticamente quando o Mercado Pago confirmar.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onPurchase}
            disabled={paymentLoading}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#e11d48] hover:bg-[#f43f5e] text-white font-bold text-xs disabled:opacity-50 transition cursor-pointer"
          >
            {paymentLoading ? 'Abrindo pagamento...' : 'Pagar R$ 12,99'}
          </button>
          <button
            type="button"
            onClick={onRefreshAccess}
            className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-white/[0.07] hover:bg-white/[0.12] text-slate-200 font-bold text-xs transition cursor-pointer"
            title="Verificar confirmação do pagamento"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Já paguei
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-white/[0.07] hover:bg-white/[0.12] text-white font-bold text-xs shrink-0 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Sair
          </button>
        </div>
      </div>
    );
  }

  return (
    <div id="acesso" className="rounded-2xl bg-[#0b1817] border border-emerald-500/30 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
      <div className="text-emerald-200">
        Conectado como <strong className="text-white">{session.user.email}</strong>{' '}
        • <span className="font-bold text-emerald-400">Acesso liberado</span>
      </div>
      <button
        type="button"
        onClick={onLogout}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-slate-200 font-bold transition cursor-pointer"
      >
        <LogOut className="w-3.5 h-3.5" />
        Sair
      </button>
    </div>
  );
}
