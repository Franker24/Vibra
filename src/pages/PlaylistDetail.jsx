import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { deezerApi } from '../api/deezer';
import { usePlayer } from '../context/PlayerContext';
import GlassCard from '../components/ui/GlassCard';
import AnimatedTitle from '../components/ui/AnimatedTitle';

export default function PlaylistDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [playlist, setPlaylist] = useState(null);
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(true);
  const { playTrack, currentTrack, isPlaying, toggleLike, isLiked } = usePlayer();

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // We only have the playlist ID, so let's fetch tracks. 
        // The API returns the playlist object when requesting tracks sometimes, or we can use the first track's album info as a fallback.
        // Actually, fetching /playlist/:id gives the full playlist + tracks. We don't have that endpoint mapped exactly but getPlaylistTracks usually returns tracks data. Let's add full playlist fetch if needed, but for now we rely on the tracks data.
        // Let's assume deezerApi.getPlaylistTracks(id) returns tracks.
        const tracksRes = await deezerApi.getPlaylistTracks(id, 120);
        setTracks((tracksRes.data || []).filter((track) => track.preview));
        
        // As a trick, we can get basic info from the response or just fetch the playlist directly (we should add getPlaylist to api).
        // For now, let's fetch the full playlist directly using fetchDeezer('/playlist/' + id)
        const fullPlaylist = await deezerApi.getPlaylist(id);
        setPlaylist(fullPlaylist);
      } catch (err) {
        console.error("Error fetching playlist details:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  if (loading) {
    return (
      <div className="py-xl px-margin-mobile md:px-margin-desktop min-h-[70vh] flex flex-col items-center justify-center">
        <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="pt-xl pb-32 overflow-x-hidden">
      
      {/* HEADER */}
      {playlist && (
        <section className="px-margin-mobile md:px-margin-desktop py-lg">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative w-full h-[300px] md:h-[400px] rounded-[2rem] overflow-hidden glass-card shadow-2xl mb-12 flex items-end p-8"
          >
            {playlist.picture_xl ? (
              <img src={playlist.picture_xl} alt={playlist.title} className="absolute inset-0 w-full h-full object-cover opacity-50" />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-purple-900 to-black"></div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-black/40 to-transparent"></div>
            
            <button 
              onClick={() => navigate(-1)}
              className="absolute top-6 left-6 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md flex items-center justify-center text-white transition-colors z-10"
            >
              <span className="material-symbols-outlined">arrow_back</span>
            </button>

            <div className="relative z-10 flex flex-col md:flex-row gap-6 items-end w-full">
              <div className="w-32 h-32 md:w-48 md:h-48 shrink-0 rounded-xl overflow-hidden shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
                 <img src={playlist.picture_medium || playlist.picture} alt={playlist.title} className="w-full h-full object-cover"/>
              </div>
              <div className="flex-1 min-w-0 max-w-full">
                <AnimatedTitle align="left" eyebrow="Playlist" accent="from-white via-cyan-300 to-purple-400" className="text-3xl md:text-5xl mb-2">
                  {playlist.title}
                </AnimatedTitle>
                <p className="text-gray-300 font-medium">{playlist.description}</p>
                <p className="text-gray-400 text-sm mt-2">{tracks.length} playable previews • {playlist.fans} fans</p>
              </div>
            </div>
          </motion.div>
        </section>
      )}

      {/* TRACKS LIST */}
      <section className="px-margin-mobile md:px-margin-desktop">
        <div className="flex items-center gap-6 mb-8">
           <button 
              onClick={() => tracks.length > 0 && playTrack(tracks[0], tracks)}
              className="w-14 h-14 rounded-full bg-primary text-[#0a0a0a] flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-[0_0_20px_rgba(0,238,252,0.4)] shrink-0"
            >
              <span className="material-symbols-outlined text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                play_arrow
              </span>
           </button>
           <AnimatedTitle align="left" accent="from-primary to-purple-400" className="mb-0 text-2xl">
             Tracks
           </AnimatedTitle>
        </div>
        
        {tracks.length === 0 ? (
          <p className="text-gray-400">No tracks found for this playlist.</p>
        ) : (
          <div className="flex flex-col gap-2">
            {tracks.map((track, i) => (
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.02 }}
                key={track.id} 
              >
                <GlassCard 
                  hover
                  className={`flex items-center gap-4 p-3 rounded-xl cursor-pointer transition-colors ${currentTrack && String(currentTrack.id) === String(track.id) ? 'bg-white/10 border-primary/50' : 'border-transparent'}`}
                  onClick={() => playTrack(track, tracks)}
                >
                  <div className="w-8 text-center text-gray-500 font-medium text-sm">{i + 1}</div>
                  <div className="w-12 h-12 rounded-md overflow-hidden relative">
                    <img src={track.album?.cover_small || playlist?.picture_small} alt={track.title} className="w-full h-full object-cover"/>
                    {currentTrack && String(currentTrack.id) === String(track.id) && isPlaying && (
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                        <span className="material-symbols-outlined text-primary">equalizer</span>
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className={`font-bold truncate ${currentTrack && String(currentTrack.id) === String(track.id) ? 'text-primary' : 'text-white'}`}>{track.title}</h4>
                    <p className="text-sm text-gray-400 truncate">{track.artist?.name}</p>
                  </div>
                  <div className="text-sm text-gray-500 mr-4">
                    {Math.floor(track.duration / 60)}:{(track.duration % 60).toString().padStart(2, '0')}
                  </div>
                  <button 
                    onClick={(e) => { e.stopPropagation(); toggleLike(track); }}
                    className="material-symbols-outlined hover:scale-110 active:scale-95 transition-all text-xl"
                    style={{ color: isLiked(track.id) ? '#ec4899' : '#9ca3af', fontVariationSettings: isLiked(track.id) ? "'FILL' 1" : "'FILL' 0" }}
                  >
                    favorite
                  </button>
                </GlassCard>
              </motion.div>
            ))}
          </div>
        )}
      </section>

    </div>
  );
}
