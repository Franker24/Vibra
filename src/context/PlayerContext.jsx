import { createContext, useContext, useState, useRef, useEffect } from 'react';
import { useAuth } from './AuthContext';

const PlayerContext = createContext();

export const usePlayer = () => useContext(PlayerContext);

export const PlayerProvider = ({ children }) => {
  const { addNotification } = useAuth();
  const [currentTrack, setCurrentTrack] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [volume, setVolume] = useState(0.5);
  
  const [queue, setQueue] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [isShuffle, setIsShuffle] = useState(false);
  const [isRepeat, setIsRepeat] = useState(false);

  // New states for History and Likes
  const [history, setHistory] = useState([]);
  const [likes, setLikes] = useState([]);

  const audioRef = useRef(null);

  const getPlayableTracks = (tracks = []) => {
    const seen = new Set();
    return tracks.filter((track) => {
      if (!track?.id || !track.preview || seen.has(track.id)) return false;
      seen.add(track.id);
      return true;
    });
  };

  // Load history and likes from LocalStorage
  useEffect(() => {
    const storedHistory = localStorage.getItem('vibra_history');
    if (storedHistory) setHistory(JSON.parse(storedHistory));

    const storedLikes = localStorage.getItem('vibra_likes');
    if (storedLikes) setLikes(JSON.parse(storedLikes));
    
    // Listen for clear data event from AuthContext
    const handleDataCleared = () => {
      setHistory([]);
      setLikes([]);
    };
    window.addEventListener('vibra_data_cleared', handleDataCleared);
    return () => window.removeEventListener('vibra_data_cleared', handleDataCleared);
  }, []);

  // Initialize audio element event listeners
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    
    audio.volume = volume;

    const handleTimeUpdate = () => {
      if (audio.duration) {
        setProgress((audio.currentTime / audio.duration) * 100);
      }
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setProgress(0);
      // Auto play next or repeat
      if (isRepeat) {
        audio.currentTime = 0;
        audio.play().then(() => setIsPlaying(true)).catch(e => console.error(e));
      } else {
        playNext();
      }
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('ended', handleEnded);
      // Notice: We don't destroy or pause the audio here anymore so it doesn't cut out when state updates!
    };
  }, [isRepeat, queue, currentIndex, isShuffle, volume]);

  // Handle volume changes
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  // Add to History
  const addToHistory = (track) => {
    setHistory((prev) => {
      const filtered = prev.filter(t => t.id !== track.id);
      const newHistory = [track, ...filtered].slice(0, 50); // Keep last 50 tracks
      localStorage.setItem('vibra_history', JSON.stringify(newHistory));
      return newHistory;
    });
  };

  const playSpecificTrack = (track) => {
    if (!track || !track.preview) {
      console.warn("No preview available for this track");
      return;
    }
    setCurrentTrack(track);
    setIsPlaying(true);
    setProgress(0);
    
    addToHistory(track);
    if (addNotification) {
      addNotification('Now Playing', `Started listening to "${track.title}" by ${track.artist?.name || 'Unknown Artist'}.`, 'music');
    }
    
    if (audioRef.current) {
      audioRef.current.src = track.preview;
      audioRef.current.play().catch(e => {
        console.error("Error playing audio:", e);
        setIsPlaying(false);
      });
    }
  };

  // Handle track playback
  const playTrack = (track, newQueue = []) => {
    const playableQueue = getPlayableTracks(newQueue.length > 0 ? newQueue : [track]);
    const trackToPlay = track?.preview ? track : playableQueue[0];

    if (!trackToPlay) {
      console.warn("No playable preview available for this selection");
      return;
    }

    if (currentTrack && String(currentTrack.id) === String(trackToPlay.id)) {
      // Toggle play/pause if it's the same track
      togglePlay();
      return;
    }

    if (playableQueue.length > 0) {
      setQueue(playableQueue);
      const index = playableQueue.findIndex(t => String(t.id) === String(trackToPlay.id));
      setCurrentIndex(index !== -1 ? index : 0);
    } else {
      // If no queue passed, just play it as a single track queue
      setQueue([trackToPlay]);
      setCurrentIndex(0);
    }

    playSpecificTrack(trackToPlay);
  };

  const playNext = () => {
    if (queue.length === 0) return;
    
    let nextIndex = currentIndex;
    let found = false;
    // Intentar buscar la siguiente canción con preview
    for (let i = 0; i < queue.length; i++) {
      if (isShuffle) {
        nextIndex = Math.floor(Math.random() * queue.length);
      } else {
        nextIndex = nextIndex + 1;
        if (nextIndex >= queue.length) {
          nextIndex = 0; // Loop back to start
        }
      }
      
      if (queue[nextIndex] && queue[nextIndex].preview) {
        found = true;
        break;
      }
    }
    
    if (found) {
      setCurrentIndex(nextIndex);
      playSpecificTrack(queue[nextIndex]);
    } else {
      setIsPlaying(false);
    }
  };

  const playPrevious = () => {
    if (queue.length === 0) return;
    
    let prevIndex = currentIndex;
    let found = false;
    
    for (let i = 0; i < queue.length; i++) {
      prevIndex = prevIndex - 1;
      if (prevIndex < 0) {
        prevIndex = queue.length - 1; // Loop back to end
      }
      
      if (queue[prevIndex] && queue[prevIndex].preview) {
        found = true;
        break;
      }
    }
    
    if (found) {
      setCurrentIndex(prevIndex);
      playSpecificTrack(queue[prevIndex]);
    } else {
      setIsPlaying(false);
    }
  };

  const togglePlay = () => {
    if (!currentTrack || !audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play()
        .then(() => setIsPlaying(true))
        .catch(e => {
          console.error("Error playing audio:", e);
          setIsPlaying(false);
        });
    }
  };

  const seekTo = (percent) => {
    if (!audioRef.current || !audioRef.current.duration) return;
    const time = (percent / 100) * audioRef.current.duration;
    audioRef.current.currentTime = time;
    setProgress(percent);
  };

  const toggleShuffle = () => setIsShuffle(!isShuffle);
  const toggleRepeat = () => setIsRepeat(!isRepeat);

  const toggleLike = (track) => {
    if (!track) return;
    setLikes((prev) => {
      const isLiked = prev.some(t => String(t.id) === String(track.id));
      let newLikes;
      if (isLiked) {
        newLikes = prev.filter(t => String(t.id) !== String(track.id));
        if (addNotification) {
          addNotification('Removed from Likes', `Removed "${track.title}" from your Liked Songs.`, 'like');
        }
      } else {
        newLikes = [track, ...prev];
        if (addNotification) {
          addNotification('Added to Likes', `Added "${track.title}" by ${track.artist?.name || 'Unknown Artist'} to your Liked Songs.`, 'like');
        }
      }
      localStorage.setItem('vibra_likes', JSON.stringify(newLikes));
      return newLikes;
    });
  };

  const isLiked = (trackId) => likes.some(t => String(t.id) === String(trackId));

  // Format time (e.g., 0:30)
  const formatTime = (seconds) => {
    if (isNaN(seconds)) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const currentTime = audioRef.current ? formatTime(audioRef.current.currentTime) : "0:00";
  const duration = audioRef.current && audioRef.current.duration ? formatTime(audioRef.current.duration) : "0:30";

  const value = {
    currentTrack,
    isPlaying,
    progress,
    volume,
    setVolume,
    playTrack,
    togglePlay,
    seekTo,
    currentTime,
    duration,
    playNext,
    playPrevious,
    isShuffle,
    toggleShuffle,
    isRepeat,
    toggleRepeat,
    queue,
    history,
    likes,
    toggleLike,
    isLiked
  };

  return (
    <PlayerContext.Provider value={value}>
      {children}
      <audio ref={audioRef} crossOrigin="anonymous" />
    </PlayerContext.Provider>
  );
};
