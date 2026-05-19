import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import GlassCard from '../components/ui/GlassCard';
import { deezerApi } from '../api/deezer';
import { usePlayer } from '../context/PlayerContext';
import AnimatedTitle from '../components/ui/AnimatedTitle';
import { useI18n } from '../context/I18nContext';

const MOODS = [
  { name: 'Chill Vibes', icon: 'coffee' },
  { name: 'Neon Nights', icon: 'nightlife' },
  { name: 'Deep Focus', icon: 'psychology' },
  { name: 'Workout', icon: 'fitness_center' },
  { name: 'Top Hits', icon: 'local_fire_department' }
];

export default function Discover() {
  const { t } = useI18n();
  const [data, setData] = useState({ heroTracks: [], playlists: [] });
  const [loading, setLoading] = useState(true);
  const [activeMood, setActiveMood] = useState(null);
  const [currentHeroIndex, setCurrentHeroIndex] = useState(0);
  const { playTrack, currentTrack, isPlaying, toggleLike, isLiked } = usePlayer();
  const [playingPlaylistId, setPlayingPlaylistId] = useState(null);
  const navigate = useNavigate();

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const playPlaylistPreview = async (playlist, event) => {
    event.stopPropagation();
    setPlayingPlaylistId(playlist.id);
    try {
      const response = await deezerApi.getPlaylistTracks(playlist.id);
      const tracks = (response.data || []).filter((track) => track.preview);
      if (tracks.length > 0) {
        playTrack(tracks[0], tracks);
      } else {
        navigate(`/playlist/${playlist.id}`);
      }
    } catch (error) {
      console.error('Error playing playlist preview', error);
      navigate(`/playlist/${playlist.id}`);
    } finally {
      setPlayingPlaylistId(null);
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  const loadDefaultData = async () => {
    try {
      const [tracksRes, playlistsRes] = await Promise.all([
        deezerApi.getTopTracks(),
        deezerApi.getTopPlaylists()
      ]);

      const playableTracks = (tracksRes.data || []).filter((track) => track.preview);
      const topTracks = playableTracks.slice(0, 8);
      const playlists = (playlistsRes.data || []).slice(0, 14);

      setData({
        heroTracks: topTracks,
        playlists: playlists
      });
    } catch (error) {
      console.error("Error loading Discover data", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDefaultData();
  }, []);

  // Auto-play carousel
  useEffect(() => {
    if (data.heroTracks.length > 0) {
      const interval = setInterval(() => {
        setCurrentHeroIndex((prev) => (prev + 1) % data.heroTracks.length);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [data.heroTracks]);

  const handleMoodClick = async (moodName) => {
    if (activeMood === moodName) {
      // Toggle off
      setActiveMood(null);
      setLoading(true);
      await loadDefaultData();
    } else {
      setActiveMood(moodName);
      setLoading(true);
      try {
        const res = await deezerApi.searchPlaylists(moodName);
        setData(prev => ({ ...prev, playlists: (res.data || []).slice(0, 14) }));
      } catch (error) {
        console.error("Error fetching mood playlists", error);
      } finally {
        setLoading(false);
      }
    }
  };

  if (loading && data.heroTracks.length === 0) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const activeHeroTrack = data.heroTracks[currentHeroIndex];

  return (
    <div className="py-xl overflow-x-hidden pb-32">

      <AnimatedTitle className="px-margin-mobile md:px-margin-desktop mb-lg" align="left" eyebrow={t('madeForToday')}>
        {t('discoverYourSound')}
      </AnimatedTitle>

      {/* FEATURED CAROUSEL SECTION */}
      {data.heroTracks.length > 0 && (
        <section className="mb-xl relative -mx-4 md:-mx-8 w-[calc(100%+2rem)] md:w-[calc(100%+4rem)] h-[500px] md:h-[60vh] lg:h-[70vh] min-h-[500px] shadow-[0_20px_50px_rgba(0,0,0,0.5)] overflow-hidden group">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentHeroIndex}
              initial={{ opacity: 0, scale: 1.05 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1 }}
              className="absolute inset-0 w-full h-full cursor-pointer"
              onClick={() => playTrack(activeHeroTrack, data.heroTracks)}
            >
              <img
                className="w-full h-full object-cover opacity-80 mix-blend-screen"
                src={activeHeroTrack.album?.cover_xl || activeHeroTrack.album?.cover}
                alt="Featured Track"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/60 to-transparent mix-blend-multiply"></div>
              <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-transparent mix-blend-overlay"></div>

              <div className="absolute bottom-0 left-0 w-full px-margin-mobile md:px-margin-desktop pb-xl md:pb-24 flex flex-col md:flex-row justify-between items-end gap-md bg-gradient-to-t from-[#050505] to-transparent">
                <div className="w-full">
                  <span className="font-label-sm text-cyan-400 font-bold tracking-widest uppercase mb-4 inline-block px-4 py-1.5 rounded-full border border-cyan-400/30 bg-cyan-400/10 backdrop-blur-md">
                    Top Rated Today • #{currentHeroIndex + 1}
                  </span>

                  <h2 className="font-display-lg text-[48px] md:text-[80px] lg:text-[100px] text-white leading-[0.9] font-black tracking-tighter drop-shadow-2xl truncate">
                    {activeHeroTrack.title}
                  </h2>

                  <div className="flex flex-col md:flex-row md:items-center justify-between w-full mt-6 gap-6">
                    <p className="font-body-lg text-gray-300 md:text-xl max-w-md font-medium">
                      By {activeHeroTrack.artist?.name}
                    </p>

                    <div className="flex items-center gap-4">
                      <button 
                        onClick={(e) => { e.stopPropagation(); toggleLike(activeHeroTrack); }}
                        className="material-symbols-outlined hover:scale-110 active:scale-95 transition-all text-3xl md:text-4xl"
                        style={{ color: isLiked(activeHeroTrack.id) ? '#ec4899' : '#9ca3af', fontVariationSettings: isLiked(activeHeroTrack.id) ? "'FILL' 1" : "'FILL' 0" }}
                      >
                        favorite
                      </button>
                      <button
                        disabled={!activeHeroTrack?.preview}
                        className="w-16 h-16 md:w-24 md:h-24 shrink-0 rounded-full bg-cyan-400 text-[#0a0a0a] flex items-center justify-center hover:scale-110 active:scale-95 transition-all shadow-[0_0_40px_rgba(34,211,238,0.4)] group-hover:shadow-[0_0_60px_rgba(34,211,238,0.6)] disabled:opacity-60 disabled:hover:scale-100"
                        onClick={(e) => { e.stopPropagation(); playTrack(activeHeroTrack, data.heroTracks); }}
                      >
                        <span className="material-symbols-outlined text-4xl md:text-5xl ml-2" style={{ fontVariationSettings: "'FILL' 1" }}>
                          {currentTrack && String(currentTrack.id) === String(activeHeroTrack.id) && isPlaying ? 'pause' : 'play_arrow'}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Carousel Indicators */}
          <div className="absolute bottom-6 md:bottom-10 left-1/2 -translate-x-1/2 flex gap-3 z-20">
            {data.heroTracks.map((_, idx) => (
              <button
                key={idx}
                onClick={(e) => { e.stopPropagation(); setCurrentHeroIndex(idx); }}
                className={`transition-all duration-300 rounded-full ${idx === currentHeroIndex ? 'w-10 h-2 bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.8)]' : 'w-2 h-2 bg-white/30 hover:bg-white/60'}`}
              />
            ))}
          </div>
        </section>
      )}

      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="mb-xl px-margin-mobile md:px-margin-desktop"
      >
        <div className="flex overflow-x-auto gap-4 pb-4 snap-x [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:'none']">
          {MOODS.map((mood, idx) => (
            <button 
              key={idx} 
              onClick={() => handleMoodClick(mood.name)}
              className={`snap-start whitespace-nowrap flex items-center gap-2 px-6 py-4 rounded-2xl glass-card transition-colors border group
                ${activeMood === mood.name ? 'bg-cyan-500/20 border-cyan-400 text-cyan-400' : 'hover:bg-white/10 border-white/5 hover:border-cyan-400/50'}`}
            >
              <span className={`material-symbols-outlined transition-colors ${activeMood === mood.name ? 'text-cyan-400' : 'text-gray-400 group-hover:text-cyan-400'}`}>{mood.icon}</span>
              <span className={`font-bold tracking-wide ${activeMood === mood.name ? 'text-white' : 'text-gray-300'}`}>{mood.name}</span>
            </button>
          ))}
        </div>
      </motion.section>

      <section className="px-margin-mobile md:px-margin-desktop min-h-[300px]">
        <h2 className="text-3xl font-bold text-white mb-8">
          {activeMood ? `${activeMood} Playlists` : 'Trending Playlists'}
        </h2>

        {loading && data.heroTracks.length > 0 ? (
          <div className="flex justify-center items-center h-40">
            <div className="w-10 h-10 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-50px" }}
            className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6"
          >
            {data.playlists.map((playlist) => (
              <motion.div key={playlist.id} variants={itemVariants}>
                <GlassCard 
                  hover 
                  className="p-4 rounded-[1.5rem] group cursor-pointer h-full border border-white/5 hover:border-cyan-400/30 transition-colors duration-300 bg-[#0a0a0a]/40"
                  onClick={() => navigate(`/playlist/${playlist.id}`)}
                >
                  <div className="aspect-square rounded-xl overflow-hidden mb-4 relative shadow-inner">
                    <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500 to-purple-600 opacity-0 group-hover:opacity-40 mix-blend-overlay z-10 transition-opacity duration-500"></div>

                    <img
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      src={playlist.picture_medium || playlist.picture}
                      alt={playlist.title}
                    />

                    <div className="absolute inset-0 z-20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 bg-black/20 backdrop-blur-[2px]">
                      <button
                        onClick={(event) => playPlaylistPreview(playlist, event)}
                        className="w-12 h-12 rounded-full bg-cyan-400 flex items-center justify-center text-[#0a0a0a] shadow-[0_0_20px_rgba(34,211,238,0.5)] transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300 active:scale-95"
                      >
                        <span className="material-symbols-outlined text-black" style={{ fontVariationSettings: "'FILL' 1" }}>
                          {playingPlaylistId === playlist.id ? 'progress_activity' : 'play_arrow'}
                        </span>
                      </button>
                    </div>
                  </div>

                  <div className="px-1">
                    <h3 className="font-bold text-lg text-white truncate group-hover:text-cyan-400 transition-colors">{playlist.title}</h3>
                    <p className="text-sm font-medium text-gray-400 mt-1 truncate">By {playlist.user?.name || 'Deezer'}</p>
                  </div>

                </GlassCard>
              </motion.div>
            ))}
          </motion.div>
        )}
      </section>
    </div>
  );
}
