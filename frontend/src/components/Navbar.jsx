import React from 'react';
import { Download } from 'lucide-react';

export default function Navbar({ totalGames, canDownload }) {
  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-[#070b14]/90 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <a href="#topo" className="flex items-center gap-3.5">
          <div className="h-10 w-10 rounded-full bg-[#e11d48]/15 border-2 border-[#e11d48] flex items-center justify-center">
            <div className="h-3.5 w-3.5 rounded-full bg-white ring-2 ring-[#070b14]" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <span className="text-xl font-extrabold tracking-tight text-white">
                Poké<span className="text-[#ef4444]">Vault</span>
              </span>
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-white/[0.06] text-slate-300 border border-white/[0.08]">
                GBA • NDS • 3DS
              </span>
            </div>
            <p className="text-xs text-slate-400">Biblioteca & Emulador Multi-Geração</p>
          </div>
        </a>
        <nav className="flex items-center gap-2 sm:gap-5 text-xs font-bold">
          <a href="#funcoes" className="text-slate-300 hover:text-white transition px-2 py-1">Funções</a>
          <a href="#emuladores" className="text-slate-300 hover:text-white transition px-2 py-1">Emuladores</a>
          {canDownload ? (
            <a href="#/downloads" className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#e11d48] hover:bg-[#f43f5e] text-white transition shadow">
              <Download className="w-3.5 h-3.5" />
              Download
            </a>
          ) : (
            <a href="#jogos" className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#e11d48] hover:bg-[#f43f5e] text-white transition shadow">
              <Download className="w-3.5 h-3.5" />
              Jogos ({totalGames})
            </a>
          )}
        </nav>
      </div>
    </header>
  );
}
