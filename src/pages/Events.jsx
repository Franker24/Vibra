import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { deezerApi } from '../api/deezer';
import AnimatedTitle from '../components/ui/AnimatedTitle';
import { useI18n } from '../context/I18nContext';

const CATEGORIES = ['All', 'Global Tour', 'Local', 'Festival', 'Virtual'];

const CITIES = ["Tokyo", "Berlin", "London", "Miami", "Decentraland", "Ibiza", "Buenos Aires", "Amsterdam", "New York", "Paris"];
const VENUES = ["Neon Dome", "Kraftwerk", "The Printworks", "Ultra Bay", "Metaverse Fest", "Amnesia", "Movistar Arena", "ADE", "Madison Square", "Stade de France"];

export default function Events() {
  const { t } = useI18n();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('All');
  const [activeEvent, setActiveEvent] = useState(null);
  const [ticketQuantity, setTicketQuantity] = useState(1);
  const [ticketType, setTicketType] = useState('General');

  useEffect(() => {
    const fetchEventsData = async () => {
      try {
        // Fetch real trending artists to populate "live events"
        const response = await deezerApi.getTopArtists();
        const artists = response.data.slice(0, 12);

        // Map artists to fake events for the demo
        const generatedEvents = artists.map((artist, index) => {
          const statuses = ["Sold Out", "Few Tickets", "Available", "Free Entry"];
          return {
            id: artist.id,
            artistName: artist.name,
            city: CITIES[index % CITIES.length],
            venue: VENUES[index % VENUES.length],
            date: `Oct ${10 + index}`,
            category: CATEGORIES[(index % 4) + 1],
            status: statuses[index % statuses.length],
            img: artist.picture_xl || artist.picture
          };
        });

        setEvents(generatedEvents);
      } catch (error) {
        console.error("Error fetching event data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchEventsData();
  }, []);

  const openEventModal = (event) => {
    setActiveEvent(event);
    setTicketQuantity(1);
    setTicketType('General');
  };

  const closeEventModal = () => {
    setActiveEvent(null);
  };

  const handleBooking = () => {
    alert(`Successfully reserved ${ticketQuantity} ${ticketType} tickets for ${activeEvent.artistName} in ${activeEvent.city}!`);
    closeEventModal();
  };

  const filteredEvents = events.filter(event =>
    activeFilter === 'All' ? true : event.category === activeFilter
  );

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 260, damping: 20 } }
  };

  if (loading) {
    return (
      <div className="pt-xl pb-32 px-margin-mobile md:px-margin-desktop min-h-[70vh] flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const featuredEvent = events[0];

  return (
    <div className="px-4 md:px-10 py-12 pb-32 overflow-x-hidden relative">

      {/* HEADER SECTION */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-12 text-center md:text-left flex flex-col md:flex-row md:items-end justify-between gap-6"
      >
        <div>
          <AnimatedTitle align="left" eyebrow="Live Experiences" accent="from-purple-500 to-cyan-400">
            {t('vibraLive')}
          </AnimatedTitle>
          <p className="text-lg text-gray-400 mt-2 max-w-2xl">
            Experience the frequencies live. Secure your pass to the most immersive sonic events on the planet.
          </p>
        </div>

        {/* FILTROS */}
        <div className="flex overflow-x-auto gap-2 pb-2 snap-x [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:'none']">
          {CATEGORIES.map(category => (
            <button
              key={category}
              onClick={() => setActiveFilter(category)}
              className={`snap-start whitespace-nowrap px-6 py-2 rounded-full font-bold transition-all duration-300 ${activeFilter === category
                  ? 'bg-white text-black shadow-[0_0_20px_rgba(255,255,255,0.3)]'
                  : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white border border-white/5'
                }`}
            >
              {category}
            </button>
          ))}
        </div>
      </motion.div>

      {/* FEATURED LOCAL EVENT - Creado para dominar el espacio visual */}
      {featuredEvent && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          onClick={() => openEventModal(featuredEvent)}
          className="mb-12 relative w-full h-[400px] md:h-[500px] rounded-[2.5rem] overflow-hidden group cursor-pointer shadow-2xl border border-white/10"
        >
          <img
            src={featuredEvent.img}
            alt={featuredEvent.city}
            className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-[2000ms] opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent mix-blend-multiply"></div>
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-transparent"></div>

          <div className="absolute top-6 left-6 md:top-8 md:left-8">
            <span className="px-4 py-2 bg-blue-500 text-white font-bold rounded-full text-sm uppercase tracking-widest shadow-[0_0_20px_rgba(59,130,246,0.6)]">
              Featured Event
            </span>
          </div>

          <div className="absolute bottom-0 left-0 w-full p-6 md:p-10 flex flex-col md:flex-row justify-between md:items-end gap-6 bg-gradient-to-t from-[#0a0a0a] to-transparent">
            <div>
              <div className="flex items-center gap-2 mb-2 text-blue-400">
                <span className="material-symbols-outlined">location_on</span>
                <span className="font-bold tracking-widest uppercase">{featuredEvent.venue}, {featuredEvent.city}</span>
              </div>
              <h2 className="text-5xl md:text-7xl font-black text-white leading-none tracking-tighter mb-2 uppercase">{featuredEvent.artistName} LIVE</h2>
              <p className="text-lg text-gray-300">El evento sonoro más grande del año. Lineup completo confirmado.</p>
            </div>
            <button 
              onClick={(e) => { e.stopPropagation(); openEventModal(featuredEvent); }}
              className="px-8 py-4 bg-white text-black font-black rounded-full hover:scale-105 active:scale-95 transition-all shadow-[0_0_30px_rgba(255,255,255,0.3)] shrink-0"
            >
              Get VIP Tickets
            </button>
          </div>
        </motion.div>
      )}

      {/* EVENT GRID */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-100px" }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
      >
        <AnimatePresence mode="popLayout">
          {filteredEvents.map((event) => (
            <motion.div
              key={event.id}
              layout
              variants={cardVariants}
              initial="hidden"
              animate="show"
              exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.2 } }}
              onClick={() => event.status !== 'Sold Out' && openEventModal(event)}
              className="bg-white/5 border border-white/5 rounded-3xl overflow-hidden group cursor-pointer flex flex-col hover:border-white/20 hover:bg-white/10 transition-all duration-300 backdrop-blur-md"
            >
              {/* Image Container */}
              <div className="h-56 relative overflow-hidden">
                <img
                  src={event.img}
                  alt={event.city}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-90"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] to-transparent opacity-80"></div>

                {/* Status Tag */}
                <div className="absolute top-4 right-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold tracking-widest uppercase backdrop-blur-md border ${event.status === 'Sold Out' ? 'bg-red-500/20 text-red-400 border-red-500/30' :
                      event.status === 'Few Tickets' ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' :
                        event.status === 'Free Entry' ? 'bg-purple-500/20 text-purple-400 border-purple-500/30' :
                          'bg-green-500/20 text-green-400 border-green-500/30'
                    }`}>
                    {event.status}
                  </span>
                </div>

                {/* Date overlay */}
                <div className="absolute bottom-4 left-4">
                  <span className="text-3xl font-black text-white leading-none block">{event.date.split(' ')[1]}</span>
                  <span className="text-sm font-bold text-gray-400 uppercase tracking-widest">{event.date.split(' ')[0]}</span>
                </div>
              </div>

              {/* Content */}
              <div className="p-6 flex-1 flex flex-col justify-between gap-6">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="text-2xl font-bold text-white group-hover:text-cyan-400 transition-colors uppercase truncate" title={event.artistName}>{event.artistName}</h3>
                  </div>
                  <div className="flex items-center justify-between mt-1">
                     <p className="text-sm text-cyan-400/80 uppercase tracking-widest font-bold">{event.city}</p>
                     <span className="text-xs text-gray-500 font-bold uppercase border border-gray-700 px-2 py-1 rounded-md">{event.category}</span>
                  </div>
                  <p className="text-sm text-gray-400 flex items-center gap-1 mt-2">
                    <span className="material-symbols-outlined text-[16px]">business</span>
                    {event.venue}
                  </p>
                </div>

                <button
                  disabled={event.status === 'Sold Out'}
                  onClick={(e) => { e.stopPropagation(); if(event.status !== 'Sold Out') openEventModal(event); }}
                  className={`w-full py-3 rounded-full font-bold tracking-wide transition-all ${event.status === 'Sold Out'
                      ? 'bg-white/5 text-gray-500 cursor-not-allowed'
                      : 'border border-cyan-500/30 text-cyan-400 hover:bg-cyan-500 hover:text-[#0a0a0a] hover:shadow-[0_0_20px_rgba(34,211,238,0.4)]'
                    }`}
                >
                  {event.status === 'Sold Out' ? 'Join Waitlist' : 'Get Tickets'}
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      {/* EMPTY STATE */}
      {filteredEvents.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="py-20 text-center flex flex-col items-center justify-center"
        >
          <span className="material-symbols-outlined text-6xl text-gray-600 mb-4">search_off</span>
          <h3 className="text-2xl font-bold text-white mb-2">No events found</h3>
          <p className="text-gray-400">We couldn't find any events matching this category right now.</p>
          <button
            onClick={() => setActiveFilter('All')}
            className="mt-6 px-6 py-2 border border-white/20 rounded-full text-white hover:bg-white/10 transition-colors"
          >
            View All Events
          </button>
        </motion.div>
      )}

      {/* EVENT MODAL */}
      <AnimatePresence>
        {activeEvent && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8 bg-black/80 backdrop-blur-xl"
            onClick={closeEventModal}
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-4xl bg-[#0a0a0a] border border-white/10 rounded-[2rem] overflow-hidden shadow-2xl flex flex-col md:flex-row"
            >
              {/* Image Section */}
              <div className="w-full md:w-1/2 relative h-64 md:h-auto">
                 <img src={activeEvent.img} alt={activeEvent.artistName} className="absolute inset-0 w-full h-full object-cover opacity-80" />
                 <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/20 to-transparent md:bg-gradient-to-r"></div>
                 <div className="absolute bottom-6 left-6 z-10">
                    <span className="px-3 py-1 bg-cyan-500 text-black font-bold text-xs uppercase tracking-widest rounded-full mb-3 inline-block">
                      {activeEvent.category}
                    </span>
                    <h2 className="text-4xl font-black text-white uppercase leading-none tracking-tighter drop-shadow-md">{activeEvent.artistName}</h2>
                    <div className="flex items-center gap-2 mt-2 text-cyan-400 drop-shadow-md">
                      <span className="material-symbols-outlined">location_on</span>
                      <span className="font-bold tracking-widest uppercase text-sm">{activeEvent.venue}, {activeEvent.city}</span>
                    </div>
                 </div>
              </div>

              {/* Form Section */}
              <div className="w-full md:w-1/2 p-6 md:p-10 flex flex-col relative">
                <button 
                  onClick={closeEventModal}
                  className="absolute top-6 right-6 w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 text-white flex items-center justify-center transition-colors"
                >
                  <span className="material-symbols-outlined">close</span>
                </button>

                <h3 className="text-2xl font-bold text-white mb-6 uppercase tracking-wider">Book Tickets</h3>
                
                <div className="space-y-6 flex-1">
                  {/* Date/Time info */}
                  <div className="flex justify-between items-center bg-white/5 p-4 rounded-xl border border-white/5">
                    <div>
                      <span className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Date</span>
                      <span className="text-white font-bold">{activeEvent.date}, 2026</span>
                    </div>
                    <div>
                      <span className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Doors</span>
                      <span className="text-white font-bold">20:00 Local</span>
                    </div>
                  </div>

                  {/* Ticket Type */}
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Ticket Type</label>
                    <div className="grid grid-cols-2 gap-3">
                      <button 
                        onClick={() => setTicketType('General')}
                        className={`p-3 rounded-xl border text-center font-bold transition-all ${ticketType === 'General' ? 'border-cyan-500 bg-cyan-500/10 text-cyan-400' : 'border-white/10 text-gray-400 hover:border-white/30'}`}
                      >
                        General <br/> <span className="text-xs font-normal">$45.00</span>
                      </button>
                      <button 
                        onClick={() => setTicketType('VIP')}
                        className={`p-3 rounded-xl border text-center font-bold transition-all ${ticketType === 'VIP' ? 'border-purple-500 bg-purple-500/10 text-purple-400' : 'border-white/10 text-gray-400 hover:border-white/30'}`}
                      >
                        VIP Access <br/> <span className="text-xs font-normal">$150.00</span>
                      </button>
                    </div>
                  </div>

                  {/* Quantity */}
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Quantity</label>
                    <div className="flex items-center gap-4 bg-white/5 p-2 rounded-xl w-max border border-white/5">
                      <button 
                        onClick={() => setTicketQuantity(Math.max(1, ticketQuantity - 1))}
                        className="w-10 h-10 rounded-lg flex items-center justify-center bg-white/5 hover:bg-white/10 text-white transition-colors"
                      >
                        <span className="material-symbols-outlined">remove</span>
                      </button>
                      <span className="text-xl font-bold w-6 text-center text-white">{ticketQuantity}</span>
                      <button 
                        onClick={() => setTicketQuantity(Math.min(10, ticketQuantity + 1))}
                        className="w-10 h-10 rounded-lg flex items-center justify-center bg-white/5 hover:bg-white/10 text-white transition-colors"
                      >
                        <span className="material-symbols-outlined">add</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Total & Checkout */}
                <div className="mt-8 pt-6 border-t border-white/10">
                  <div className="flex justify-between items-end mb-6">
                    <span className="text-gray-400 font-bold uppercase tracking-widest text-sm">Total</span>
                    <span className="text-3xl font-black text-white">${(ticketQuantity * (ticketType === 'VIP' ? 150 : 45)).toFixed(2)}</span>
                  </div>
                  <button 
                    onClick={handleBooking}
                    className="w-full py-4 rounded-full font-black text-lg transition-all bg-gradient-to-r from-cyan-500 to-blue-500 text-white hover:scale-[1.02] active:scale-95 shadow-[0_0_30px_rgba(34,211,238,0.4)]"
                  >
                    Confirm Reservation
                  </button>
                </div>

              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}