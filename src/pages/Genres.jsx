import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { deezerApi } from '../api/deezer';
import AnimatedTitle from '../components/ui/AnimatedTitle';
import { useI18n } from '../context/I18nContext';

export default function Genres() {
  const { t } = useI18n();
  const [genres, setGenres] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 30, scale: 0.95 },
    show: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { type: "spring", stiffness: 200, damping: 20 }
    }
  };

  useEffect(() => {
    const fetchGenres = async () => {
      try {
        const response = await deezerApi.getGenres();
        // Remove the "All" genre (usually id 0)
        setGenres(response.data.filter(g => g.id !== 0));
      } catch (error) {
        console.error("Error fetching genres:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchGenres();
  }, []);

  if (loading) {
    return (
      <div className="pt-xl pb-32 px-margin-mobile md:px-margin-desktop min-h-[70vh] flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  // A simpler, more uniform grid layout that scales better
  // Using auto-fill for responsive grid


  return (
    <div className="px-4 md:px-10 py-12 overflow-x-hidden pb-32">
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="mb-12"
      >
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-6 backdrop-blur-md">
          <span className="w-2 h-2 rounded-full bg-purple-500 animate-pulse"></span>
          <span className="text-xs font-bold tracking-widest text-gray-300 uppercase">Explore Vibes</span>
        </div>
        <AnimatedTitle className="mb-4" accent="from-white via-purple-200 to-cyan-300">
          {t('sonicGenres')}
        </AnimatedTitle>
        <p className="text-lg text-gray-400 max-w-2xl leading-relaxed">
          Dive into the sonic spectrum. From the industrial depths of Techno to the ethereal clouds of Ambient, find your frequency.
        </p>
      </motion.section>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-100px" }}
        className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6"
      >
        {genres.map((genre, i) => {
          // Dynamic height variation for a slight masonry feel without breaking layout
          const isTall = i % 5 === 0 || i % 7 === 0;
          
          return (
            <motion.div 
              key={genre.id}
              variants={cardVariants} 
              onClick={() => navigate(`/genres/${genre.id}`)}
              className={`group relative ${isTall ? 'aspect-[3/4]' : 'aspect-square'} rounded-[2rem] overflow-hidden bg-[#0a0a0a] border border-white/5 hover:border-purple-500/50 transition-colors duration-500 cursor-pointer shadow-xl`}
            >
              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/20 to-black/90 z-10"></div>
              {genre.picture_xl || genre.picture ? (
                <img
                  className="absolute inset-0 w-full h-full object-cover opacity-85 group-hover:scale-110 group-hover:opacity-100 transition-all duration-700"
                  alt={genre.name}
                  src={genre.picture_medium || genre.picture_xl || genre.picture}
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-tr from-purple-500/20 to-pink-500/20"></div>
              )}
              
              <div className="absolute bottom-0 left-0 p-5 z-20 w-full">
                <h2 className="font-black text-white text-xl md:text-2xl drop-shadow-md group-hover:text-purple-400 transition-colors">{genre.name}</h2>
              </div>
              
              <div className="absolute top-4 right-4 z-30 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-4 group-hover:translate-x-0">
                <div className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white shadow-lg border border-white/20">
                  <span className="material-symbols-outlined text-xl">arrow_forward</span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}
