import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { deezerApi } from '../api/deezer';
import { usePlayer } from '../context/PlayerContext';
import AnimatedTitle from '../components/ui/AnimatedTitle';
import { useI18n } from '../context/I18nContext';

const heatMapCells = Array.from({ length: 48 }).map(() => ({
  delay: Math.random() * 2,
  duration: Math.random() * 2 + 1.5,
  baseOpacity: Math.random() * 0.5 + 0.1
}));

export default function Trending() {
  const { t } = useI18n();
  const [scope, setScope] = useState('global'); // 'global' o 'local'
  const [loading, setLoading] = useState(true);
  const [dataDB, setDataDB] = useState({ global: null, local: null });
  const { playTrack, currentTrack, isPlaying, toggleLike, isLiked } = usePlayer();

  useEffect(() => {
    const fetchTrending = async () => {
      setLoading(true);
      try {
        // Global Top Tracks
        const globalRes = await deezerApi.getTopTracks();
        
        // Local: search for "Top Argentina" playlist dynamically
        const localSearch = await deezerApi.searchPlaylists('Top 50 Argentina');
        let localRes = { data: [] };
        if (localSearch.data && localSearch.data.length > 0) {
           localRes = await deezerApi.getPlaylistTracks(localSearch.data[0].id);
        } else {
           // Fallback to searching just "Argentina"
           const fallbackSearch = await deezerApi.searchPlaylists('Argentina Top');
           if (fallbackSearch.data && fallbackSearch.data.length > 0) {
             localRes = await deezerApi.getPlaylistTracks(fallbackSearch.data[0].id);
           }
        }

        // Fetch some random viral tracks for the breakout section
        const viralRes = await deezerApi.searchPlaylists('viral');
        let viralTracks = [];
        if (viralRes.data && viralRes.data.length > 0) {
           const viralPlaylistId = viralRes.data[0].id;
           const vRes = await deezerApi.getPlaylistTracks(viralPlaylistId);
           viralTracks = vRes.data ? vRes.data.slice(0, 5) : [];
        }

        setDataDB({
          global: {
            title: "Global 50",
            peakTime: "22:00 - 02:00",
            tracks: (globalRes.data || []).filter((track) => track.preview).slice(0, 80),
            viral: viralTracks.filter((track) => track.preview),
            analytics: [
              { id: 'g1', genre: 'Pop', growth: '+45%', width: '85%', color: 'from-cyan-600 to-cyan-400', shadow: 'shadow-[0_0_15px_#00dbe9]', isPositive: true },
              { id: 'g2', genre: 'Hip-Hop', growth: '+28%', width: '60%', color: 'from-purple-600 to-purple-400', shadow: 'shadow-[0_0_15px_rgba(168,85,247,0.5)]', isPositive: true },
              { id: 'g3', genre: 'Rock', growth: '-12%', width: '40%', color: 'from-red-600 to-red-400', shadow: '', isPositive: false }
            ],
            breakout: { name: globalRes.data[15]?.artist?.name || 'Emerging', fans: '+120k', tag: 'Global Breakout', image: globalRes.data[15]?.artist?.picture_medium }
          },
          local: {
            title: "Top 50 Argentina",
            peakTime: "23:30 - 04:00",
            tracks: localRes.data ? localRes.data.filter((track) => track.preview).slice(0, 80) : [],
            viral: viralTracks.filter((track) => track.preview).reverse(), // just to show different order
            analytics: [
              { id: 'l1', genre: 'Urbano / Trap', growth: '+65%', width: '90%', color: 'from-yellow-500 to-orange-500', shadow: 'shadow-[0_0_15px_rgba(245,158,11,0.5)]', isPositive: true },
              { id: 'l2', genre: 'RKT / Cumbia', growth: '+35%', width: '70%', color: 'from-green-500 to-emerald-400', shadow: 'shadow-[0_0_15px_rgba(16,185,129,0.5)]', isPositive: true },
              { id: 'l3', genre: 'Rock Nacional', growth: '+5%', width: '45%', color: 'from-blue-500 to-indigo-500', shadow: '', isPositive: true }
            ],
            breakout: { name: localRes.data?.[10]?.artist?.name || 'Local Star', fans: '+50k', tag: 'Local Sensation', image: localRes.data?.[10]?.artist?.picture_medium }
          }
        });
      } catch (error) {
        console.error("Error loading trending data", error);
      } finally {
        setLoading(false);
      }
    };

    fetchTrending();
  }, []);

  const listVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.05 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, x: -20 },
    show: { opacity: 1, x: 0 }
  };

  const currentData = dataDB[scope];

  return (
    <div className="px-4 md:px-10 py-12 pb-32 overflow-x-hidden">

      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-red-500/10 border border-red-500/20 mb-4">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
            <span className="text-xs font-bold tracking-widest text-red-400 uppercase">Live Data</span>
          </div>
          <AnimatedTitle accent="from-white via-red-100 to-cyan-300">
            {scope === 'local' ? (t('trending') + ' Argentina') : t('trendingNow')}
          </AnimatedTitle>
          <p className="text-lg text-gray-400 mt-2">
            {scope === 'global' ? t('findYourFrequency') : 'Los sonidos que dominan Argentina.'}
          </p>
        </motion.div>

        {/* TOGGLE BUTTONS */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="flex gap-2 bg-[#0a0a0a] p-1.5 rounded-full border border-white/10">
          <button
            onClick={() => setScope('global')}
            className={`px-6 py-2 rounded-full font-bold transition-all duration-300 ${scope === 'global'
                ? 'bg-gradient-to-r from-purple-500 to-cyan-400 text-white shadow-lg'
                : 'text-gray-400 hover:text-white'
              }`}
          >
            Global
          </button>
          <button
            onClick={() => setScope('local')}
            className={`px-6 py-2 rounded-full font-bold transition-all duration-300 flex items-center gap-2 ${scope === 'local'
                ? 'bg-gradient-to-r from-cyan-400 to-blue-400 text-[#0a0a0a] shadow-[0_0_20px_rgba(34,211,238,0.4)]'
                : 'text-gray-400 hover:text-white'
              }`}
          >
            Local <span className="material-symbols-outlined text-[18px]">location_on</span>
          </button>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* LEFT COLUMN */}
        <div className="lg:col-span-2 flex flex-col gap-8">

          {/* HEATMAP */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-3xl p-6 md:p-8 relative overflow-hidden bg-[#0a0a0a] border border-white/5 shadow-2xl group cursor-pointer"
            onClick={() => {
              if (currentData && currentData.tracks.length > 0) {
                 // Play a random track as Heatmap Mix, and shuffle the queue
                 const randomTrack = currentData.tracks[Math.floor(Math.random() * currentData.tracks.length)];
                 const shuffled = [...currentData.tracks].sort(() => 0.5 - Math.random());
                 playTrack(randomTrack, shuffled);
              }
            }}
          >
            <div className={`absolute -top-32 -right-32 w-96 h-96 blur-[100px] rounded-full pointer-events-none transition-colors duration-1000 ${scope === 'global' ? 'bg-purple-500/20' : 'bg-cyan-500/20'}`}></div>

            <div className="flex justify-between items-center mb-6 relative z-10">
              <h2 className="text-2xl font-bold text-white flex items-center gap-2 group-hover:text-cyan-400 transition-colors">
                <span className={`material-symbols-outlined transition-colors duration-500 ${scope === 'global' ? 'text-purple-500 group-hover:text-cyan-400' : 'text-cyan-400 group-hover:text-cyan-400'}`}>blur_on</span>
                Sonic Heatmap
              </h2>
              <span className="text-xs font-bold uppercase tracking-wider text-gray-500 group-hover:text-white transition-colors flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px]">shuffle</span>
                Play Heatmap Mix
              </span>
            </div>

            <div className="grid grid-cols-12 gap-1 md:gap-2 relative z-10 p-4 bg-white/5 rounded-2xl border border-white/5 backdrop-blur-sm group-hover:bg-white/10 transition-colors">
              {heatMapCells.map((cell, i) => (
                <motion.div
                  key={i}
                  className={`aspect-square rounded-[2px] md:rounded-sm transition-colors duration-1000 ${scope === 'global'
                      ? 'bg-gradient-to-tr from-cyan-400 to-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.3)]'
                      : 'bg-gradient-to-tr from-cyan-300 to-blue-500 shadow-[0_0_10px_rgba(56,189,248,0.3)]'
                    }`}
                  animate={{ opacity: [cell.baseOpacity, 1, cell.baseOpacity] }}
                  transition={{ duration: cell.duration, repeat: Infinity, delay: cell.delay, ease: "easeInOut" }}
                />
              ))}
            </div>

            <div className="mt-6 flex justify-between items-center border-t border-white/10 pt-6 relative z-10">
              <div>
                <p className="text-sm font-medium text-gray-400 mb-1">Peak Frequency Time</p>
                <AnimatePresence mode="wait">
                  <motion.p
                    key={currentData?.peakTime || 'time'}
                    initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
                    className={`text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r ${scope === 'global' ? 'from-cyan-400 to-purple-500' : 'from-cyan-400 to-blue-400'}`}
                  >
                    {currentData?.peakTime || '00:00 - 00:00'}
                  </motion.p>
                </AnimatePresence>
              </div>
              <button className="material-symbols-outlined text-gray-400 group-hover:text-[#0a0a0a] group-hover:bg-cyan-400 p-3 rounded-full bg-white/5 hover:bg-cyan-400 transition-all border border-white/10 shadow-lg">
                play_arrow
              </button>
            </div>
          </motion.div>

          {/* TOP 50 LIST - Rediseñado */}
          <div className="rounded-3xl p-2 md:p-6 bg-transparent">
            <div className="flex justify-between items-end mb-6 px-4">
               <h2 className="text-3xl font-black text-white uppercase tracking-tighter">{currentData?.title || 'Top 50'}</h2>
               <span className="text-gray-500 font-bold text-sm">Updated Daily</span>
            </div>

            {loading ? (
              <div className="animate-pulse space-y-4 px-4">
                {[1, 2, 3, 4, 5].map(i => <div key={i} className="h-20 bg-white/5 rounded-2xl w-full"></div>)}
              </div>
            ) : (
              <motion.div key={scope} variants={listVariants} initial="hidden" animate="show" className="flex flex-col gap-3">
                {currentData?.tracks.map((track, i) => (
                  <motion.div
                    variants={itemVariants}
                    key={track.id}
                    onClick={() => playTrack(track, currentData.tracks)}
                    className="flex items-center gap-4 p-3 pr-6 rounded-2xl bg-[#0a0a0a]/50 hover:bg-white/10 transition-all duration-300 group cursor-pointer border border-white/5 hover:border-cyan-400/50 hover:shadow-[0_0_20px_rgba(34,211,238,0.1)] backdrop-blur-md"
                  >
                    <div className="flex flex-col items-center justify-center w-12 shrink-0">
                      <span className={`text-2xl font-black transition-colors ${i < 3 ? (scope === 'global' ? 'text-purple-500' : 'text-cyan-400') : 'text-gray-600 group-hover:text-white'} ${currentTrack && String(currentTrack.id) === String(track.id) ? 'text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]' : ''}`}>
                        {i + 1}
                      </span>
                    </div>

                    <div className="relative w-16 h-16 rounded-xl bg-black overflow-hidden shrink-0 shadow-lg border border-white/10">
                      <img src={track.album?.cover_small || track.album?.cover} alt={track.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]">
                        <span className="material-symbols-outlined text-white text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                          {currentTrack && String(currentTrack.id) === String(track.id) && isPlaying ? 'pause' : 'play_arrow'}
                        </span>
                      </div>
                    </div>

                    <div className="flex-1 min-w-0">
                      <h3 className={`text-lg font-bold truncate transition-colors ${currentTrack && String(currentTrack.id) === String(track.id) ? 'text-cyan-400' : 'text-white group-hover:text-cyan-400'}`}>
                        {track.title}
                      </h3>
                      <p className="text-sm font-medium text-gray-400 truncate">{track.artist?.name}</p>
                    </div>

                    <div className="hidden md:flex flex-col items-end">
                      <span className="text-sm font-bold text-gray-400">{Math.floor(track.duration / 60)}:{(track.duration % 60).toString().padStart(2, '0')}</span>
                    </div>

                    <button 
                      onClick={(e) => { e.stopPropagation(); toggleLike(track); }}
                      className="material-symbols-outlined hover:scale-110 active:scale-95 transition-all ml-4 text-xl"
                      style={{ color: isLiked(track.id) ? '#ec4899' : '#9ca3af', fontVariationSettings: isLiked(track.id) ? "'FILL' 1" : "'FILL' 0" }}
                    >
                      favorite
                    </button>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN */}
        {!loading && currentData && (
          <div className="flex flex-col gap-8">
            
            {/* Genre Analytics */}
            <motion.div
              key={`analytics-${scope}`}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="rounded-3xl p-6 md:p-8 bg-gradient-to-br from-[#1a1a2e]/90 to-[#160b24]/90 backdrop-blur-xl border border-white/10 shadow-2xl relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-4 opacity-10">
                <span className="material-symbols-outlined text-[100px]">monitoring</span>
              </div>

              <h2 className="text-xl font-bold text-white mb-8 relative z-10">Genre Momentum</h2>

              <div className="space-y-6 relative z-10">
                {currentData.analytics.map((item, index) => (
                  <div key={item.id}>
                    <div className="flex justify-between mb-2">
                      <span className="text-sm font-semibold text-gray-300">{item.genre}</span>
                      <span className={`text-sm font-bold ${item.isPositive ? 'text-cyan-400' : 'text-red-400'}`}>
                        {item.growth}
                      </span>
                    </div>
                    <div className="w-full h-3 bg-black/50 rounded-full overflow-hidden shadow-inner">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: item.width }}
                        transition={{ duration: 1, delay: 0.2 + (index * 0.2), ease: "easeOut" }}
                        className={`h-full bg-gradient-to-r rounded-full ${item.color} ${item.shadow}`}
                      ></motion.div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Breakout Artist Mini-card */}
            <AnimatePresence mode="wait">
              <motion.div
                key={`breakout-${scope}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="rounded-3xl p-6 bg-[#0a0a0a] border border-white/5 flex items-center gap-4 cursor-pointer hover:bg-white/10 transition-colors group shadow-lg"
              >
                <div className="relative w-16 h-16 rounded-full overflow-hidden shrink-0 border-2 border-cyan-400/50">
                  {currentData.breakout.image ? (
                    <img src={currentData.breakout.image} alt="Breakout" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                  ) : (
                    <div className="w-full h-full bg-cyan-400/20"></div>
                  )}
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors"></div>
                </div>
                <div>
                  <span className={`text-xs font-bold uppercase tracking-wider mb-1 block text-cyan-400 drop-shadow-[0_0_5px_rgba(34,211,238,0.5)]`}>
                    {currentData.breakout.tag}
                  </span>
                  <h3 className="text-lg font-bold text-white leading-tight group-hover:text-cyan-400 transition-colors">{currentData.breakout.name}</h3>
                  <p className="text-sm font-medium text-gray-400">{currentData.breakout.fans} listeners growing</p>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* VIRAL BREAKOUTS - NEW SECTION */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="rounded-3xl p-6 bg-white/5 border border-white/5 backdrop-blur-md shadow-xl"
            >
              <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                <span className="material-symbols-outlined text-orange-500">local_fire_department</span>
                Viral Breakouts
              </h2>

              <div className="flex flex-col gap-4">
                {currentData.viral.map((track) => (
                  <div 
                    key={`viral-${track.id}`}
                    onClick={() => playTrack(track, currentData.viral)}
                    className="flex items-center gap-3 p-2 rounded-xl hover:bg-white/10 transition-colors cursor-pointer group"
                  >
                    <img src={track.album?.cover_small || track.album?.cover} alt={track.title} className="w-12 h-12 rounded-lg object-cover shadow-md" />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-bold text-white truncate group-hover:text-orange-400 transition-colors">{track.title}</h4>
                      <p className="text-xs text-gray-400 truncate">{track.artist?.name}</p>
                    </div>
                    <button 
                      onClick={(e) => { e.stopPropagation(); toggleLike(track); }}
                      className="material-symbols-outlined hover:scale-110 active:scale-95 transition-all text-[20px]"
                      style={{ color: isLiked(track.id) ? '#ec4899' : '#9ca3af', fontVariationSettings: isLiked(track.id) ? "'FILL' 1" : "'FILL' 0" }}
                    >
                      favorite
                    </button>
                    <span className="material-symbols-outlined text-gray-500 group-hover:text-white text-[20px]">play_circle</span>
                  </div>
                ))}
              </div>
            </motion.div>

          </div>
        )}
      </div>
    </div>
  );
}
