import React, { useMemo, useState } from 'react';
import { Download, ExternalLink, Plus, RefreshCw } from 'lucide-react';
import { cleanRawName, enrichGame, formatBytes } from '../data/siteContent';
import { getPublicGameUrl } from '../lib/supabase';

export default function GamesDownloadSection({ games, setGames, loading, onRefresh }) {
  const [consoleFilter, setConsoleFilter] = useState('TODOS');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newFileName, setNewFileName] = useState('');
  const [newConsole, setNewConsole] = useState('GBA');
  const [newDownloadUrl, setNewDownloadUrl] = useState('');
  const [newSizeMb, setNewSizeMb] = useState('');

  const filteredGames = useMemo(() => {
    if (consoleFilter === 'TODOS') return games;
    return games.filter((game) => game.consoleTag === consoleFilter);
  }, [games, consoleFilter]);

  function handleAddGame(event) {
    event.preventDefault();
    const file = newFileName.trim();
    if (!file) return;
    const mb = parseFloat(newSizeMb);
    const size = Number.isFinite(mb) && mb > 0 ? Math.round(mb * 1024 * 1024) : 0;
    const created = enrichGame(
      {
        id: `custom-${Date.now()}`,
        name: file,
        title: newTitle.trim() || cleanRawName(file),
        consoleTag: newConsole,
        size,
        customUrl: newDownloadUrl.trim() || null,
      },
      games.length
    );
    setGames((previous) => [created, ...previous]);
    setNewTitle('');
    setNewFileName('');
    setNewDownloadUrl('');
    setNewSizeMb('');
    setShowAddForm(false);
  }

  return (
    <section id="jogos" className="space-y-6 scroll-mt-24">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#f43f5e]">CATÁLOGO OFICIAL • DOWNLOAD DIRETO</p>
          <h2 className="text-3xl font-extrabold tracking-tight text-white mt-1">Jogos Disponíveis para Download</h2>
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
          <button
            type="button"
            onClick={() => setShowAddForm((previous) => !previous)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-200 text-slate-950 font-bold text-xs transition cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            Disponibilizar Jogo
          </button>
        </div>
      </div>

      {showAddForm && (
        <form onSubmit={handleAddGame} className="rounded-2xl bg-[#0b101d] border border-white/[0.09] p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <input
            type="text"
            required
            value={newFileName}
            onChange={(event) => setNewFileName(event.target.value)}
            placeholder="Arquivo (ex.: Pokemon_Crystal.zip)"
            className="rounded-xl bg-[#070b14] border border-white/[0.1] px-3.5 py-2.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#e11d48]"
          />
          <input
            type="text"
            value={newTitle}
            onChange={(event) => setNewTitle(event.target.value)}
            placeholder="Nome do jogo (opcional)"
            className="rounded-xl bg-[#070b14] border border-white/[0.1] px-3.5 py-2.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#e11d48]"
          />
          <select
            value={newConsole}
            onChange={(event) => setNewConsole(event.target.value)}
            className="rounded-xl bg-[#070b14] border border-white/[0.1] px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#e11d48]"
          >
            <option value="GBA">GBA</option>
            <option value="NDS">NDS</option>
            <option value="3DS">3DS</option>
          </select>
          <input
            type="url"
            value={newDownloadUrl}
            onChange={(event) => setNewDownloadUrl(event.target.value)}
            placeholder="Link externo (opcional)"
            className="rounded-xl bg-[#070b14] border border-white/[0.1] px-3.5 py-2.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#e11d48]"
          />
          <div className="flex gap-2">
            <input
              type="number"
              step="0.1"
              min="0"
              value={newSizeMb}
              onChange={(event) => setNewSizeMb(event.target.value)}
              placeholder="MB"
              className="w-24 rounded-xl bg-[#070b14] border border-white/[0.1] px-3 py-2.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#e11d48]"
            />
            <button type="submit" className="flex-1 rounded-xl bg-[#e11d48] hover:bg-[#f43f5e] text-white font-bold text-xs px-4 py-2.5 transition cursor-pointer">
              Adicionar
            </button>
          </div>
        </form>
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
            const downloadHref = game.customUrl || getPublicGameUrl(game.name);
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
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono text-slate-500 truncate">{game.name}</span>
                    <a
                      href={downloadHref}
                      download={game.name}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#e11d48] hover:bg-[#f43f5e] text-white font-bold text-xs shrink-0 transition"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Baixar
                      <ExternalLink className="w-3 h-3 opacity-75" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
