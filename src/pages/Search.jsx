import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { deezerApi } from '../api/deezer';
import { usePlayer } from '../context/PlayerContext';
import AnimatedTitle from '../components/ui/AnimatedTitle';
import { useI18n } from '../context/I18nContext';

export default function Search() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const query = searchParams.get('q');
  
  const [results, setResults] = useState({ tracks: [], artists: [] });
  const [inputValue, setInputValue] = useState(query || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { playTrack, currentTrack, isPlaying, toggleLike, isLiked } = usePlayer();
  const { t } = useI18n();

  useEffect(() => {
    setInputValue(query || '');
  }, [query]);

  const submitSearch = (e) => {
    e.preventDefault();
    const cleanQuery = inputValue.trim();
    if (cleanQuery) navigate(`/search?q=${encodeURIComponent(cleanQuery)}`);
  };

  useEffect(() => {
    if (!query) return;

    const fetchResults = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await deezerApi.search(query);
        // Deezer search endpoint returns an array of tracks, which includes album and artist objects
        // We will extract unique artists from the track results as a simple approximation for artists
        const tracks = data.data || [];
        
        const uniqueArtists = [];
        const artistIds = new Set();
        
        tracks.forEach(track => {
          if (!artistIds.has(track.artist.id)) {
            artistIds.add(track.artist.id);
            uniqueArtists.push(track.artist);
          }
        });

        setResults({
          tracks: tracks.slice(0, 30),
          artists: uniqueArtists.slice(0, 5)
        });
      } catch (err) {
        console.error("Search error:", err);
        setError("Failed to load search results.");
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [query]);

  if (!query) {
    return (
      <div className="py-xl px-margin-mobile md:px-margin-desktop min-h-[70vh] flex flex-col items-center justify-center text-center">
        <AnimatedTitle align="center" eyebrow="Search" className="mb-8" accent="from-white via-cyan-200 to-purple-300">
          {t('findYourFrequency')}
        </AnimatedTitle>
        <form onSubmit={submitSearch} className="w-full max-w-xl relative">
          <span className="material-symbols-outlined absolute left-5 top-1/2 -translate-y-1/2 text-gray-400">search</span>
          <input
            autoFocus
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={t('searchInputPlaceholder')}
            className="w-full rounded-full bg-white/10 border border-white/10 px-14 py-4 text-white placeholder:text-gray-500 focus:outline-none focus:border-cyan-300/60 focus:bg-white/15 transition-all"
          />
          <button className="absolute right-2 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-cyan-300 text-black flex items-center justify-center active:scale-95 transition-transform">
            <span className="material-symbols-outlined">arrow_forward</span>
          </button>
        </form>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="py-xl px-margin-mobile md:px-margin-desktop min-h-[70vh] flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="py-xl px-margin-mobile md:px-margin-desktop pb-32">
      <AnimatedTitle eyebrow={t('searchResults')} className="mb-6" accent="from-white via-cyan-200 to-purple-300">
        {t('resultsFor')} "{query}"
      </AnimatedTitle>

      <form onSubmit={submitSearch} className="w-full max-w-2xl relative mb-10">
        <span className="material-symbols-outlined absolute left-5 top-1/2 -translate-y-1/2 text-gray-400">search</span>
        <input
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder={t('searchAgain')}
          className="w-full rounded-full bg-white/10 border border-white/10 px-14 py-3.5 text-white placeholder:text-gray-500 focus:outline-none focus:border-cyan-300/60 focus:bg-white/15 transition-all"
        />
      </form>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl mb-8">
          {error}
        </div>
      )}

      {results.artists.length > 0 && (
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-white mb-4">Artists</h2>
          <div className="flex overflow-x-auto gap-4 pb-4 snap-x [&::-webkit-scrollbar]:hidden">
            {results.artists.map(artist => (
              <div 
                key={artist.id} 
                onClick={() => { setInputValue(artist.name); navigate(`/search?q=${encodeURIComponent(artist.name)}`); }}
                className="snap-start flex flex-col items-center min-w-[120px] group cursor-pointer"
              >
                <div className="w-24 h-24 rounded-full overflow-hidden mb-2 relative">
                  <img src={artist.picture_medium || artist.picture} alt={artist.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/0 transition-colors"></div>
                </div>
                <span className="font-semibold text-white text-center truncate w-full group-hover:text-primary transition-colors">{artist.name}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {results.tracks.length > 0 && (
        <section>
          <h2 className="text-2xl font-bold text-white mb-4">{t('tracks')}</h2>
          <div className="flex flex-col gap-2">
            {results.tracks.map((track, i) => (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                key={track.id} 
                onClick={() => playTrack(track, results.tracks)}
                className="flex items-center gap-4 p-3 rounded-xl hover:bg-white/10 transition-all cursor-pointer group"
              >
                <div className="relative w-12 h-12 rounded-md overflow-hidden shrink-0">
                  <img src={track.album.cover_small || track.album.cover} alt={track.title} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="material-symbols-outlined text-white" style={{ fontVariationSettings: "'FILL' 1" }}>
                      {currentTrack && String(currentTrack.id) === String(track.id) && isPlaying ? 'pause' : 'play_arrow'}
                    </span>
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className={`font-bold truncate ${currentTrack && String(currentTrack.id) === String(track.id) ? 'text-primary' : 'text-white group-hover:text-primary transition-colors'}`}>
                    {track.title}
                  </h4>
                  <p className="text-sm text-gray-400 truncate">{track.artist.name}</p>
                </div>
                <div className="hidden md:block text-sm text-gray-500 mr-4">
                  {Math.floor(track.duration / 60)}:{(track.duration % 60).toString().padStart(2, '0')}
                </div>
                <button 
                  onClick={(e) => { e.stopPropagation(); toggleLike(track); }}
                  className="material-symbols-outlined hover:scale-110 active:scale-95 transition-all text-xl"
                  style={{ color: isLiked(track.id) ? '#ec4899' : '#9ca3af', fontVariationSettings: isLiked(track.id) ? "'FILL' 1" : "'FILL' 0" }}
                >
                  favorite
                </button>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {results.tracks.length === 0 && results.artists.length === 0 && (
        <div className="text-center text-gray-400 py-12">
          No results found for "{query}".
        </div>
      )}
    </div>
  );
}
