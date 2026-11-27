import React, { useMemo, useState } from 'react';
import { Download, ExternalLink, RefreshCw } from 'lucide-react';
import { formatBytes } from '../data/siteContent';
import { createGameDownloadUrl } from '../lib/accessControl';

export default function GamesDownloadSection({
  games,
  loading,
  onRefresh,
  downloadable = false,
}) {
  const [consoleFilter, setConsoleFilter] = useState('TODOS');
  const [downloadingGameId, setDownloadingGameId] = useState(null);
  const [downloadError, setDownloadError] = useState('');

  const filteredGames = useMemo(() => {
    if (consoleFilter === 'TODOS') return games;
    return games.filter((game) => game.consoleTag === consoleFilter);
  }, [games, consoleFilter]);

  async function handleDownload(game) {
    setDownloadError('');
    setDownloadingGameId(game.id);
    try {
      const downloadUrl = await createGameDownloadUrl(game.caminhoStorage || `games/${game.name}`);
      window.location.assign(downloadUrl);
    } catch (error) {
      setDownloadError(error?.message || 'Não foi possível iniciar o download.');
      setDownloadingGameId(null);
    }
  }

  return (
    <section id="jogos" className="space-y-6 scroll-mt-24">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#f43f5e]">
            {downloadable ? 'CATÁLOGO OFICIAL • DOWNLOAD PARA MEMBROS' : 'CATÁLOGO OFICIAL • BIBLIOTECA'}
          </p>
          <h2 className="text-3xl font-extrabold tracking-tight text-white mt-1">
            {downloadable ? 'Jogos para baixar' : 'Catálogo de jogos'}
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center rounded-full bg-[#0d1322] p-1 border border-white/[0.08]">
            {['TODOS', 'GBA', 'NDS', '3DS'].map((tab) => {
              const active = consoleFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setConsoleFilter(tab)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                    active ? 'bg-[#e11d48] text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            title="Atualizar catálogo"
            className="p-2.5 rounded-xl bg-[#0d1322] hover:bg-white/[0.08] border border-white/[0.08] text-slate-300 disabled:opacity-40 transition cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {downloadError && (
        <p role="alert" className="rounded-xl border border-red-500/30 bg-red-950/40 px-4 py-3 text-xs text-red-200">
          {downloadError}
        </p>
      )}

      {loading ? (
        <div className="rounded-3xl bg-[#0b101d] border border-white/[0.07] p-12 text-center text-sm text-slate-400">
          Carregando jogos do repositório...
        </div>
      ) : filteredGames.length === 0 ? (
        <div className="rounded-3xl bg-[#0b101d] border border-white/[0.07] p-12 text-center text-sm text-slate-400">
          Nenhum jogo encontrado para {consoleFilter}.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredGames.map((game) => {
            return (
              <article key={game.id} className="rounded-[24px] p-2 bg-[#111726] border border-white/[0.1] flex flex-col justify-between gap-4">
                <div className={`relative h-52 rounded-[18px] bg-gradient-to-br ${game.gradient} p-5 flex flex-col justify-between overflow-hidden text-white`}>
                  <div className="pointer-events-none absolute -right-10 -bottom-10 w-40 h-40 rounded-full border-[14px] border-white/[0.12]" />
                  <div className="relative z-10 flex items-center justify-between text-[11px] font-extrabold">
                    <span className="px-2.5 py-1 rounded-lg bg-black/35">{game.consoleTag}</span>
                    <span className="px-2.5 py-1 rounded-lg bg-black/25">{game.year}</span>
                  </div>
                  <div className="relative z-10 text-center space-y-1 my-auto">
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/15 text-[10px] font-bold tracking-[0.15em] uppercase">✦ {game.mascots}</span>
                    <h3 className="text-2xl font-black tracking-tight leading-tight">{game.title}</h3>
                    <p className="text-[11px] text-white/85">{game.subtitle}</p>
                  </div>
                  <div className="relative z-10 pt-2.5 border-t border-white/20 flex items-center justify-between text-[11px] font-semibold">
                    <span>REGIÃO: {game.region}</span>
                    <span>{formatBytes(game.size)}</span>
                  </div>
                </div>
                <div className="px-2 pb-2 space-y-3">
                  <p className="text-xs text-slate-400 line-clamp-2">{game.description}</p>
                  {downloadable && (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-mono text-slate-500 truncate">{game.name}</span>
                      <button
                        type="button"
                        onClick={() => handleDownload(game)}
                        disabled={downloadingGameId === game.id}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#e11d48] hover:bg-[#f43f5e] text-white font-bold text-xs shrink-0 transition disabled:opacity-50"
                      >
                        <Download className="w-3.5 h-3.5" />
                        {downloadingGameId === game.id ? 'Preparando...' : 'Baixar'}
                        <ExternalLink className="w-3 h-3 opacity-75" />
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
