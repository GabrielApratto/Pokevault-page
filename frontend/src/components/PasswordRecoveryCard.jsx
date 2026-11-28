import React, { useEffect, useState } from 'react';
import { KeyRound } from 'lucide-react';

export default function PasswordRecoveryCard({ onUpdatePassword, onFinish }) {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!completed) return undefined;
    const timeoutId = window.setTimeout(onFinish, 1500);
    return () => window.clearTimeout(timeoutId);
  }, [completed, onFinish]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    if (password !== confirmPassword) {
      setError('As senhas não coincidem.');
      return;
    }

    setSubmitting(true);
    try {
      await onUpdatePassword(password);
      setCompleted(true);
    } catch (updateError) {
      setError(updateError?.message || 'Não foi possível atualizar sua senha.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="mx-auto w-full max-w-lg rounded-3xl border border-white/[0.08] bg-[#0b101d] p-6 sm:p-8">
      <div className="mb-5 inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#f43f5e]">
        <KeyRound className="h-4 w-4" />
        Recuperação de senha
      </div>
      {completed ? (
        <div>
          <h1 className="text-xl font-extrabold text-white">Senha atualizada</h1>
          <p className="mt-2 text-sm text-slate-400">Sua senha foi alterada. Agora você já pode continuar usando sua conta.</p>
          <button
            type="button"
            onClick={onFinish}
            className="mt-5 rounded-xl bg-[#e11d48] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#f43f5e]"
          >
            Voltar à plataforma
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <h1 className="text-xl font-extrabold text-white">Defina uma nova senha</h1>
            <p className="mt-2 text-sm text-slate-400">Escolha uma senha com pelo menos 6 caracteres.</p>
          </div>
          <input
            type="password"
            required
            minLength={6}
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Nova senha"
            className="w-full rounded-xl border border-white/[0.1] bg-[#070b14] px-3.5 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#e11d48] focus:outline-none"
          />
          <input
            type="password"
            required
            minLength={6}
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            placeholder="Confirme a nova senha"
            className="w-full rounded-xl border border-white/[0.1] bg-[#070b14] px-3.5 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#e11d48] focus:outline-none"
          />
          {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-[#e11d48] px-5 py-3 text-sm font-extrabold text-white transition hover:bg-[#f43f5e] disabled:opacity-50"
          >
            {submitting ? 'Salvando...' : 'Atualizar senha'}
          </button>
        </form>
      )}
    </section>
  );
}
