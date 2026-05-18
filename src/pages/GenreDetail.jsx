import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { deezerApi } from '../api/deezer';
import { usePlayer } from '../context/PlayerContext';

export default function GenreDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [artists, setArtists] = useState([]);
  const [tracks, setTracks] = useState([]);
  const [genreInfo, setGenreInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const { playTrack, currentTrack, isPlaying, toggleLike, isLiked } = usePlayer();

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const genreRes = await deezerApi.getGenres();
        const specificGenre = genreRes.data.find(g => g.id.toString() === id);
        const genreName = specificGenre ? specificGenre.name : 'Genre';
        setGenreInfo(specificGenre || { name: 'Genre', picture_xl: '' });

        // Fetch playlists related to the genre to extract 100% accurate artists and top tracks
        const searchRes = await deezerApi.searchPlaylists(genreName);
        if (searchRes.data && searchRes.data.length > 0) {
          const topPlaylist = searchRes.data[0];
          const playlistData = await deezerApi.getPlaylist(topPlaylist.id);
          
          if (playlistData.tracks && playlistData.tracks.data) {
            const playableTracks = playlistData.tracks.data.filter((track) => track.preview);
            setTracks(playableTracks.slice(0, 20));
            
            // Extract unique artists
            const uniqueArtistsMap = new Map();
            playlistData.tracks.data.forEach(track => {
              if (!uniqueArtistsMap.has(track.artist.id)) {
                uniqueArtistsMap.set(track.artist.id, track.artist);
              }
            });
            setArtists(Array.from(uniqueArtistsMap.values()).slice(0, 20));
          } else {
             // Fallback
             const artistsRes = await deezerApi.getGenreArtists(id);
             setArtists(artistsRes.data || []);
          }
        } else {
           const artistsRes = await deezerApi.getGenreArtists(id);
           setArtists(artistsRes.data || []);
        }

      } catch (err) {
        console.error("Error fetching genre details:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  if (loading) {
    return (
      <div className="py-xl px-margin-mobile md:px-margin-desktop min-h-[70vh] flex flex-col items-center justify-center">
        <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="pt-xl pb-32 overflow-x-hidden">
      
      {/* HEADER */}
      {genreInfo && (
        <section className="px-margin-mobile md:px-margin-desktop py-lg">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative w-full h-[300px] md:h-[400px] rounded-[2rem] overflow-hidden glass-card shadow-2xl mb-12"
          >
            {genreInfo.picture_xl ? (
              <img src={genreInfo.picture_xl} alt={genreInfo.name} className="absolute inset-0 w-full h-full object-cover opacity-60 mix-blend-luminosity" />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-purple-900 to-black"></div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-black/40 to-transparent"></div>
            
            <button 
              onClick={() => navigate('/genres')}
              className="absolute top-6 left-6 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md flex items-center justify-center text-white transition-colors"
            >
              <span className="material-symbols-outlined">arrow_back</span>
            </button>

            <div className="absolute bottom-10 left-10">
              <span className="text-sm font-bold text-purple-400 tracking-widest uppercase mb-2 block">Genre</span>
              <h1 className="text-5xl md:text-7xl font-black text-white">{genreInfo.name}</h1>
            </div>
          </motion.div>
        </section>
      )}

      <div className="px-margin-mobile md:px-margin-desktop grid grid-cols-1 lg:grid-cols-3 gap-12">
        
        {/* LEFT COL: TOP TRACKS */}
        <div className="lg:col-span-1">
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
             <span className="material-symbols-outlined text-purple-500">play_circle</span>
             Essential Tracks
          </h2>
          
          {tracks.length === 0 ? (
            <p className="text-gray-400">No tracks available.</p>
          ) : (
            <div className="flex flex-col gap-3">
              {tracks.map((track, i) => (
                <div 
                  key={track.id}
                  onClick={() => playTrack(track, tracks)}
                  className="flex items-center gap-3 p-3 rounded-2xl bg-white/5 hover:bg-white/10 transition-colors cursor-pointer border border-transparent hover:border-purple-500/30 group"
                >
                  <div className="w-12 h-12 rounded-xl overflow-hidden relative shrink-0">
                    <img src={track.album?.cover_small || track.album?.cover} alt={track.title} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <span className="material-symbols-outlined text-white text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                        {currentTrack?.id === track.id && isPlaying ? 'pause' : 'play_arrow'}
                      </span>
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className={`text-sm font-bold truncate ${currentTrack?.id === track.id ? 'text-purple-400' : 'text-white'}`}>{track.title}</h4>
                    <p className="text-xs text-gray-400 truncate">{track.artist?.name}</p>
                  </div>
                  <button 
                    onClick={(e) => { e.stopPropagation(); toggleLike(track); }}
                    className="material-symbols-outlined hover:scale-110 active:scale-95 transition-all text-xl"
                    style={{ color: isLiked(track.id) ? '#ec4899' : '#9ca3af', fontVariationSettings: isLiked(track.id) ? "'FILL' 1" : "'FILL' 0" }}
                  >
                    favorite
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* RIGHT COL: TOP ARTISTS GRID */}
        <div className="lg:col-span-2">
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
             <span className="material-symbols-outlined text-cyan-400">artist</span>
             Top Artists
          </h2>
          
          {artists.length === 0 ? (
            <p className="text-gray-400">No artists found for this genre.</p>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {artists.map((artist, i) => (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  key={artist.id} 
                  className="group cursor-pointer flex flex-col"
                >
                  <div className="aspect-square rounded-[2rem] overflow-hidden mb-4 relative shadow-[0_0_20px_rgba(0,0,0,0.5)] border border-white/5 group-hover:border-purple-500/50 transition-colors">
                    <img 
                      src={artist.picture_xl || artist.picture_big || artist.picture_medium || artist.picture || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'} 
                      alt={artist.name} 
                      onError={(e) => { e.target.onerror = null; e.target.src = 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'; }}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 opacity-90 group-hover:opacity-100 mix-blend-luminosity group-hover:mix-blend-normal"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60"></div>
                  </div>
                  <h3 className="font-bold text-base text-center text-white group-hover:text-purple-400 transition-colors truncate px-2">{artist.name}</h3>
                </motion.div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
