import React from 'react';
import { Download, Sparkles } from 'lucide-react';

export default function HeroShowcase({ totalGames }) {
  return (
    <section id="topo" className="rounded-3xl bg-[#0b101d] border border-white/[0.08] p-7 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
      <div className="space-y-4 max-w-2xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#e11d48]/15 border border-[#e11d48]/30 text-[11px] font-bold uppercase tracking-[0.16em] text-[#fda4af]">
          <Sparkles className="w-3.5 h-3.5" />
          COLEÇÃO OFICIAL • MULTI-GERAÇÃO
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.12]">
          Sua Jornada Pokémon em um só lugar
        </h1>
        <p className="text-sm sm:text-base text-slate-400 leading-relaxed">
          O <strong className="text-white">PokéVault</strong> reúne emulação rápida, biblioteca organizada e download direto das ROMs para{' '}
          <strong className="text-white">GBA</strong>, <strong className="text-white">NDS</strong> e{' '}
          <strong className="text-white">3DS</strong> com visual moderno e Save States instantâneos.
        </p>
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <a href="#jogos" className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#e11d48] hover:bg-[#f43f5e] text-white font-bold text-sm transition shadow-lg shadow-rose-950/40">
            <Download className="w-4 h-4" />
            Baixar Jogos ({totalGames})
          </a>
          <a href="#emuladores" className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.1] text-white font-bold text-sm transition">
            Conhecer Emuladores
          </a>
        </div>
      </div>
      <div className="w-full lg:w-72 shrink-0 rounded-[26px] p-2 bg-[#161c2e] border border-white/[0.18] shadow-[0_24px_70px_-15px_rgba(239,68,68,0.45)]">
        <div className="relative h-72 rounded-[20px] bg-gradient-to-br from-[#ff6a3d] via-[#ef4423] to-[#b91c1c] p-5 flex flex-col justify-between overflow-hidden text-white select-none">
          <div className="pointer-events-none absolute -right-12 -bottom-12 w-48 h-48 rounded-full border-[16px] border-white/[0.12] flex items-center justify-center">
            <div className="w-full h-[12px] bg-white/[0.12]" />
            <div className="absolute w-12 h-12 rounded-full bg-white/[0.12] border-[8px] border-black/15" />
          </div>
          <div className="relative z-10 flex items-center justify-between text-[11px] font-extrabold">
            <span className="px-2.5 py-1 rounded-lg bg-black/35">GBA • NDS • 3DS</span>
            <span className="px-2.5 py-1 rounded-lg bg-black/25">VAULT</span>
          </div>
          <div className="relative z-10 text-center space-y-1.5 my-auto">
            <span className="inline-block px-3 py-0.5 rounded-full bg-white/15 text-[10px] font-bold tracking-[0.16em] uppercase">✦ POKÉVAULT APP</span>
            <h2 className="text-3xl font-black tracking-tight leading-none">PokéVault</h2>
            <p className="text-xs text-white/85">Biblioteca & Emulador</p>
          </div>
          <div className="relative z-10 pt-3 border-t border-white/20 flex items-center justify-between text-[11px] font-semibold">
            <span>REGIÕES: TODAS</span>
            <span>{totalGames} ROMs</span>
          </div>
        </div>
      </div>
    </section>
  );
}
