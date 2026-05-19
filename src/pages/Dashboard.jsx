import { useEffect, useMemo, useState, useRef } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { usePlayer } from '../context/PlayerContext';
import { useI18n } from '../context/I18nContext';
import { deezerApi } from '../api/deezer';
import AnimatedTitle from '../components/ui/AnimatedTitle';

const TABS = [
  { id: 'overview', label: 'Overview', icon: 'dashboard' },
  { id: 'library', label: 'Library', icon: 'library_music' },
  { id: 'playlists', label: 'Playlists', icon: 'queue_music' },
  { id: 'history', label: 'History', icon: 'history' },
];

function StatCard({ icon, label, value, tone = 'text-cyan-300' }) {
  return (
    <div className="rounded-[2rem] bg-white/[0.03] border border-white/5 hover:border-white/10 hover:bg-white/[0.05] p-6 min-h-[140px] flex flex-col justify-between shadow-lg transition-all duration-300">
      <div className="flex justify-between items-start">
        <span className={`material-symbols-outlined text-2xl ${tone}`}>{icon}</span>
        <span className="w-1.5 h-1.5 rounded-full bg-white/20"></span>
      </div>
      <div>
        <p className="text-3xl font-black text-white truncate tracking-tight">{value}</p>
        <p className="text-xs font-black uppercase tracking-[0.15em] text-gray-400 mt-1">{label}</p>
      </div>
    </div>
  );
}

function TrackRow({ track, index, tracks, currentTrack, isPlaying, playTrack, toggleLike, isLiked }) {
  const isCurrent = currentTrack && String(currentTrack.id) === String(track.id);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.035, 0.25) }}
      onClick={() => playTrack(track, tracks)}
      className={`flex items-center gap-3 md:gap-4 p-3.5 rounded-2xl cursor-pointer transition-all border ${
        isCurrent ? 'bg-gradient-to-r from-cyan-400/10 to-purple-500/5 border-cyan-400/35 shadow-md shadow-cyan-400/5' : 'bg-white/[0.02] border-white/5 hover:bg-white/[0.06] hover:border-white/10'
      }`}
    >
      <div className="hidden sm:block w-7 text-center text-gray-500 font-black text-sm">{index + 1}</div>
      <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0 bg-white/5 relative shadow-inner">
        <img src={track.album?.cover_small || track.album?.cover_medium || track.picture_small} alt={track.title} className="w-full h-full object-cover" />
        {isCurrent && isPlaying && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
            <span className="material-symbols-outlined text-cyan-300 text-xl animate-pulse" style={{ fontVariationSettings: "'FILL' 1" }}>equalizer</span>
          </div>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <h4 className={`font-bold text-sm md:text-base truncate transition-colors ${isCurrent ? 'text-cyan-300' : 'text-white'}`}>{track.title}</h4>
        <p className="text-xs md:text-sm text-gray-400 truncate mt-0.5">{track.artist?.name} {track.album?.title ? `• ${track.album.title}` : ''}</p>
      </div>
      <div className="hidden md:block text-xs text-gray-500 font-bold">
        {track.duration ? `${Math.floor(track.duration / 60)}:${(track.duration % 60).toString().padStart(2, '0')}` : '0:30'}
      </div>
      <button
        onClick={(e) => { e.stopPropagation(); toggleLike(track); }}
        className="material-symbols-outlined hover:scale-125 active:scale-90 transition-all text-xl pr-1"
        style={{ color: isLiked(track.id) ? '#ec4899' : '#555860', fontVariationSettings: isLiked(track.id) ? "'FILL' 1" : "'FILL' 0" }}
      >
        favorite
      </button>
    </motion.div>
  );
}

function EmptyState({ icon, title, body }) {
  return (
    <div className="py-16 px-6 rounded-[2.5rem] bg-white/[0.02] border border-white/5 text-center shadow-inner">
      <span className="material-symbols-outlined text-6xl text-white/10 mb-4 animate-pulse">{icon}</span>
      <h3 className="text-lg font-black text-white">{title}</h3>
      <p className="text-gray-400 mt-2 text-sm max-w-md mx-auto leading-relaxed">{body}</p>
    </div>
  );
}

