import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { deezerApi } from '../api/deezer';
import { usePlayer } from '../context/PlayerContext';

export default function NowPlaying() {
  const navigate = useNavigate();
  const [recommended, setRecommended] = useState([]);
  const [loading, setLoading] = useState(false);
  const {
    currentTrack,
    isPlaying,
    progress,
    currentTime,
    duration,
    playTrack,
    togglePlay,
    seekTo,
    playNext,
    playPrevious,
    isShuffle,
    toggleShuffle,
    isRepeat,
    toggleRepeat,
    toggleLike,
    isLiked,
    volume,
    setVolume,
  } = usePlayer();

  useEffect(() => {
    const loadStarterTracks = async () => {
      if (currentTrack || recommended.length) return;
      setLoading(true);
      try {
        const response = await deezerApi.getTopTracks();
        setRecommended((response.data || []).filter((track) => track.preview).slice(0, 30));
      } catch (error) {
        console.error('Unable to load now playing recommendations', error);
      } finally {
        setLoading(false);
      }
    };

    loadStarterTracks();
  }, [currentTrack, recommended.length]);

  const displayTrack = currentTrack || recommended[0];
  const cover = useMemo(() => (
    displayTrack?.album?.cover_xl ||
    displayTrack?.album?.cover_big ||
    displayTrack?.album?.cover_medium ||
    displayTrack?.picture_big
  ), [displayTrack]);

  const handleProgressClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const percent = ((e.clientX - rect.left) / rect.width) * 100;
    seekTo(percent);
  };

  const startRecommended = () => {
    if (!displayTrack) return;
    playTrack(displayTrack, recommended.length ? recommended : [displayTrack]);
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#050505]">
      {cover && (
        <>
          <img src={cover} alt="" className="absolute inset-0 h-full w-full object-cover opacity-25 blur-3xl scale-110" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-[#050505]/70 to-[#050505]" />
        </>
      )}

      <header className="fixed top-0 w-full z-50 flex justify-between items-center px-4 md:px-10 py-4 bg-[#050505]/35 backdrop-blur-2xl border-b border-white/5">
        <button onClick={() => navigate(-1)} className="w-11 h-11 flex items-center justify-center rounded-full bg-white/10 border border-white/10 active:scale-90 transition-transform">
          <span className="material-symbols-outlined text-white">arrow_back_ios_new</span>
        </button>
        <div className="text-center min-w-0 px-3">
          <p className="text-[11px] font-black text-cyan-300 uppercase tracking-[0.25em]">Now Playing</p>
          <h1 className="text-sm md:text-lg font-bold text-white truncate max-w-[180px] md:max-w-md">{displayTrack?.title || 'Choose a track'}</h1>
        </div>
        <button
          onClick={() => displayTrack && toggleLike(displayTrack)}
          disabled={!displayTrack}
          className="w-11 h-11 flex items-center justify-center rounded-full bg-white/10 border border-white/10 active:scale-95 transition-all disabled:opacity-40"
        >
          <span
            className="material-symbols-outlined"
            style={{ color: displayTrack && isLiked(displayTrack.id) ? '#ec4899' : '#fff', fontVariationSettings: displayTrack && isLiked(displayTrack.id) ? "'FILL' 1" : "'FILL' 0" }}
          >
            favorite
          </span>
        </button>
      </header>

      <main className="relative z-10 min-h-screen flex flex-col md:flex-row items-center justify-center gap-8 md:gap-14 px-4 md:px-10 pt-24 pb-48">
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8 }}
          className="w-full md:w-1/2 flex flex-col items-center gap-6"
        >
          <div className="relative">
            <div className={`absolute -inset-5 rounded-[2rem] blur-3xl transition-opacity ${isPlaying ? 'bg-cyan-400/30 opacity-100' : 'bg-purple-500/20 opacity-60'}`} />
            <div className="relative w-[min(78vw,340px)] md:w-[min(38vw,500px)] aspect-square rounded-[1.75rem] overflow-hidden shadow-2xl border border-white/10 bg-white/5">
              {cover ? (
                <img alt={displayTrack.title} className={`w-full h-full object-cover transition-transform duration-700 ${isPlaying ? 'scale-105' : 'scale-100'}`} src={cover} />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <span className="material-symbols-outlined text-7xl text-white/20">music_note</span>
                </div>
              )}
              <div className="absolute bottom-0 left-0 right-0 h-28 flex items-end justify-center gap-1.5 pb-5 px-8 bg-gradient-to-t from-black/70 to-transparent">
                {[20, 45, 80, 60, 95, 70, 40, 85, 55, 30].map((height, i) => (
                  <motion.div
                    key={i}
                    animate={isPlaying ? { height: [`${height}%`, `${Math.max(12, height - 32)}%`, `${height}%`] } : { height: '18%' }}
                    transition={{ repeat: Infinity, duration: 0.9 + (i * 0.06), ease: 'easeInOut' }}
                    className="visualizer-bar"
                  />
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.15 }}
          className="w-full md:w-1/2 max-w-xl text-center md:text-left"
        >
          <p className="text-cyan-300 font-black uppercase tracking-[0.28em] text-xs mb-4">{displayTrack?.artist?.name || 'Vibra Radio'}</p>
          <h2 className="text-4xl md:text-7xl font-black text-white leading-[0.95] tracking-normal">{displayTrack?.title || 'Start Listening'}</h2>
          <p className="text-gray-400 mt-5 text-base md:text-lg truncate">{displayTrack?.album?.title || 'Top tracks are ready from Deezer.'}</p>

          {!currentTrack && (
            <button
              onClick={startRecommended}
              disabled={!displayTrack || loading}
              className="mt-8 inline-flex items-center gap-3 px-7 py-4 rounded-full bg-cyan-300 text-black font-black hover:scale-105 active:scale-95 transition-all disabled:opacity-50"
            >
              <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>play_arrow</span>
              {loading ? 'Loading' : 'Play Deezer Preview'}
            </button>
          )}

          <div className="mt-10 rounded-2xl bg-white/5 border border-white/10 p-4 md:p-5">
            <div className="flex items-center justify-between text-sm text-gray-400 mb-3">
              <span>{currentTrack ? currentTime : '0:00'}</span>
              <span>{currentTrack ? duration : '0:30'}</span>
            </div>
            <div onClick={handleProgressClick} className="h-2 bg-white/10 rounded-full overflow-hidden cursor-pointer">
              <div className="h-full bg-gradient-to-r from-cyan-300 to-fuchsia-400 rounded-full" style={{ width: `${currentTrack ? progress : 0}%` }} />
            </div>
          </div>
        </motion.div>
      </main>

      <footer className="fixed bottom-0 w-full z-50 px-3 md:px-10 pb-4">
        <div className="max-w-5xl mx-auto rounded-[2rem] md:rounded-full p-3 md:p-4 flex flex-col md:flex-row items-center justify-between gap-4 bg-[#0a0a0a]/85 backdrop-blur-2xl border border-white/10 shadow-2xl">
          <div className="hidden md:flex items-center gap-3 min-w-0 w-1/3">
            {cover && <img src={cover} alt="" className="w-12 h-12 rounded-xl object-cover" />}
            <div className="min-w-0">
              <p className="font-bold text-white truncate">{displayTrack?.title || 'No track selected'}</p>
              <p className="text-sm text-gray-400 truncate">{displayTrack?.artist?.name || 'Vibra'}</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button onClick={toggleShuffle} className={`transition-colors ${isShuffle ? 'text-cyan-300' : 'text-white/60 hover:text-white'}`}>
              <span className="material-symbols-outlined text-[26px]">shuffle</span>
            </button>
            <button onClick={playPrevious} className="text-white hover:text-cyan-300 transition-colors active:scale-90">
              <span className="material-symbols-outlined text-[34px]">skip_previous</span>
            </button>
            <button
              onClick={currentTrack ? togglePlay : startRecommended}
              disabled={!displayTrack}
              className="w-16 h-16 flex items-center justify-center rounded-full bg-white text-black shadow-lg active:scale-95 transition-all disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-[40px]" style={{ fontVariationSettings: "'FILL' 1" }}>{isPlaying ? 'pause' : 'play_arrow'}</span>
            </button>
            <button onClick={playNext} className="text-white hover:text-cyan-300 transition-colors active:scale-90">
              <span className="material-symbols-outlined text-[34px]">skip_next</span>
            </button>
            <button onClick={toggleRepeat} className={`transition-colors ${isRepeat ? 'text-cyan-300' : 'text-white/60 hover:text-white'}`}>
              <span className="material-symbols-outlined text-[26px]">repeat</span>
            </button>
          </div>

          <div className="hidden md:flex items-center justify-end gap-3 w-1/3">
            <span className="material-symbols-outlined text-gray-400">{volume === 0 ? 'volume_off' : volume < 0.5 ? 'volume_down' : 'volume_up'}</span>
            <input type="range" min="0" max="1" step="0.01" value={volume} onChange={(e) => setVolume(Number(e.target.value))} className="w-28 accent-cyan-300" />
          </div>
        </div>
      </footer>
    </div>
  );
}
