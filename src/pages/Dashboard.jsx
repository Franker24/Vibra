import { useEffect, useMemo, useState } from 'react';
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
    <div className="rounded-2xl bg-white/5 border border-white/10 p-5 min-h-[132px] flex flex-col justify-between">
      <span className={`material-symbols-outlined ${tone}`}>{icon}</span>
      <div>
        <p className="text-3xl font-black text-white truncate">{value}</p>
        <p className="text-xs font-bold uppercase tracking-wider text-gray-400 mt-1">{label}</p>
      </div>
    </div>
  );
}

function TrackRow({ track, index, tracks, currentTrack, isPlaying, playTrack, toggleLike, isLiked }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.035, 0.25) }}
      onClick={() => playTrack(track, tracks)}
      className={`flex items-center gap-3 md:gap-4 p-3 rounded-2xl cursor-pointer transition-all border ${
        currentTrack?.id === track.id ? 'bg-cyan-300/10 border-cyan-300/40' : 'bg-white/[0.03] border-white/5 hover:bg-white/10 hover:border-white/10'
      }`}
    >
      <div className="hidden sm:block w-7 text-center text-gray-500 font-black">{index + 1}</div>
      <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0 bg-white/5 relative">
        <img src={track.album?.cover_small || track.album?.cover_medium || track.picture_small} alt={track.title} className="w-full h-full object-cover" />
        {currentTrack?.id === track.id && isPlaying && (
          <div className="absolute inset-0 bg-black/55 flex items-center justify-center">
            <span className="material-symbols-outlined text-cyan-300" style={{ fontVariationSettings: "'FILL' 1" }}>equalizer</span>
          </div>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <h4 className={`font-bold truncate ${currentTrack?.id === track.id ? 'text-cyan-300' : 'text-white'}`}>{track.title}</h4>
        <p className="text-sm text-gray-400 truncate">{track.artist?.name} {track.album?.title ? `- ${track.album.title}` : ''}</p>
      </div>
      <div className="hidden md:block text-sm text-gray-500">
        {track.duration ? `${Math.floor(track.duration / 60)}:${(track.duration % 60).toString().padStart(2, '0')}` : '0:30'}
      </div>
      <button
        onClick={(e) => { e.stopPropagation(); toggleLike(track); }}
        className="material-symbols-outlined hover:scale-110 active:scale-95 transition-all text-xl"
        style={{ color: isLiked(track.id) ? '#ec4899' : '#9ca3af', fontVariationSettings: isLiked(track.id) ? "'FILL' 1" : "'FILL' 0" }}
      >
        favorite
      </button>
    </motion.div>
  );
}

