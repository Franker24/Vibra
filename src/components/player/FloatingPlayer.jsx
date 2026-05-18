import { usePlayer } from '../../context/PlayerContext';

export default function FloatingPlayer() {
  const { 
    currentTrack, isPlaying, togglePlay, progress, seekTo, volume, setVolume, 
    currentTime, duration, playNext, playPrevious, isShuffle, isRepeat, 
    toggleShuffle, toggleRepeat, toggleLike, isLiked 
  } = usePlayer();

  const handleProgressClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const percent = ((e.clientX - rect.left) / rect.width) * 100;
    seekTo(percent);
  };

  const handleVolumeClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    setVolume(Math.max(0, Math.min(1, percent)));
  };

  if (!currentTrack) return null; // No render if no track is playing

  return (
    <div className="fixed bottom-[5.75rem] lg:bottom-6 left-3 right-3 lg:left-80 lg:right-8 z-[110]">
      <div className="rounded-2xl lg:rounded-3xl p-2 md:p-4 flex items-center justify-between shadow-2xl shadow-black/50 border border-white/10 bg-[#090909]/92 backdrop-blur-2xl">
        
        {/* Track Info */}
        <div className="flex items-center gap-3 min-w-0 flex-1 md:w-1/3">
          <div className="w-12 h-12 md:w-14 md:h-14 rounded-xl overflow-hidden relative shadow-lg shrink-0">
            <img
              className="w-full h-full object-cover"
              alt={currentTrack.title}
              src={currentTrack.album?.cover_small || currentTrack.album?.cover || currentTrack.picture_small}
            />
          </div>
          <div className="block min-w-0 pr-1">
            <h4 className="font-body-md text-body-md font-bold text-white truncate hover:text-primary transition-colors cursor-pointer">{currentTrack.title}</h4>
            <p className="font-label-sm text-label-sm text-outline truncate">{currentTrack.artist?.name}</p>
          </div>
          <button 
            onClick={() => toggleLike(currentTrack)}
            className="hidden sm:inline-block ml-auto md:ml-2 material-symbols-outlined hover:scale-110 active:scale-95 transition-all text-xl"
            style={{ color: isLiked(currentTrack.id) ? '#ec4899' : '#9ca3af', fontVariationSettings: isLiked(currentTrack.id) ? "'FILL' 1" : "'FILL' 0" }}
          >
            favorite
          </button>
        </div>

        {/* Controls */}
        <div className="flex flex-col items-center gap-2 flex-[0_0_auto] md:flex-1 px-1 md:px-6">
          <div className="flex items-center gap-2 md:gap-4">
            <button 
              onClick={toggleShuffle}
              className={`hidden sm:inline-block material-symbols-outlined transition-colors text-sm md:text-base ${isShuffle ? 'text-primary drop-shadow-[0_0_8px_rgba(0,238,252,0.8)]' : 'text-on-surface-variant hover:text-white'}`}
            >
              shuffle
            </button>
            <button 
              onClick={playPrevious}
              className="hidden sm:inline-block material-symbols-outlined text-white hover:text-primary transition-colors text-xl md:text-2xl"
            >
              skip_previous
            </button>
            <button 
              onClick={togglePlay}
              className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-[0_0_20px_rgba(255,255,255,0.3)]"
            >
              <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>
                {isPlaying ? 'pause' : 'play_arrow'}
              </span>
            </button>
            <button 
              onClick={playNext}
              className="hidden sm:inline-block material-symbols-outlined text-white hover:text-primary transition-colors text-xl md:text-2xl"
            >
              skip_next
            </button>
            <button 
              onClick={toggleRepeat}
              className={`hidden sm:inline-block material-symbols-outlined transition-colors text-sm md:text-base ${isRepeat ? 'text-primary drop-shadow-[0_0_8px_rgba(0,238,252,0.8)]' : 'text-on-surface-variant hover:text-white'}`}
            >
              repeat
            </button>
          </div>
          
          <div className="hidden sm:flex w-full items-center gap-sm">
            <span className="font-label-sm text-label-sm text-outline w-10 text-right">{currentTime}</span>
            <div 
              className="flex-1 h-1.5 md:h-2 bg-white/10 rounded-full relative overflow-hidden group cursor-pointer"
              onClick={handleProgressClick}
            >
              <div 
                className="absolute top-0 left-0 h-full bg-gradient-to-r from-secondary-fixed-dim to-primary shadow-[0_0_10px_rgba(0,238,252,0.5)] transition-all duration-100"
                style={{ width: `${progress}%` }}
              ></div>
              <div 
                className="absolute top-0 w-3 h-3 bg-white rounded-full -mt-[2px] md:-mt-0.5 border-2 border-primary opacity-0 group-hover:opacity-100 transition-opacity"
                style={{ left: `calc(${progress}% - 6px)` }}
              ></div>
            </div>
            <span className="font-label-sm text-label-sm text-outline w-10">{duration}</span>
          </div>
        </div>

        {/* Extra Controls */}
        <div className="hidden lg:flex items-center justify-end gap-sm w-1/3">
          <button className="material-symbols-outlined text-on-surface-variant hover:text-white transition-colors">
            lyrics
          </button>
          <button className="material-symbols-outlined text-on-surface-variant hover:text-white transition-colors">
            queue_music
          </button>
          <div className="flex items-center gap-2 ml-2">
            <span className="material-symbols-outlined text-on-surface-variant">
              {volume === 0 ? 'volume_off' : volume < 0.5 ? 'volume_down' : 'volume_up'}
            </span>
            <input 
              type="range" 
              min="0" 
              max="1" 
              step="0.01"
              value={volume} 
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              className="w-20 h-1.5 bg-white/10 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:rounded-full hover:[&::-webkit-slider-thumb]:bg-primary hover:[&::-webkit-slider-thumb]:scale-125 transition-all outline-none"
              style={{ background: `linear-gradient(to right, #00eefc ${volume * 100}%, rgba(255,255,255,0.1) ${volume * 100}%)` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
