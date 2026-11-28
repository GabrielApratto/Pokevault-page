import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { supabase } from './lib/supabase';
import { enrichGame } from './data/siteContent';
import {
  createPaymentPreference,
  fetchCatalogFromDb,
  fetchUserAccess,
  signInWithEmail,
  signInWithGoogle,
  signOutUser,
  sendPasswordRecoveryEmail,
  signUpWithEmail,
  updateUserPassword,
} from './lib/accessControl';
import Navbar from './components/Navbar';
import HeroShowcase from './components/HeroShowcase';
import FeaturesAndEmulators from './components/FeaturesAndEmulators';
import AuthGateCard from './components/AuthGateCard';
import GamesDownloadSection from './components/GamesDownloadSection';
import DownloadsPage from './components/DownloadsPage';
import PasswordRecoveryCard from './components/PasswordRecoveryCard';

export default function App() {
  const [downloadsPage, setDownloadsPage] = useState(window.location.hash === '#/downloads');
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [passwordRecovery, setPasswordRecovery] = useState(
    window.location.hash === '#/reset-password',
  );
  const [podeAcessarApp, setPodeAcessarApp] = useState(false);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const accessRequestId = useRef(0);

  useEffect(() => {
    function syncPageWithHash() {
      setDownloadsPage(window.location.hash === '#/downloads');
      setPasswordRecovery(window.location.hash === '#/reset-password');
    }

    window.addEventListener('hashchange', syncPageWithHash);
    return () => window.removeEventListener('hashchange', syncPageWithHash);
  }, []);

  async function loadAccessForUser(userId) {
    const requestId = ++accessRequestId.current;
    if (!userId) {
      setPodeAcessarApp(false);
      return;
    }
    const access = await fetchUserAccess(userId);
    if (requestId === accessRequestId.current) {
      setPodeAcessarApp(access.podeAcessarApp);
    }
  }

  async function fetchGames() {
    setLoading(true);
    setError('');
    try {
      const dbGames = await fetchCatalogFromDb();
      if (dbGames.length > 0) {
        setGames(dbGames.map((row, index) => enrichGame({
          id: row.id,
          dbId: row.id,
          name: (row.caminho_storage || '').split('/').pop() || row.slug,
          caminhoStorage: row.caminho_storage,
          title: row.titulo,
          consoleTag: row.console,
          size: row.tamanho_bytes ?? 0,
          exigePagamento: row.exige_pagamento,
        }, index)));
        return;
      }

      const { data, error: catalogError } = await supabase.functions.invoke('games-catalog');
      if (catalogError) throw new Error(catalogError.message);
      setGames((data?.files || []).map((file, index) => enrichGame({
        id: file.id || file.name,
        dbId: null,
        name: file.name,
        caminhoStorage: file.caminhoStorage,
        size: file.size ?? 0,
        exigePagamento: true,
      }, index)));
    } catch (err) {
      setError(err?.message || 'Não foi possível carregar a lista de jogos.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;

    async function init() {
      try {
        const { data, error: sessionError } = await supabase.auth.getSession();
        if (sessionError) throw new Error(sessionError.message);
        if (!active) return;
        const currentSession = data?.session || null;
        setSession(currentSession);
        await loadAccessForUser(currentSession?.user?.id);
      } catch (err) {
        if (active) setError(err?.message || 'Erro ao verificar sessão.');
      } finally {
        if (active) setAuthLoading(false);
      }
    }

    init();
    fetchGames();

    const { data: listener } = supabase.auth.onAuthStateChange((event, newSession) => {
      if (!active) return;
      if (event === 'PASSWORD_RECOVERY') setPasswordRecovery(true);
      setSession(newSession || null);
      setPodeAcessarApp(false);
      window.setTimeout(() => {
        if (!active) return;
        loadAccessForUser(newSession?.user?.id).catch((err) => {
          setError(err?.message || 'Erro ao atualizar acesso.');
        });
      }, 0);
    });

    return () => {
      active = false;
      accessRequestId.current += 1;
      listener?.subscription?.unsubscribe();
    };
  }, []);

  async function handleLoginGoogle() {
    setError('');
    try {
      await signInWithGoogle();
    } catch (err) {
      setError(err?.message || 'Falha ao iniciar login com Google.');
    }
  }

  async function handleLoginEmail(email, password) {
    setError('');
    try {
      await signInWithEmail(email, password);
    } catch (err) {
      setError(err?.message || 'Falha ao entrar.');
    }
  }

  async function handleSignUpEmail(email, password) {
    setError('');
    try {
      const data = await signUpWithEmail(email, password);
      if (data?.user && !data.session) {
        setError('Cadastro criado. Confirme o e-mail antes de entrar.');
      }
    } catch (err) {
      setError(err?.message || 'Falha ao criar conta.');
    }
  }

  async function handleLogout() {
    setError('');
    try {
      await signOutUser();
    } catch (err) {
      setError(err?.message || 'Falha ao sair.');
    }
  }

  async function handlePurchase() {
    setError('');
    setPaymentLoading(true);
    try {
      const checkoutUrl = await createPaymentPreference();
      window.location.assign(checkoutUrl);
    } catch (err) {
      setError(err?.message || 'Não foi possível iniciar o pagamento.');
      setPaymentLoading(false);
    }
  }

  async function handleRefreshAccess() {
    setError('');
    try {
      await loadAccessForUser(session?.user?.id);
    } catch (err) {
      setError(err?.message || 'Não foi possível verificar o pagamento.');
    }
  }

  useEffect(() => {
    const paymentStatus = new URLSearchParams(window.location.search).get('pagamento');
    if (
      !session
      || podeAcessarApp
      || (paymentStatus !== 'sucesso' && paymentStatus !== 'pendente')
    ) {
      return undefined;
    }

    const intervalId = window.setInterval(() => {
      loadAccessForUser(session.user.id).catch((err) => {
        setError(err?.message || 'Não foi possível atualizar o acesso.');
      });
    }, 4000);
    const timeoutId = window.setTimeout(() => window.clearInterval(intervalId), 120000);
    return () => {
      window.clearInterval(intervalId);
      window.clearTimeout(timeoutId);
    };
  }, [session, podeAcessarApp]);

  if (passwordRecovery) {
    return (
      <main className="flex min-h-screen items-center justify-center px-6 py-12">
        <PasswordRecoveryCard
          onUpdatePassword={updateUserPassword}
          onFinish={() => {
            setPasswordRecovery(false);
            window.location.hash = '#topo';
          }}
        />
      </main>
    );
  }

  return (
    <div className="min-h-screen text-slate-100 flex flex-col">
      <Navbar
        totalGames={games.length}
        canDownload={Boolean(session && podeAcessarApp)}
        session={session}
        podeAcessarApp={podeAcessarApp}
        onForgotPassword={sendPasswordRecoveryEmail}
      />
      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-8 space-y-12">
        {error && (
          <div className="flex items-start gap-3 p-4 rounded-2xl bg-red-950/60 border border-red-500/35 text-red-200 text-sm">
            <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
        {downloadsPage ? (
          session && podeAcessarApp ? (
            <DownloadsPage games={games} loading={loading} onRefresh={fetchGames} />
          ) : (
            <section className="rounded-3xl border border-amber-500/30 bg-[#140d14] p-8 text-center">
              <h1 className="text-xl font-extrabold text-white">Downloads disponíveis após a validação do pagamento</h1>
              <p className="mt-2 text-sm text-slate-400">
                Entre na sua conta e confirme o pagamento para acessar o aplicativo e os jogos.
              </p>
              <a href="#topo" className="mt-5 inline-flex rounded-xl bg-[#e11d48] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#f43f5e]">
                Voltar ao início
              </a>
            </section>
          )
        ) : (
          <>
            <AuthGateCard
              session={session}
              podeAcessarApp={podeAcessarApp}
              authLoading={authLoading}
              paymentLoading={paymentLoading}
              onLoginGoogle={handleLoginGoogle}
              onLoginEmail={handleLoginEmail}
              onForgotPassword={sendPasswordRecoveryEmail}
              onSignUpEmail={handleSignUpEmail}
              onLogout={handleLogout}
              onPurchase={handlePurchase}
              onRefreshAccess={handleRefreshAccess}
            />
            <HeroShowcase totalGames={games.length} />
            <FeaturesAndEmulators />
            <GamesDownloadSection
              games={games}
              loading={loading}
              onRefresh={fetchGames}
            />
          </>
        )}
      </main>
      <footer className="border-t border-white/[0.06] py-6 text-center text-xs text-slate-500">
        PokéVault • Biblioteca & Emulador Multi-Geração
      </footer>
    </div>
  );
}
