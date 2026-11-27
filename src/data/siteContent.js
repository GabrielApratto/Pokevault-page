export const PRESET_GAMES = [
  {
    match: ['firered', 'fire red'],
    title: 'Pokémon FireRed',
    subtitle: 'Kanto Remake • Gen III',
    consoleTag: 'GBA',
    year: '2004',
    mascots: 'CHARIZARD',
    region: 'KANTO',
    description: 'Retorne à clássica região de Kanto com gráficos aprimorados, Sevii Islands e suporte a Save States instantâneos.',
    gradient: 'from-[#ff6a3d] via-[#ef4423] to-[#b91c1c]',
    glow: 'shadow-[0_24px_70px_-15px_rgba(239,68,68,0.45)]',
  },
  {
    match: ['emerald'],
    title: 'Pokémon Emerald',
    subtitle: 'Hoenn Definitive • Gen III',
    consoleTag: 'GBA',
    year: '2004',
    mascots: 'RAYQUAZA',
    region: 'HOENN',
    description: 'A edição definitiva de Hoenn com a Battle Frontier completa, rivalidades intensas e trilha sonora marcante.',
    gradient: 'from-[#22c58b] via-[#0f9b6e] to-[#065f46]',
    glow: 'shadow-[0_24px_70px_-15px_rgba(16,185,129,0.35)]',
  },
  {
    match: ['platinum'],
    title: 'Pokémon Platinum',
    subtitle: 'Sinnoh Distortion • Gen IV',
    consoleTag: 'NDS',
    year: '2008',
    mascots: 'GIRATINA',
    region: 'SINNOH',
    description: 'Explore Sinnoh e o Distortion World na versão aprimorada da quarta geração com história expandida.',
    gradient: 'from-[#64748b] via-[#475569] to-[#1e293b]',
    glow: 'shadow-[0_24px_70px_-15px_rgba(100,116,139,0.35)]',
  },
  {
    match: ['sun'],
    title: 'Pokémon Sun',
    subtitle: 'Alola Island Challenge • Gen VII',
    consoleTag: '3DS',
    year: '2016',
    mascots: 'SOLGALEO',
    region: 'ALOLA',
    description: 'Encare o Island Challenge tropical de Alola ao lado de Solgaleo, Z-Moves e formas regionais.',
    gradient: 'from-[#d97706] via-[#b45309] to-[#78350f]',
    glow: 'shadow-[0_24px_70px_-15px_rgba(217,119,6,0.35)]',
  },
];

export const EMULATORS_LIST = [
  {
    name: 'mGBA (WASM)',
    platforms: 'GBA • GBC • GB',
    badge: 'Núcleo Principal',
    badgeClass: 'bg-rose-500/15 text-rose-300 border-rose-500/35',
    description: 'Alta precisão para jogos de Game Boy Advance, Color e Clássico, com saves locais e desempenho fluido.',
  },
  {
    name: 'Nintendo DS Core',
    platforms: 'NDS (.nds / .zip / .7z)',
    badge: '4ª e 5ª Geração',
    badgeClass: 'bg-sky-500/15 text-sky-300 border-sky-500/35',
    description: 'Suporte dedicado aos clássicos de duas telas com organização integrada no mesmo catálogo.',
  },
  {
    name: 'Nintendo 3DS Vault',
    platforms: '3DS (.3ds / .cci)',
    badge: 'Geração Alola',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/35',
    description: 'Biblioteca unificada para títulos portáteis modernos com filtros rápidos por geração.',
  },
];

export const APP_FEATURES = [
  { id: 'vault', title: 'Catálogo em Nuvem', description: 'Sincronização direta com o repositório de ROMs para listar e baixar jogos com um clique.' },
  { id: 'offline', title: 'Biblioteca Local', description: 'Salva os jogos no computador para jogar offline a qualquer momento sem depender de navegador.' },
  { id: 'saves', title: 'Save States & Progresso', description: 'Salve e retome sua jornada exatamente de onde parou com gerenciamento rápido.' },
  { id: 'multi', title: 'Interface Multi-Geração', description: 'Visual unificado estilo coleção para navegar entre GBA, NDS e 3DS.' },
];

export function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return 'Tamanho N/D';
  const mb = bytes / (1024 * 1024);
  if (bytes < 1024) return `${bytes} bytes`;
  if (mb < 1) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${mb.toFixed(1)} MB`;
}

export function detectConsole(fileName = '') {
  const lower = fileName.toLowerCase();
  if (lower.includes('sun') || lower.includes('moon') || lower.endsWith('.3ds') || lower.endsWith('.cci')) return '3DS';
  if (lower.includes('platinum') || lower.includes('diamond') || lower.includes('pearl') || lower.endsWith('.nds')) return 'NDS';
  return 'GBA';
}

export function cleanRawName(fileName = '') {
  return fileName
    .replace(/\.[^/.]+$/, '')
    .replace(/^\d+\s*-\s*/, '')
    .replace(/\[[^\]]*\]/g, '')
    .replace(/[()[\]]/g, '')
    .replace(/[_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function enrichGame(rawFile, index) {
  const lower = (rawFile.name || '').toLowerCase();
  const preset = PRESET_GAMES.find((item) => item.match.some((key) => lower.includes(key)));
  const consoleTag = rawFile.consoleTag || preset?.consoleTag || detectConsole(rawFile.name);
  const fallbackGradients = [
    'from-[#3b82f6] via-[#2563eb] to-[#1d4ed8]',
    'from-[#a855f7] via-[#7e22ce] to-[#581c87]',
    'from-[#ec4899] via-[#db2777] to-[#9d174d]',
  ];
  return {
    ...rawFile,
    id: rawFile.id || rawFile.name,
    name: rawFile.name,
    customUrl: rawFile.customUrl || null,
    size: rawFile.metadata?.size ?? rawFile.size ?? 0,
    title: rawFile.title || preset?.title || cleanRawName(rawFile.name) || `Jogo #${index + 1}`,
    subtitle: preset?.subtitle || `Disponível para Download • ${consoleTag}`,
    consoleTag,
    year: preset?.year || '2026',
    mascots: preset?.mascots || consoleTag,
    region: preset?.region || 'VAULT',
    description: rawFile.description || preset?.description || 'Arquivo disponível para download direto no catálogo oficial do PokéVault.',
    gradient: preset?.gradient || fallbackGradients[index % fallbackGradients.length],
    glow: preset?.glow || 'shadow-[0_24px_70px_-15px_rgba(59,130,246,0.35)]',
  };
}