function EditProfileModal({ user, onClose, onSave }) {
  const { t } = useI18n();
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    type: user?.type || 'Pro Member',
    avatar: user?.avatar || '',
  });
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setForm(prev => ({ ...prev, avatar: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const submit = (e) => {
    e.preventDefault();
    onSave(form);
    onClose();
  };

  const presets = [
    { name: 'Cyberpunk', url: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=150&q=80' },
    { name: 'Retro Wave', url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80' },
    { name: 'Cosmic', url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80' },
    { name: 'Soundwave', url: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=150&q=80' },
    { name: 'Acoustic', url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80' }
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[120] bg-black/80 backdrop-blur-xl flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.form
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 24, scale: 0.96 }}
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-[2.5rem] bg-[#0c0c0c] border border-white/10 shadow-2xl p-8 relative overflow-hidden"
      >
        {/* Ambient glow backgrounds inside modal */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-purple-600/20 blur-[60px] rounded-full pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-cyan-600/20 blur-[60px] rounded-full pointer-events-none" />

        <div className="relative z-10 flex items-center justify-between mb-8">
          <h2 className="text-2xl font-black text-white tracking-tight">{t('editProfile')}</h2>
          <button type="button" onClick={onClose} className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors">
            <span className="material-symbols-outlined text-lg">close</span>
          </button>
        </div>

        <div className="relative z-10 flex items-center gap-5 mb-6 bg-white/[0.02] border border-white/5 p-4 rounded-3xl">
          <div 
            onClick={() => fileInputRef.current?.click()}
            className="relative w-20 h-20 rounded-full cursor-pointer group/avatar overflow-hidden border-2 border-purple-500/50 hover:border-cyan-400 shadow-xl shrink-0 transition-all duration-300"
            title="Click to upload profile photo"
          >
            <img src={form.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'} alt="Avatar Preview" className="w-full h-full object-cover transition-transform duration-300 group-hover/avatar:scale-110" />
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover/avatar:opacity-100 flex flex-col items-center justify-center transition-opacity duration-300">
              <span className="material-symbols-outlined text-white text-lg">photo_camera</span>
              <span className="text-[9px] text-gray-300 font-bold uppercase tracking-wider mt-0.5">Upload</span>
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="text-sm font-bold text-white mb-1">Profile Photo</h4>
            <p className="text-xs text-gray-400 leading-relaxed">
              Click the avatar to select an image from your device, pick a preset below, or paste a URL.
            </p>
          </div>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            accept="image/*" 
            className="hidden" 
          />
        </div>

        {/* Preset Selectors */}
        <div className="relative z-10 mb-6">
          <span className="text-xs font-black uppercase tracking-wider text-gray-400 ml-1 block mb-2">Preset Avatars</span>
          <div className="flex gap-3 overflow-x-auto pb-1">
            {presets.map((preset) => (
              <button
                key={preset.name}
                type="button"
                onClick={() => setForm({ ...form, avatar: preset.url })}
                className={`relative w-10 h-10 rounded-full overflow-hidden border-2 shrink-0 transition-all duration-300 hover:scale-105 ${form.avatar === preset.url ? 'border-cyan-400 scale-105 shadow-[0_0_10px_rgba(34,211,238,0.5)]' : 'border-white/10 hover:border-white/30'}`}
                title={preset.name}
              >
                <img src={preset.url} alt={preset.name} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex flex-col gap-5">
          <label className="block">
            <span className="text-xs font-black uppercase tracking-wider text-gray-400 ml-1">{t('name')}</span>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-2 w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-white placeholder:text-gray-600 focus:outline-none focus:border-purple-500/50 focus:bg-white/10 transition-all text-sm" />
          </label>
          <label className="block">
            <span className="text-xs font-black uppercase tracking-wider text-gray-400 ml-1">{t('email')}</span>
            <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="mt-2 w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-white placeholder:text-gray-600 focus:outline-none focus:border-purple-500/50 focus:bg-white/10 transition-all text-sm" />
          </label>
          <label className="block">
            <span className="text-xs font-black uppercase tracking-wider text-gray-400 ml-1">Plan Membership</span>
            <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="mt-2 w-full rounded-xl bg-[#141414] border border-white/10 px-4 py-3 text-white focus:outline-none focus:border-purple-500/50 focus:bg-white/10 transition-all text-sm">
              <option>Free Listener</option>
              <option>Pro Member</option>
              <option>Studio Member</option>
            </select>
          </label>
          <label className="block mb-4">
            <span className="text-xs font-black uppercase tracking-wider text-gray-400 ml-1">Avatar Image URL</span>
            <input value={form.avatar} onChange={(e) => setForm({ ...form, avatar: e.target.value })} className="mt-2 w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-white placeholder:text-gray-600 focus:outline-none focus:border-purple-500/50 focus:bg-white/10 transition-all text-sm" />
          </label>

          <button type="submit" className="w-full rounded-full bg-gradient-to-r from-cyan-400 to-purple-500 text-black font-black py-4 hover:scale-[1.01] active:scale-[0.99] transition-all shadow-lg shadow-purple-500/20 text-sm">
            Save Changes
          </button>
        </div>
      </motion.form>
    </motion.div>
  );
}

export default function Dashboard() {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const initialTab = location.pathname === '/biblioteca' ? 'library' : (searchParams.get('tab') || 'overview');
  const [activeTab, setActiveTab] = useState(TABS.some((tab) => tab.id === initialTab) ? initialTab : 'overview');
  const [playlists, setPlaylists] = useState([]);
  const [editOpen, setEditOpen] = useState(false);
  const [libFilter, setLibFilter] = useState('all');
  
  const { user, updateUser } = useAuth();
  const { history = [], likes = [], currentTrack, playTrack, isPlaying, toggleLike, isLiked } = usePlayer();
  const { t } = useI18n();

  const tabLabels = {
    overview: t('overview'),
    library: t('library'),
    playlists: t('playlists'),
    history: t('history'),
  };

  useEffect(() => {
    const requestedTab = location.pathname === '/biblioteca' ? 'library' : searchParams.get('tab');
    if (requestedTab && TABS.some((tab) => tab.id === requestedTab)) {
      setActiveTab(requestedTab);
    }
  }, [location.pathname, searchParams]);

  useEffect(() => {
    setSearchParams(activeTab === 'overview' ? {} : { tab: activeTab }, { replace: true });
  }, [activeTab, setSearchParams]);

  useEffect(() => {
    const loadPlaylists = async () => {
      try {
        const response = await deezerApi.getTopPlaylists();
        setPlaylists((response.data || []).slice(0, 10));
      } catch (error) {
        console.error('Unable to load dashboard playlists', error);
      }
    };
    loadPlaylists();
  }, []);

  const profile = user || {
    name: 'Guest User',
    email: 'guest@vibra.local',
    type: 'Free Listener',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=80',
  };

  const topArtist = useMemo(() => {
    const counts = new Map();
    history.forEach((track) => {
      const name = track.artist?.name;
      if (name) counts.set(name, (counts.get(name) || 0) + 1);
    });
    return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || 'Keep discovering';
  }, [history]);

  const switchTab = (tabId) => setActiveTab(tabId);
  const saveProfile = (updates) => {
    updateUser(updates);
  };

  return (
    <div className="px-4 md:px-10 py-10 pb-36 overflow-x-hidden">
      {/* 1. HERO PROFILE CARD */}
      <section className="relative overflow-hidden rounded-[2.5rem] border border-white/5 bg-[#0b0b0b]/60 backdrop-blur-md p-6 md:p-10 mb-8 shadow-2xl">
        <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(34,211,238,0.08),transparent_50%,rgba(168,85,247,0.08))]" />
        
        <div className="relative z-10 flex flex-col lg:flex-row gap-8 lg:items-center justify-between">
          <div className="flex flex-col md:flex-row gap-6 md:items-center">
            {/* Avatar Glow Ring */}
            <div className="relative w-28 h-28 md:w-36 md:h-36 shrink-0 mx-auto md:mx-0">
              <div className="absolute -inset-1.5 rounded-full bg-gradient-to-tr from-cyan-400 to-purple-600 opacity-70 blur-[6px] animate-pulse" />
              <img src={profile.avatar} alt={profile.name} className="relative w-full h-full rounded-full object-cover border-4 border-[#0b0b0b] shadow-inner" />
            </div>
            
            <div className="text-center md:text-left">
              <span className="inline-block px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-[10px] font-black uppercase tracking-[0.2em] text-purple-400 mb-3">
                {profile.type}
              </span>
              <AnimatedTitle className="mb-2" accent="from-white via-cyan-100 to-purple-200">
                {profile.name}
              </AnimatedTitle>
              <p className="text-gray-400 text-sm font-medium">{profile.email}</p>
              
              <div className="flex flex-wrap justify-center md:justify-start gap-3 mt-6">
                <button onClick={() => setEditOpen(true)} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-black font-black text-xs hover:scale-105 active:scale-95 transition-transform shadow-md">
                  <span className="material-symbols-outlined text-[18px]">edit</span>
                  {t('editProfile')}
                </button>
                <button onClick={() => { setActiveTab('library'); setLibFilter('all'); }} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/5 border border-white/10 text-white font-black text-xs hover:bg-white/10 transition-colors">
                  <span className="material-symbols-outlined text-[18px]">library_music</span>
                  YT Library
                </button>
              </div>
            </div>
          </div>

          {/* Quick Stat Indicators */}
          <div className="grid grid-cols-3 gap-3 w-full lg:w-auto lg:min-w-[320px] bg-white/[0.02] border border-white/5 p-4 rounded-3xl backdrop-blur-md">
            <div className="text-center py-2">
              <p className="text-2xl font-black text-white tracking-tight">{likes.length}</p>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mt-1">Likes</p>
            </div>
            <div className="text-center py-2 border-x border-white/5">
              <p className="text-2xl font-black text-white tracking-tight">{history.length}</p>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mt-1">Played</p>
            </div>
            <div className="text-center py-2">
              <p className="text-2xl font-black text-white tracking-tight">{playlists.length}</p>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mt-1">Mixes</p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. STATS OVERVIEW CARDS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        <StatCard icon="favorite" label={t('likedSongs')} value={likes.length} tone="text-pink-500" />
        <StatCard icon="history" label={t('history')} value={history.length} tone="text-emerald-400" />
        <StatCard icon="star" label="Top Artist" value={topArtist} tone="text-purple-400" />
        <StatCard icon="queue_music" label="Suggested Mixes" value={playlists.length || '--'} tone="text-cyan-400" />
      </div>

      {/* 3. STICKY PRIMARY TAB BAR */}
      <div className="sticky top-20 z-30 flex gap-2 overflow-x-auto rounded-[2rem] bg-[#070707]/70 border border-white/5 p-2 mb-8 backdrop-blur-xl [&::-webkit-scrollbar]:hidden">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => switchTab(tab.id)}
            className={`flex items-center gap-2 px-5 py-3 rounded-2xl font-black text-sm whitespace-nowrap transition-all duration-300 ${
              activeTab === tab.id
                ? 'bg-white text-black shadow-md'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]" style={activeTab === tab.id ? { fontVariationSettings: "'FILL' 1" } : {}}>{tab.icon}</span>
            {tabLabels[tab.id] || tab.label}
          </button>
        ))}
      </div>

      {/* 4. TAB DYNAMIC CONTENT */}
      <AnimatePresence mode="wait">
        <motion.section
          key={activeTab}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.25 }}
        >
          {/* A. OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
              {/* History column */}
              <div className="xl:col-span-2">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-2xl font-black text-white tracking-tight">{t('history')}</h2>
                  <button onClick={() => setActiveTab('history')} className="text-xs font-black text-cyan-300 hover:underline">View All</button>
                </div>
                {history.length ? (
                  <div className="flex flex-col gap-3">
                    {history.slice(0, 5).map((track, index) => (
                      <TrackRow key={`hist-row-${track.id}-${index}`} track={track} index={index} tracks={history} currentTrack={currentTrack} isPlaying={isPlaying} playTrack={playTrack} toggleLike={toggleLike} isLiked={isLiked} />
                    ))}
                  </div>
                ) : (
                  <EmptyState icon="music_note" title="No history found" body="Start listening to music previews from Discover or Trending pages." />
                )}
              </div>

              {/* Quick Library Widget */}
              <div>
                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-2xl font-black text-white tracking-tight">Your Library</h2>
                  <button onClick={() => setActiveTab('library')} className="text-xs font-black text-cyan-300 hover:underline">Open</button>
                </div>
                <div className="rounded-[2rem] bg-white/[0.02] border border-white/5 p-6 shadow-xl flex flex-col gap-4">
                  <div className="flex items-center justify-between pb-3.5 border-b border-white/5">
                    <span className="text-gray-400 font-bold text-sm">Liked Songs</span>
                    <span className="text-white font-black text-base">{likes.length}</span>
                  </div>
                  <div className="flex items-center justify-between py-3.5 border-b border-white/5">
                    <span className="text-gray-400 font-bold text-sm">Play history</span>
                    <span className="text-white font-black text-base">{history.length}</span>
                  </div>
                  <div className="flex items-center justify-between pt-3.5">
                    <span className="text-gray-400 font-bold text-sm">Deezer mixes</span>
                    <span className="text-white font-black text-base">{playlists.length}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* B. INTEGRATED LIBRARY TAB (YT MUSIC STYLE) */}
          {activeTab === 'library' && (
            <div>
              {/* Sub filter bubbles */}
              <div className="flex gap-2 pb-6 border-b border-white/5 mb-6 overflow-x-auto [&::-webkit-scrollbar]:hidden">
                {[
                  { id: 'all', label: 'All Library', icon: 'all_inclusive' },
                  { id: 'likes', label: t('likedSongs') || 'Liked Songs', icon: 'favorite' },
                  { id: 'playlists', label: 'Recommended Playlists', icon: 'queue_music' },
                  { id: 'history', label: t('listeningHistory') || 'History', icon: 'history' }
                ].map(pill => (
                  <button
                    key={pill.id}
                    onClick={() => setLibFilter(pill.id)}
                    className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-black border transition-all duration-300 whitespace-nowrap ${
                      libFilter === pill.id
                        ? 'bg-white border-transparent text-[#050505] shadow-[0_0_15px_rgba(255,255,255,0.25)]'
                        : 'bg-white/5 border-white/10 text-gray-300 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    <span className="material-symbols-outlined text-base">{pill.icon}</span>
                    {pill.label}
                  </button>
                ))}
              </div>

              {/* Dynamic sub content */}
              {libFilter === 'all' && (
                <div className="flex flex-col gap-10">
                  {/* Likes Horizontal/List Section */}
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-xl font-black text-white flex items-center gap-2">
                        <span className="material-symbols-outlined text-pink-500">favorite</span>
                        {t('likedSongs')}
                      </h3>
                      <button onClick={() => setLibFilter('likes')} className="text-xs font-black text-cyan-300 hover:underline">View All</button>
                    </div>
                    {likes.length ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {likes.slice(0, 4).map((track, index) => (
                          <TrackRow key={`lib-like-${track.id}`} track={track} index={index} tracks={likes} currentTrack={currentTrack} isPlaying={isPlaying} playTrack={playTrack} toggleLike={toggleLike} isLiked={isLiked} />
                        ))}
                      </div>
                    ) : (
                      <EmptyState icon="favorite" title="No favorites yet" body="Tap a heart icon on any track to populate your library." />
                    )}
                  </div>

                  {/* Playlists Horizontal Grid */}
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-xl font-black text-white flex items-center gap-2">
                        <span className="material-symbols-outlined text-purple-400">queue_music</span>
                        Recommended Mixes
                      </h3>
                      <button onClick={() => setLibFilter('playlists')} className="text-xs font-black text-cyan-300 hover:underline">View All</button>
                    </div>
                    {playlists.length ? (
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                        {playlists.slice(0, 5).map((playlist) => (
                          <button
                            key={playlist.id}
                            onClick={async () => {
                              const response = await deezerApi.getPlaylistTracks(playlist.id);
                              const tracks = (response.data || []).filter((track) => track.preview);
                              if (tracks.length) playTrack(tracks[0], tracks);
                            }}
                            className="group text-left rounded-2xl bg-white/[0.03] border border-white/5 p-3 hover:bg-white/10 hover:border-cyan-300/30 transition-all duration-300"
                          >
                            <div className="aspect-square rounded-xl overflow-hidden mb-3 relative shadow-md">
                              <img src={playlist.picture_medium || playlist.picture} alt={playlist.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 flex items-center justify-center transition-colors">
                                <span className="material-symbols-outlined opacity-0 group-hover:opacity-100 w-10 h-10 rounded-full bg-cyan-300 text-black flex items-center justify-center transition-opacity" style={{ fontVariationSettings: "'FILL' 1" }}>play_arrow</span>
                              </div>
                            </div>
                            <h4 className="font-bold text-sm text-white truncate">{playlist.title}</h4>
                            <p className="text-xs text-gray-400 truncate mt-1">By {playlist.user?.name || 'Deezer'}</p>
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="text-gray-400 text-sm">No playlists loadable at the moment.</div>
                    )}
                  </div>

                  {/* History horizontal summary */}
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-xl font-black text-white flex items-center gap-2">
                        <span className="material-symbols-outlined text-emerald-400">history</span>
                        Recently Played
                      </h3>
                      <button onClick={() => setLibFilter('history')} className="text-xs font-black text-cyan-300 hover:underline">View All</button>
                    </div>
                    {history.length ? (
                      <div className="flex flex-col gap-3">
                        {history.slice(0, 3).map((track, index) => (
                          <TrackRow key={`lib-hist-${track.id}-${index}`} track={track} index={index} tracks={history} currentTrack={currentTrack} isPlaying={isPlaying} playTrack={playTrack} toggleLike={toggleLike} isLiked={isLiked} />
                        ))}
                      </div>
                    ) : (
                      <EmptyState icon="history" title="Nothing played yet" body="Your recently played tracks list is currently empty." />
                    )}
                  </div>
                </div>
              )}

              {libFilter === 'likes' && (
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <h3 className="text-xl font-black text-white flex items-center gap-2">
                      <span className="material-symbols-outlined text-pink-500">favorite</span>
                      {t('likedSongs')}
                    </h3>
                    <span className="text-gray-400 text-xs font-bold">{likes.length} tracks</span>
                  </div>
                  {likes.length ? (
                    <div className="flex flex-col gap-3">
                      {likes.map((track, index) => (
                        <TrackRow key={`full-like-${track.id}`} track={track} index={index} tracks={likes} currentTrack={currentTrack} isPlaying={isPlaying} playTrack={playTrack} toggleLike={toggleLike} isLiked={isLiked} />
                      ))}
                    </div>
                  ) : (
                    <EmptyState icon="favorite" title="No favorites found" body="Hit the heart icon on any music preview across Vibra to add it here." />
                  )}
                </div>
              )}

              {libFilter === 'playlists' && (
                <div>
                  <h3 className="text-xl font-black text-white mb-5 flex items-center gap-2">
                    <span className="material-symbols-outlined text-purple-400">queue_music</span>
                    Recommended Playlists
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
                    {playlists.map((playlist) => (
                      <button
                        key={playlist.id}
                        onClick={async () => {
                          const response = await deezerApi.getPlaylistTracks(playlist.id);
                          const tracks = (response.data || []).filter((track) => track.preview);
                          if (tracks.length) playTrack(tracks[0], tracks);
                        }}
                        className="group text-left rounded-2xl bg-white/[0.03] border border-white/5 p-3 hover:bg-white/10 hover:border-cyan-300/40 transition-all duration-300"
                      >
                        <div className="aspect-square rounded-xl overflow-hidden mb-3 relative shadow-md">
                          <img src={playlist.picture_medium || playlist.picture} alt={playlist.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 flex items-center justify-center transition-colors">
                            <span className="material-symbols-outlined opacity-0 group-hover:opacity-100 w-12 h-12 rounded-full bg-cyan-300 text-black flex items-center justify-center transition-opacity" style={{ fontVariationSettings: "'FILL' 1" }}>play_arrow</span>
                          </div>
                        </div>
                        <h4 className="font-black text-white text-sm truncate">{playlist.title}</h4>
                        <p className="text-xs text-gray-400 truncate mt-1">{playlist.user?.name || 'Deezer'}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {libFilter === 'history' && (
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <h3 className="text-xl font-black text-white flex items-center gap-2">
                      <span className="material-symbols-outlined text-emerald-400">history</span>
                      {t('listeningHistory')}
                    </h3>
                    <span className="text-gray-400 text-xs font-bold">{history.length} tracks</span>
                  </div>
                  {history.length ? (
                    <div className="flex flex-col gap-3">
                      {history.map((track, index) => (
                        <TrackRow key={`full-hist-${track.id}-${index}`} track={track} index={index} tracks={history} currentTrack={currentTrack} isPlaying={isPlaying} playTrack={playTrack} toggleLike={toggleLike} isLiked={isLiked} />
                      ))}
                    </div>
                  ) : (
                    <EmptyState icon="history" title="History is empty" body="Play preview snippets from Discover or Artists pages to see them here." />
                  )}
                </div>
              )}
            </div>
          )}

          {/* C. PLAYLISTS TAB */}
          {activeTab === 'playlists' && (
            <div>
              <h2 className="text-2xl font-black text-white mb-5 tracking-tight">Recommended Playlists</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-5 gap-5">
                {playlists.map((playlist) => (
                  <button key={playlist.id} onClick={async () => {
                    const response = await deezerApi.getPlaylistTracks(playlist.id);
                    const tracks = (response.data || []).filter((track) => track.preview);
                    if (tracks.length) playTrack(tracks[0], tracks);
                  }} className="group text-left rounded-2xl bg-white/[0.04] border border-white/10 p-3 hover:bg-white/10 hover:border-cyan-300/40 transition-all duration-300">
                    <div className="aspect-square rounded-xl overflow-hidden mb-3 relative shadow-md">
                      <img src={playlist.picture_medium || playlist.picture} alt={playlist.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 flex items-center justify-center transition-colors">
                        <span className="material-symbols-outlined opacity-0 group-hover:opacity-100 w-12 h-12 rounded-full bg-cyan-300 text-black flex items-center justify-center transition-opacity" style={{ fontVariationSettings: "'FILL' 1" }}>play_arrow</span>
                      </div>
                    </div>
                    <h3 className="font-black text-white truncate text-sm">{playlist.title}</h3>
                    <p className="text-xs text-gray-400 truncate mt-1">{playlist.user?.name || 'Deezer'}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* D. HISTORY TAB */}
          {activeTab === 'history' && (
            <div>
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-2xl font-black text-white tracking-tight">{t('listeningHistory')}</h2>
                <span className="text-gray-400 text-xs font-bold">{history.length} {t('tracks')}</span>
              </div>
              {history.length ? (
                <div className="flex flex-col gap-3">
                  {history.map((track, index) => (
                    <TrackRow key={`history-tab-row-${track.id}-${index}`} track={track} index={index} tracks={history} currentTrack={currentTrack} isPlaying={isPlaying} playTrack={playTrack} toggleLike={toggleLike} isLiked={isLiked} />
                  ))}
                </div>
              ) : (
                <EmptyState icon="history" title="Your history is empty" body="Listening to any track preview across Vibra automatically builds up your history list." />
              )}
            </div>
          )}
        </motion.section>
      </AnimatePresence>

      <AnimatePresence>
        {editOpen && <EditProfileModal user={profile} onClose={() => setEditOpen(false)} onSave={saveProfile} />}
      </AnimatePresence>
    </div>
  );
}