function EmptyState({ icon, title, body }) {
  return (
    <div className="py-16 px-6 rounded-2xl bg-white/[0.03] border border-white/10 text-center">
      <span className="material-symbols-outlined text-5xl text-white/15 mb-4">{icon}</span>
      <h3 className="text-xl font-black text-white">{title}</h3>
      <p className="text-gray-400 mt-2 max-w-md mx-auto">{body}</p>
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

  const submit = (e) => {
    e.preventDefault();
    onSave(form);
    onClose();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[120] bg-black/75 backdrop-blur-xl flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.form
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 24, scale: 0.96 }}
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-3xl bg-[#101010] border border-white/10 shadow-2xl p-6"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-black text-white">{t('editProfile')}</h2>
          <button type="button" onClick={onClose} className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="flex items-center gap-4 mb-6">
          <img src={form.avatar || 'https://via.placeholder.com/150'} alt="" className="w-20 h-20 rounded-full object-cover bg-white/5" />
          <div className="text-sm text-gray-400">Your changes are saved locally and update the dashboard instantly.</div>
        </div>

        <label className="block mb-4">
          <span className="text-sm font-bold text-gray-300">{t('name')}</span>
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-2 w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-white focus:outline-none focus:border-cyan-300/60" />
        </label>
        <label className="block mb-4">
          <span className="text-sm font-bold text-gray-300">{t('email')}</span>
          <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="mt-2 w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-white focus:outline-none focus:border-cyan-300/60" />
        </label>
        <label className="block mb-4">
          <span className="text-sm font-bold text-gray-300">Plan</span>
          <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="mt-2 w-full rounded-xl bg-[#181818] border border-white/10 px-4 py-3 text-white focus:outline-none focus:border-cyan-300/60">
            <option>Free Listener</option>
            <option>Pro Member</option>
            <option>Studio Member</option>
          </select>
        </label>
        <label className="block mb-6">
          <span className="text-sm font-bold text-gray-300">Avatar URL</span>
          <input value={form.avatar} onChange={(e) => setForm({ ...form, avatar: e.target.value })} className="mt-2 w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-white focus:outline-none focus:border-cyan-300/60" />
        </label>

        <button className="w-full rounded-full bg-white text-black font-black py-3.5 hover:scale-[1.01] active:scale-[0.99] transition-transform">{t('editProfile')}</button>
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
  const { user, updateUser, login } = useAuth();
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
    if (!user) login({ email: updates.email });
    updateUser(updates);
  };

  return (
    <div className="px-4 md:px-10 py-10 pb-32 overflow-x-hidden">
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#0b0b0b]/90 p-5 md:p-8 mb-8">
        <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(34,211,238,0.14),transparent_40%,rgba(236,72,153,0.1))]" />
        <div className="relative z-10 flex flex-col lg:flex-row gap-7 lg:items-end justify-between">
          <div className="flex flex-col md:flex-row gap-6 md:items-end">
            <div className="relative w-32 h-32 md:w-44 md:h-44 shrink-0">
              <div className="absolute -inset-2 rounded-full bg-gradient-to-tr from-cyan-300 to-fuchsia-500 opacity-60 blur-sm" />
              <img src={profile.avatar} alt={profile.name} className="relative w-full h-full rounded-full object-cover border-4 border-[#0b0b0b]" />
            </div>
            <div>
              <AnimatedTitle eyebrow={profile.type} className="mb-4" accent="from-white via-cyan-200 to-fuchsia-300">
                {profile.name}
              </AnimatedTitle>
              <p className="text-gray-400 max-w-2xl">{profile.email}</p>
              <div className="flex flex-wrap gap-3 mt-5">
                <button onClick={() => setEditOpen(true)} className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white text-black font-black hover:scale-105 active:scale-95 transition-transform">
                  <span className="material-symbols-outlined text-[20px]">edit</span>
                  {t('editProfile')}
                </button>
                <button onClick={() => setActiveTab('library')} className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white/10 border border-white/10 text-white font-bold hover:bg-white/15 transition-colors">
                  <span className="material-symbols-outlined text-[20px]">library_music</span>
                  {t('openLibrary')}
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 min-w-full lg:min-w-[360px]">
            <div className="rounded-2xl bg-white/5 border border-white/10 p-4 text-center">
              <p className="text-3xl font-black text-white">{likes.length}</p>
              <p className="text-xs text-gray-400 font-bold uppercase">Likes</p>
            </div>
            <div className="rounded-2xl bg-white/5 border border-white/10 p-4 text-center">
              <p className="text-3xl font-black text-white">{history.length}</p>
              <p className="text-xs text-gray-400 font-bold uppercase">Played</p>
            </div>
            <div className="rounded-2xl bg-white/5 border border-white/10 p-4 text-center">
              <p className="text-3xl font-black text-white">{playlists.length}</p>
              <p className="text-xs text-gray-400 font-bold uppercase">Mixes</p>
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard icon="favorite" label={t('likedSongs')} value={likes.length} tone="text-pink-400" />
        <StatCard icon="history" label={t('history')} value={history.length} />
        <StatCard icon="artist" label="Top Artist" value={topArtist} tone="text-purple-300" />
        <StatCard icon="queue_music" label="Suggested Mixes" value={playlists.length || '--'} tone="text-emerald-300" />
      </div>

      <div className="sticky top-20 z-30 flex gap-2 overflow-x-auto rounded-2xl bg-[#070707]/80 border border-white/10 p-2 mb-8 backdrop-blur-xl [&::-webkit-scrollbar]:hidden">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => switchTab(tab.id)}
            className={`flex items-center gap-2 px-5 py-3 rounded-xl font-black whitespace-nowrap transition-all ${
              activeTab === tab.id ? 'bg-white text-black' : 'text-gray-400 hover:text-white hover:bg-white/10'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]" style={activeTab === tab.id ? { fontVariationSettings: "'FILL' 1" } : {}}>{tab.icon}</span>
            {tabLabels[tab.id] || tab.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.section
          key={activeTab}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.25 }}
        >
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
              <div className="xl:col-span-2">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-2xl font-black text-white">{t('history')}</h2>
                  <button onClick={() => setActiveTab('history')} className="text-sm font-black text-cyan-300 hover:text-white">View all</button>
                </div>
                {history.length ? (
                  <div className="flex flex-col gap-3">
                    {history.slice(0, 6).map((track, index) => (
                      <TrackRow key={`${track.id}-${index}`} track={track} index={index} tracks={history} currentTrack={currentTrack} isPlaying={isPlaying} playTrack={playTrack} toggleLike={toggleLike} isLiked={isLiked} />
                    ))}
                  </div>
                ) : (
                  <EmptyState icon="music_note" title="No plays yet" body="Play something from Discover or Trending and it will appear here." />
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-2xl font-black text-white">{t('library')}</h2>
                  <button onClick={() => setActiveTab('library')} className="text-sm font-black text-cyan-300 hover:text-white">Open</button>
                </div>
                <div className="rounded-3xl bg-white/[0.04] border border-white/10 p-5">
                  <div className="flex items-center justify-between pb-4 border-b border-white/10">
                    <span className="text-gray-400 font-bold">Favorite tracks</span>
                    <span className="text-white font-black">{likes.length}</span>
                  </div>
                  <div className="flex items-center justify-between py-4 border-b border-white/10">
                    <span className="text-gray-400 font-bold">Play history</span>
                    <span className="text-white font-black">{history.length}</span>
                  </div>
                  <div className="flex items-center justify-between pt-4">
                    <span className="text-gray-400 font-bold">Deezer mixes</span>
                    <span className="text-white font-black">{playlists.length}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'library' && (
            <div>
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-2xl font-black text-white">{t('likedSongs')}</h2>
                <span className="text-gray-400 font-bold">{likes.length} {t('tracks')}</span>
              </div>
              {likes.length ? (
                <div className="flex flex-col gap-3">
                  {likes.map((track, index) => (
                    <TrackRow key={`${track.id}-${index}`} track={track} index={index} tracks={likes} currentTrack={currentTrack} isPlaying={isPlaying} playTrack={playTrack} toggleLike={toggleLike} isLiked={isLiked} />
                  ))}
                </div>
              ) : (
                <EmptyState icon="favorite" title="No favorites yet" body="Tap a heart on any track and your Library inside Dashboard will fill up." />
              )}
            </div>
          )}

          {activeTab === 'playlists' && (
            <div>
              <h2 className="text-2xl font-black text-white mb-5">Recommended Playlists</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-5 gap-5">
                {playlists.map((playlist) => (
                  <button key={playlist.id} onClick={async () => {
                    const response = await deezerApi.getPlaylistTracks(playlist.id);
                    const tracks = (response.data || []).filter((track) => track.preview);
                    if (tracks.length) playTrack(tracks[0], tracks);
                  }} className="group text-left rounded-2xl bg-white/[0.04] border border-white/10 p-3 hover:bg-white/10 hover:border-cyan-300/40 transition-all">
                    <div className="aspect-square rounded-xl overflow-hidden mb-3 relative">
                      <img src={playlist.picture_medium || playlist.picture} alt={playlist.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 flex items-center justify-center transition-colors">
                        <span className="material-symbols-outlined opacity-0 group-hover:opacity-100 w-12 h-12 rounded-full bg-cyan-300 text-black flex items-center justify-center transition-opacity" style={{ fontVariationSettings: "'FILL' 1" }}>play_arrow</span>
                      </div>
                    </div>
                    <h3 className="font-black text-white truncate">{playlist.title}</h3>
                    <p className="text-sm text-gray-400 truncate">{playlist.user?.name || 'Deezer'}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'history' && (
            <div>
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-2xl font-black text-white">{t('listeningHistory')}</h2>
                <span className="text-gray-400 font-bold">{history.length} {t('tracks')}</span>
              </div>
              {history.length ? (
                <div className="flex flex-col gap-3">
                  {history.map((track, index) => (
                    <TrackRow key={`${track.id}-${index}`} track={track} index={index} tracks={history} currentTrack={currentTrack} isPlaying={isPlaying} playTrack={playTrack} toggleLike={toggleLike} isLiked={isLiked} />
                  ))}
                </div>
              ) : (
                <EmptyState icon="history" title="Your history is empty" body="Start listening and Dashboard will remember the previews you play." />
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
