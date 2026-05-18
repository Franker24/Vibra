import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { deezerApi } from '../api/deezer';
import { usePlayer } from '../context/PlayerContext';

export default function Artists() {
  const [data, setData] = useState({
    main: [],      
    radar: [],     
    similar: []    
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeArtist, setActiveArtist] = useState(null);
  const [artistTracks, setArtistTracks] = useState([]);
  const [artistAlbums, setArtistAlbums] = useState([]);
  const [loadingTracks, setLoadingTracks] = useState(false);
  const { playTrack, currentTrack, isPlaying, isLiked, toggleLike } = usePlayer();

  // Prevent background scroll when modal is active
  useEffect(() => {
    if (activeArtist) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [activeArtist]);

  useEffect(() => {
    const fetchAllData = async () => {
      setLoading(true);

      try {
        // 1. Main Chart (Hero, Bento, Top 10)
        const chartData = await deezerApi.getTopArtists();
        
        // 2. Radar (Search for emerging/indie artists)
        const radarData = await deezerApi.search('indie');
        
        // Extract unique artists from track search
        const uniqueRadarArtists = [];
        const artistIds = new Set();
        (radarData.data || []).forEach(track => {
          if (!artistIds.has(track.artist.id)) {
            artistIds.add(track.artist.id);
            uniqueRadarArtists.push(track.artist);
          }
        });

        // 3. Similares (Basado en el currentTrack o el primer artista del chart)
        const topArtistId = chartData.data[0].id;
        const similarData = await fetch(`https://corsproxy.io/?${encodeURIComponent(`https://api.deezer.com/artist/${topArtistId}/related`)}`).then(res => res.json());

        setData({
          main: chartData.data,
          radar: uniqueRadarArtists.slice(0, 10),
          similar: similarData.data ? similarData.data.slice(0, 6) : [],
          defaultSimilarId: topArtistId
        });

        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    fetchAllData();
  }, []);

  // Update similar artists when currentTrack changes
  useEffect(() => {
    if (!currentTrack || !currentTrack.artist) return;
    
    const fetchSimilarToCurrent = async () => {
      try {
        const similarData = await fetch(`https://corsproxy.io/?${encodeURIComponent(`https://api.deezer.com/artist/${currentTrack.artist.id}/related`)}`).then(res => res.json());
        if (similarData.data) {
          setData(prev => ({
            ...prev,
            similar: similarData.data.slice(0, 6)
          }));
        }
      } catch (err) {
        console.error("Failed to fetch similar artists for current track", err);
      }
    };
    
    fetchSimilarToCurrent();
  }, [currentTrack]);

  // Drag to scroll logic for Radar Vibra
  const radarRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);

  const startDrag = (e) => {
    setIsDragging(true);
    setStartX(e.pageX - radarRef.current.offsetLeft);
    setScrollLeft(radarRef.current.scrollLeft);
  };
  const stopDrag = () => setIsDragging(false);
  const onDrag = (e) => {
    if (!isDragging) return;
    e.preventDefault();
    const x = e.pageX - radarRef.current.offsetLeft;
    const walk = (x - startX) * 2; // Scroll-fast
    radarRef.current.scrollLeft = scrollLeft - walk;
  };

  const openArtistModal = async (artist) => {
    setActiveArtist(artist);
    setLoadingTracks(true);
    try {
      const topData = await fetch(`https://corsproxy.io/?${encodeURIComponent(`https://api.deezer.com/artist/${artist.id}/top?limit=5`)}`).then(res => res.json());
      const albumsData = await fetch(`https://corsproxy.io/?${encodeURIComponent(`https://api.deezer.com/artist/${artist.id}/albums?limit=10`)}`).then(res => res.json());
      setArtistTracks(topData.data || []);
      setArtistAlbums(albumsData.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingTracks(false);
    }
  };

  const closeArtistModal = () => {
    setActiveArtist(null);
    setArtistTracks([]);
    setArtistAlbums([]);
  };

  // Formateador de números (ej: 4200000 -> 4.2M)
  const formatFans = (num) => {
    if (!num) return '100k'; // Fallback if API doesn't return fans
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'k';
    return num;
  };

  if (loading) {
    return (
      <div className="pt-xl pb-32 px-margin-mobile md:px-margin-desktop min-h-[70vh] flex items-center justify-center">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-secondary-fixed-dim border-t-transparent rounded-full animate-spin"></div>
          <p className="text-outline font-label-md">Sintonizando frecuencias...</p>
        </div>
      </div>
    );
  }

  if (error) return <div className="p-xl text-center text-red-400">{error}</div>;

  // Distribución de datos
  const heroArtist = data.main[0];
  const topStars = data.main.slice(1, 5); // Cambiado a 4 cards
  const top10Artists = data.main.slice(5, 15);

  return (
    <div className="pt-xl pb-32 overflow-x-hidden relative">

      {/* 1. HERO ARTIST SPOTLIGHT */}
      {heroArtist && (
        <section className="px-4 md:px-10 py-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={() => openArtistModal(heroArtist)}
            className="relative w-full aspect-[21/9] md:aspect-[25/9] rounded-[2.5rem] overflow-hidden glass-card group cursor-pointer shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-white/5"
          >
            <img
              className="w-full h-full object-cover scale-105 group-hover:scale-100 transition-transform duration-1000 opacity-80 mix-blend-luminosity"
              alt={heroArtist.name}
              src={heroArtist.picture_xl || heroArtist.picture}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-black/40 to-transparent mix-blend-multiply"></div>
            <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent"></div>

            <div className="absolute bottom-lg left-lg right-lg flex flex-col md:flex-row justify-between items-end gap-md">
              <div>
                <div className="flex items-center gap-xs mb-xs">
                  <span className="material-symbols-outlined text-primary verified-glow" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>
                  <span className="font-label-sm text-label-sm text-primary tracking-widest uppercase">Global #1</span>
                </div>
                <h1 className="font-display-lg text-6xl md:text-8xl text-white font-black uppercase drop-shadow-2xl">{heroArtist.name}</h1>
              </div>
              <div className="flex gap-sm">
                <button 
                  onClick={(e) => { e.stopPropagation(); }}
                  className="px-lg py-sm rounded-full bg-white text-black font-bold transition-all hover:scale-105 active:scale-95 shadow-[0_0_30px_rgba(255,255,255,0.3)]"
                >
                  Follow
                </button>
              </div>
            </div>
          </motion.div>
        </section>
      )}

      {/* 2. TRENDING STARS - Rediseñado a Sleek Cards */}
      {topStars.length > 0 && (
        <section className="px-4 md:px-10 py-6">
          <h2 className="text-3xl font-bold mb-lg flex items-center gap-md text-white">
            <span className="material-symbols-outlined text-purple-500">stars</span>
            Trending Stars
            <span className="h-px flex-1 bg-white/10"></span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {topStars.map((artist, index) => (
              <motion.div 
                key={artist.id} 
                whileHover={{ y: -10 }} 
                onClick={() => openArtistModal(artist)}
                className="rounded-[2rem] p-4 group cursor-pointer flex flex-col border border-white/5 bg-white/5 backdrop-blur-md shadow-xl hover:shadow-[0_20px_40px_rgba(168,85,247,0.15)] hover:border-purple-500/30 transition-all duration-300 relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 p-4 z-10">
                   <span className="text-4xl font-black text-white/10 group-hover:text-purple-500/20 transition-colors">#{index + 2}</span>
                </div>
                <div className="aspect-[4/5] rounded-[1.5rem] overflow-hidden mb-4 relative shadow-inner">
                  <img
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-90 mix-blend-luminosity group-hover:mix-blend-normal"
                    alt={artist.name}
                    src={artist.picture_xl || artist.picture}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-80 group-hover:opacity-100 transition-opacity"></div>
                  
                  <div className="absolute bottom-4 left-4 right-4 translate-y-4 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-300">
                    <button className="w-full py-2 bg-purple-500 text-white font-bold rounded-xl backdrop-blur-md shadow-[0_0_15px_rgba(168,85,247,0.5)]">
                      View Profile
                    </button>
                  </div>
                </div>
                <h3 className="text-xl font-black text-white text-center truncate px-2 group-hover:text-purple-400 transition-colors tracking-tight">
                  {artist.name}
                </h3>
                <p className="text-sm text-gray-400 text-center mt-1">{formatFans(artist.nb_fan)} listeners</p>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 px-4 md:px-10 py-6">

        {/* 3. RANKING GLOBAL (TOP 10) */}
        <section className="lg:col-span-2">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
          >
            <h2 className="text-3xl font-bold mb-sm text-white">Top Global</h2>
            <p className="text-gray-400 mb-lg">Los artistas más escuchados del momento.</p>

            <div className="flex flex-col gap-3">
              {top10Artists.map((artist, index) => (
                <div 
                  key={artist.id} 
                  onClick={() => openArtistModal(artist)}
                  className="p-3 pr-6 rounded-2xl flex items-center group cursor-pointer bg-white/5 hover:bg-white/10 backdrop-blur-md transition-all border border-white/5 hover:border-white/20 shadow-md"
                >
                  <div className="w-12 text-center text-xl text-gray-500 group-hover:text-primary transition-colors font-black">
                    {index + 6}
                  </div>
                  <div className="relative w-14 h-14 rounded-full overflow-hidden mr-4 shadow-lg border-2 border-transparent group-hover:border-primary transition-colors">
                    <img src={artist.picture_small || artist.picture} alt={artist.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-lg font-bold text-white truncate group-hover:text-primary transition-colors">{artist.name}</h4>
                    <p className="text-xs text-gray-400 mt-0.5">{formatFans(artist.nb_fan)} fans</p>
                  </div>
                  <button className="opacity-0 group-hover:opacity-100 material-symbols-outlined text-gray-400 hover:text-white transition-all">
                    arrow_forward_ios
                  </button>
                </div>
              ))}
            </div>
          </motion.div>
        </section>

        <div className="flex flex-col gap-xl">

          {/* 4. RADAR VIBRA */}
          <section>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-2xl font-bold mb-sm text-white flex items-center gap-2">
                <span className="material-symbols-outlined text-primary bg-primary/20 p-2 rounded-full">radar</span>
                Radar Vibra
              </h2>
              <p className="text-gray-400 text-sm mb-6">Nuevos talentos indie despegando.</p>

              <div 
                ref={radarRef}
                onMouseDown={startDrag}
                onMouseLeave={stopDrag}
                onMouseUp={stopDrag}
                onMouseMove={onDrag}
                className="flex overflow-x-auto gap-4 pb-4 snap-x [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:'none'] cursor-grab active:cursor-grabbing select-none"
              >
                {data.radar.map((artist) => (
                  <div 
                    key={artist.id} 
                    onClick={() => { if(!isDragging) openArtistModal(artist); }}
                    className="flex flex-col items-center min-w-[110px] snap-start group"
                  >
                    <div className="w-24 h-24 rounded-full p-1 bg-gradient-to-tr from-white/10 to-white/5 group-hover:from-cyan-400 group-hover:to-purple-500 transition-all duration-500 mb-3 shadow-lg pointer-events-none">
                      <img src={artist.picture_medium || artist.picture} alt={artist.name} className="w-full h-full rounded-full object-cover border-4 border-[#0a0a0a]" draggable="false" />
                    </div>
                    <h4 className="font-bold text-white text-center truncate w-full group-hover:text-primary transition-colors">{artist.name}</h4>
                  </div>
                ))}
              </div>
            </motion.div>
          </section>

          {/* 5. SUGERENCIAS */}
          {data.similar.length > 0 && (
            <section>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, delay: 0.1 }}
                className="bg-[#0a0a0a] border border-white/10 p-6 rounded-[2rem] shadow-2xl relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 blur-[60px] rounded-full"></div>
                <h2 className="text-xl font-bold mb-1 text-white leading-tight relative z-10">
                  Because you listened to
                </h2>
                <span className="text-primary font-black tracking-tighter text-2xl uppercase block mb-6 relative z-10">{currentTrack?.artist?.name || heroArtist?.name}</span>

                <div className="grid grid-cols-3 gap-3 relative z-10">
                  {data.similar.map((artist) => (
                    <div 
                      key={artist.id} 
                      onClick={() => openArtistModal(artist)}
                      className="bg-white/5 backdrop-blur-sm p-2 rounded-2xl group cursor-pointer border border-white/5 hover:bg-white/10 transition-colors"
                    >
                      <div className="aspect-square rounded-xl overflow-hidden mb-2 shadow-inner">
                        <img src={artist.picture_medium || artist.picture} alt={artist.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 opacity-80 group-hover:opacity-100" />
                      </div>
                      <h4 className="text-xs font-bold text-gray-300 text-center truncate px-1 group-hover:text-white transition-colors">{artist.name}</h4>
                    </div>
                  ))}
                </div>
              </motion.div>
            </section>
          )}

        </div>
      </div>

      {/* MODAL ARTIST */}
      <AnimatePresence>
        {activeArtist && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-0 md:p-6 bg-black/90 backdrop-blur-2xl"
            onClick={closeArtistModal}
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full h-full md:h-auto max-w-4xl bg-[#0a0a0a] md:border border-white/10 md:rounded-[2rem] overflow-hidden shadow-2xl max-h-screen md:max-h-[85vh] overflow-y-auto [&::-webkit-scrollbar]:hidden relative flex flex-col"
            >
              {/* Header Cover with Video Background */}
              <div className="relative h-64 md:h-80 w-full overflow-hidden bg-black shrink-0">
                {/* Looping background video */}
                <video 
                  autoPlay 
                  loop 
                  muted 
                  playsInline
                  className="absolute inset-0 w-full h-full object-cover opacity-40 mix-blend-screen"
                >
                  <source src="https://cdn.pixabay.com/video/2020/05/11/38743-418873099_tiny.mp4" type="video/mp4" />
                </video>
                
                {/* Fallback image if video fails or on top */}
                <img src={activeArtist.picture_xl || activeArtist.picture} className="absolute inset-0 w-full h-full object-cover opacity-30 mix-blend-overlay" />
                
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/50 to-transparent"></div>
                
                <button 
                  onClick={closeArtistModal}
                  className="absolute top-6 right-6 w-12 h-12 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 hover:scale-110 backdrop-blur-md transition-all z-20"
                >
                  <span className="material-symbols-outlined">close</span>
                </button>
                
                <div className="absolute bottom-6 left-6 md:left-8 flex items-end gap-6 z-10">
                  <div className="w-24 h-24 md:w-32 md:h-32 rounded-full border-4 border-[#0a0a0a] shadow-[0_0_30px_rgba(0,0,0,0.8)] overflow-hidden shrink-0 relative">
                    <img src={activeArtist.picture_medium || activeArtist.picture} className="w-full h-full object-cover relative z-10" />
                  </div>
                  <div className="mb-2">
                    <h2 className="text-4xl md:text-6xl font-black text-white uppercase drop-shadow-[0_5px_15px_rgba(0,0,0,1)] tracking-tighter">{activeArtist.name}</h2>
                    <p className="text-primary font-bold tracking-widest uppercase text-xs md:text-sm mt-1 flex items-center gap-1">
                       <span className="material-symbols-outlined text-sm">groups</span>
                       {formatFans(activeArtist.nb_fan)} Fans
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-4 md:p-8 pb-32 relative z-10 bg-[#0a0a0a] flex-1">
                <div className="flex flex-col md:flex-row md:items-center gap-4 md:gap-6 mb-8">
                   <button 
                      onClick={() => artistTracks.length > 0 && playTrack(artistTracks[0], artistTracks)}
                      className="w-16 h-16 rounded-full bg-primary text-[#0a0a0a] flex items-center justify-center hover:scale-110 active:scale-95 transition-all shadow-[0_0_30px_rgba(0,238,252,0.5)]"
                    >
                      <span className="material-symbols-outlined text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                        play_arrow
                      </span>
                   </button>
                   <p className="text-gray-400 flex-1 text-sm leading-relaxed">
                     Explora los éxitos más populares y los ritmos que definen a <strong className="text-white">{activeArtist.name}</strong>. Descubre su esencia sonora.
                   </p>
                </div>

                <h3 className="text-xl font-black text-white mb-4 uppercase tracking-tight flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary">equalizer</span>
                  Popular Tracks
                </h3>
                
                {loadingTracks ? (
                  <div className="flex justify-center p-12">
                     <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    {artistTracks.map((track, i) => (
                      <div 
                        key={track.id} 
                        onClick={() => playTrack(track, artistTracks)}
                        className={`flex items-center gap-4 p-3 rounded-2xl cursor-pointer transition-all ${currentTrack?.id === track.id ? 'bg-primary/10 border border-primary/50 shadow-[0_0_15px_rgba(0,238,252,0.1)]' : 'hover:bg-white/5 border border-transparent hover:border-white/10'}`}
                      >
                        <div className="w-8 text-center text-gray-500 font-bold text-lg">{i + 1}</div>
                        <div className="w-14 h-14 rounded-xl overflow-hidden relative shadow-md">
                          <img src={track.album?.cover_small} alt={track.title} className="w-full h-full object-cover"/>
                          {currentTrack?.id === track.id && isPlaying && (
                            <div className="absolute inset-0 bg-black/60 flex items-center justify-center backdrop-blur-[2px]">
                              <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>equalizer</span>
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className={`text-lg font-bold truncate ${currentTrack?.id === track.id ? 'text-primary' : 'text-white'}`}>{track.title}</h4>
                          <p className="text-sm text-gray-400 truncate">{track.album?.title}</p>
                        </div>
                        <div className="text-sm font-bold text-gray-500 mr-4">
                          {Math.floor(track.duration / 60)}:{(track.duration % 60).toString().padStart(2, '0')}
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

                {/* Albums Section */}
                {artistAlbums.length > 0 && (
                  <div className="mt-12">
                    <h3 className="text-xl font-black text-white mb-6 uppercase tracking-tight flex items-center gap-2">
                      <span className="material-symbols-outlined text-primary">album</span>
                      Albums & Singles
                    </h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                      {artistAlbums.map((album) => (
                        <div key={album.id} className="group cursor-pointer">
                          <div className="aspect-square rounded-2xl overflow-hidden mb-3 relative shadow-lg">
                            <img src={album.cover_medium || album.cover} alt={album.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"/>
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                              <button className="w-12 h-12 rounded-full bg-primary text-black flex items-center justify-center shadow-[0_0_15px_rgba(0,238,252,0.5)] transform translate-y-4 group-hover:translate-y-0 transition-all duration-300">
                                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>play_arrow</span>
                              </button>
                            </div>
                          </div>
                          <h4 className="font-bold text-white text-sm truncate group-hover:text-primary transition-colors">{album.title}</h4>
                          <p className="text-xs text-gray-400 mt-1">{new Date(album.release_date).getFullYear()}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}