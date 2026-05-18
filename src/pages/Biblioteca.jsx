import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePlayer } from '../context/PlayerContext';
import { useAuth } from '../context/AuthContext';

export default function Biblioteca() {
  const [activeTab, setActiveTab] = useState('likes');
  const { history = [], likes = [], playTrack, currentTrack, isPlaying, isLiked } = usePlayer();
  const { user } = useAuth();

  const tabs = [
    { id: 'likes', label: 'Favorite Tracks', icon: 'favorite' },
    { id: 'history', label: 'Play History', icon: 'history' }
  ];

  const renderTrackList = (tracks, isHistory = false) => {
    if (!tracks || tracks.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <span className="material-symbols-outlined text-6xl text-white/10 mb-4" style={{ fontVariationSettings: "'FILL' 1" }}>
            {isHistory ? 'history' : 'favorite'}
          </span>
          <h3 className="text-xl font-bold text-white mb-2">
            {isHistory ? 'No play history yet' : 'No favorites yet'}
          </h3>
          <p className="text-gray-500 max-w-sm">
            {isHistory 
              ? 'Start listening to music and your recently played tracks will appear here.'
              : 'Tap the heart icon on any track to save it to your library.'}
          </p>
        </div>
      );
    }

    return (
      <div className="flex flex-col gap-3">
        {tracks.map((track, i) => (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            key={`${track.id}-${i}`} 
            onClick={() => playTrack(track, tracks)}
            className={`flex items-center gap-4 p-3 rounded-2xl cursor-pointer transition-all ${currentTrack?.id === track.id ? 'bg-primary/10 border border-primary/50 shadow-[0_0_15px_rgba(0,238,252,0.1)]' : 'hover:bg-white/5 border border-transparent hover:border-white/10'}`}
          >
            <div className="w-8 text-center text-gray-500 font-bold text-lg">{i + 1}</div>
            <div className="w-14 h-14 rounded-xl overflow-hidden relative shadow-md shrink-0">
              <img src={track.album?.cover_small || track.picture_small} alt={track.title} className="w-full h-full object-cover"/>
              {currentTrack?.id === track.id && isPlaying && (
                <div className="absolute inset-0 bg-black/60 flex items-center justify-center backdrop-blur-[2px]">
                  <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>equalizer</span>
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h4 className={`text-lg font-bold truncate ${currentTrack?.id === track.id ? 'text-primary' : 'text-white'}`}>{track.title}</h4>
              <p className="text-sm text-gray-400 truncate">{track.artist?.name} • {track.album?.title}</p>
            </div>
            <div className="hidden sm:block text-sm font-bold text-gray-500 mr-2">
              {Math.floor(track.duration / 60)}:{(track.duration % 60).toString().padStart(2, '0')}
            </div>
            {isLiked(track.id) && (
              <span className="material-symbols-outlined text-pink-500 mr-2" style={{ fontVariationSettings: "'FILL' 1" }}>favorite</span>
            )}
          </motion.div>
        ))}
      </div>
    );
  };

  return (
    <div className="pt-xl pb-32 overflow-x-hidden min-h-screen">
      
      {/* HEADER SECTION */}
      <section className="px-4 md:px-10 py-10 relative">
        <div className="absolute top-0 left-0 w-full h-64 bg-gradient-to-b from-purple-900/30 via-[#0a0a0a] to-[#0a0a0a] pointer-events-none"></div>
        
        <div className="flex flex-col md:flex-row items-center md:items-end gap-6 relative z-10 mb-10">
          <div className="w-32 h-32 md:w-48 md:h-48 rounded-full overflow-hidden border-4 border-[#0a0a0a] shadow-2xl shrink-0 bg-white/5 flex items-center justify-center">
            {user ? (
              <img src={user.avatar} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              <span className="material-symbols-outlined text-6xl text-white/20">person</span>
            )}
          </div>
          <div className="text-center md:text-left">
            <p className="text-primary font-bold tracking-widest uppercase text-sm mb-2">Your Library</p>
            <h1 className="text-5xl md:text-7xl font-black text-white uppercase tracking-tighter drop-shadow-lg">
              {user ? user.name : 'Guest User'}
            </h1>
            <div className="flex items-center justify-center md:justify-start gap-4 mt-4 text-gray-400 font-medium">
              <p><span className="text-white font-bold">{likes?.length || 0}</span> Favorites</p>
              <div className="w-1 h-1 rounded-full bg-white/30"></div>
              <p><span className="text-white font-bold">{history?.length || 0}</span> Played</p>
            </div>
          </div>
        </div>

        {/* TABS */}
        <div className="flex items-center gap-2 mb-8 border-b border-white/10 pb-4 overflow-x-auto [&::-webkit-scrollbar]:hidden relative z-10">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-6 py-3 rounded-full font-bold transition-all whitespace-nowrap ${
                activeTab === tab.id 
                  ? 'bg-white text-black shadow-[0_0_20px_rgba(255,255,255,0.3)]' 
                  : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white border border-white/5'
              }`}
            >
              <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: activeTab === tab.id ? "'FILL' 1" : "'FILL' 0" }}>
                {tab.icon}
              </span>
              {tab.label}
            </button>
          ))}
        </div>

        {/* CONTENT */}
        <div className="relative z-10 max-w-5xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === 'likes' && renderTrackList(likes, false)}
              {activeTab === 'history' && renderTrackList(history, true)}
            </motion.div>
          </AnimatePresence>
        </div>
        
      </section>
    </div>
  );
}
