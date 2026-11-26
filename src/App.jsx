import React, { useEffect, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { BUCKET_NAME, REMOTE_FOLDER, supabase } from './lib/supabase';
import { enrichGame } from './data/siteContent';
import Navbar from './components/Navbar';
import HeroShowcase from './components/HeroShowcase';
import FeaturesAndEmulators from './components/FeaturesAndEmulators';
import GamesDownloadSection from './components/GamesDownloadSection';

export default function App() {
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function fetchGames() {
    setLoading(true);
    setError('');
    try {
      const { data, error: listError } = await supabase.storage
        .from(BUCKET_NAME)
        .list(REMOTE_FOLDER, {
          limit: 100,
          offset: 0,
          sortBy: { column: 'name', order: 'asc' },
        });
      if (listError) throw new Error(listError.message);
      const validFiles = (data || []).filter(
        (item) => item?.name && !item.name.endsWith('/') && !item.name.startsWith('.')
      );
      setGames(validFiles.map((file, index) => enrichGame(file, index)));
    } catch (err) {
      setError(err?.message || 'Não foi possível carregar a lista de jogos.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchGames();
  }, []);

  return (
    <div className="min-h-screen text-slate-100 flex flex-col">
      <Navbar totalGames={games.length} />
      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-8 space-y-12">
        {error && (
          <div className="flex items-start gap-3 p-4 rounded-2xl bg-red-950/60 border border-red-500/35 text-red-200 text-sm">
            <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
        <HeroShowcase totalGames={games.length} />
        <FeaturesAndEmulators />
        <GamesDownloadSection
          games={games}
          setGames={setGames}
          loading={loading}
          onRefresh={fetchGames}
        />
      </main>
      <footer className="border-t border-white/[0.06] py-6 text-center text-xs text-slate-500">
        PokéVault • Biblioteca & Emulador Multi-Geração
      </footer>
    </div>
  );
}
