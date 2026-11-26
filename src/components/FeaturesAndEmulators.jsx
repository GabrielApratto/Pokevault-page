import React from 'react';
import { CloudDownload, Cpu, HardDrive, Layers, Save } from 'lucide-react';
import { APP_FEATURES, EMULATORS_LIST } from '../data/siteContent';

const FEATURE_ICONS = {
  vault: CloudDownload,
  offline: HardDrive,
  saves: Save,
  multi: Layers,
};

export default function FeaturesAndEmulators() {
  return (
    <div className="space-y-12">
      <section id="funcoes" className="space-y-5 scroll-mt-24">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#f43f5e]">FUNCIONALIDADES DO APP</p>
          <h2 className="text-3xl font-extrabold tracking-tight text-white mt-1">O que você encontra no PokéVault</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {APP_FEATURES.map((feat) => {
            const Icon = FEATURE_ICONS[feat.id] || CloudDownload;
            return (
              <div key={feat.id} className="rounded-2xl bg-[#0b101d] border border-white/[0.08] p-5 space-y-3">
                <div className="h-10 w-10 rounded-xl bg-[#e11d48]/15 border border-[#e11d48]/30 flex items-center justify-center text-[#f43f5e]">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-white text-base">{feat.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{feat.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section id="emuladores" className="space-y-5 scroll-mt-24">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#f43f5e]">EMULADORES PRESENTES</p>
          <h2 className="text-3xl font-extrabold tracking-tight text-white mt-1">Núcleos e Plataformas Suportadas</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {EMULATORS_LIST.map((emu) => (
            <div key={emu.name} className="rounded-2xl bg-[#0b101d] border border-white/[0.08] p-6 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border ${emu.badgeClass}`}>{emu.badge}</span>
                <Cpu className="w-4 h-4 text-slate-500" />
              </div>
              <h3 className="text-xl font-extrabold text-white">{emu.name}</h3>
              <p className="text-xs font-mono text-slate-300">{emu.platforms}</p>
              <p className="text-xs text-slate-400 leading-relaxed">{emu.description}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
