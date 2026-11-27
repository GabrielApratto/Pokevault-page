import React from 'react';
import { AppWindow, Download } from 'lucide-react';
import GamesDownloadSection from './GamesDownloadSection';

export default function DownloadsPage({ games, loading, onRefresh }) {
  return (
    <div className="space-y-12">
      <section className="space-y-6">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#f43f5e]">
            ÁREA DE DOWNLOADS
          </p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-white">
            Baixe o PokéVault
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            O aplicativo e os jogos disponíveis para sua conta ficam nesta página.
          </p>
        </div>

        <article className="rounded-3xl border border-white/[0.08] bg-[#0b101d] p-6 sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <div className="rounded-2xl border border-[#e11d48]/25 bg-[#e11d48]/10 p-3 text-[#fda4af]">
                <AppWindow className="h-6 w-6" />
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#fda4af]">
                  Aplicativo
                </p>
                <h2 className="mt-1 text-xl font-extrabold text-white">PokéVault para computador</h2>
                <p className="mt-2 max-w-2xl text-sm text-slate-400">
                  O instalador será disponibilizado aqui assim que o arquivo do app for publicado.
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white/[0.07] px-5 py-3 text-sm font-bold text-slate-400"
            >
              <Download className="h-4 w-4" />
              App em breve
            </button>
          </div>
        </article>
      </section>

      <GamesDownloadSection
        games={games}
        loading={loading}
        onRefresh={onRefresh}
        downloadable
      />
    </div>
  );
}
