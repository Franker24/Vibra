import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useI18n } from '../../context/I18nContext';
import { AnimatePresence, motion } from 'framer-motion';
import LoginModal from '../auth/LoginModal';

export default function Navbar() {
  const [searchQuery, setSearchQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);

  const navigate = useNavigate();
  const { 
    user, login, logout, clearData,
    themeColor, setThemeColor,
    highQuality, setHighQuality,
    dataSaver, setDataSaver,
    crossfade, setCrossfade,
    notifications, markAllNotificationsAsRead, deleteNotification
  } = useAuth();
  const { language, toggleLanguage, t } = useI18n();
  
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const notifRef = useRef(null);
  const settingsRef = useRef(null);
  const profileRef = useRef(null);

  const unreadCount = notifications.filter(n => !n.read).length;

  // Close dropdowns when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
      if (settingsRef.current && !settingsRef.current.contains(event.target)) {
        setShowSettings(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setShowProfileMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
    }
  };

  return (
    <>
      <header className="fixed top-0 w-full z-40 flex justify-between items-center px-6 md:px-10 py-4 bg-[#0a0a0a]/70 backdrop-blur-2xl border-b border-white/5 shadow-[0_4px_30px_rgba(0,0,0,0.5)] lg:pl-80 transition-all duration-300">

        {/* Logo Area (Visible mainly on mobile since Sidebar has it on desktop) */}
        <div className="flex items-center gap-2 lg:hidden">
          <Link to="/" className="flex items-center gap-2 group">
            <span className="material-symbols-outlined text-purple-500 text-3xl group-hover:rotate-12 transition-transform duration-300">
              graphic_eq
            </span>
            <span className="text-2xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">
              VIBRA
            </span>
          </Link>
        </div>

        {/* Center Search */}
        <div className="hidden md:flex flex-1 max-w-lg mx-auto pl-8">
          <form onSubmit={handleSearchSubmit} className="w-full relative group">
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-purple-400 transition-colors">search</span>
            <input 
              type="text" 
              placeholder={t('searchPlaceholder')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-full py-2.5 pl-12 pr-4 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-purple-500/50 focus:bg-white/10 transition-all"
            />
          </form>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-3 md:gap-5 ml-auto">
          {/* Mobile Search Icon */}
          <button
            onClick={() => navigate('/search')}
            title={t('mobileSearch')}
            className="md:hidden flex items-center justify-center w-10 h-10 rounded-full text-gray-300 hover:text-white hover:bg-white/10 active:scale-90 transition-all duration-300"
          >
            <span className="material-symbols-outlined text-xl">search</span>
          </button>

          <button
            onClick={toggleLanguage}
            className="h-10 px-3 rounded-full bg-white/5 border border-white/10 text-xs font-black text-gray-300 hover:text-white hover:bg-white/10 transition-all flex items-center gap-2"
            title={language === 'en' ? 'Cambiar a español' : 'Switch to English'}
          >
            <span className="material-symbols-outlined text-[18px]">language</span>
            {language.toUpperCase()}
          </button>

          <div className="relative" ref={notifRef}>
            <button 
              onClick={() => { setShowNotifications(!showNotifications); setShowSettings(false); }}
              className="relative flex items-center justify-center w-10 h-10 rounded-full text-gray-300 hover:text-white hover:bg-white/10 transition-all duration-300 group"
            >
              <span className="material-symbols-outlined text-xl group-hover:scale-110 transition-transform">notifications</span>
              {unreadCount > 0 && (
                <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-pink-500 rounded-full shadow-[0_0_8px_rgba(236,72,153,0.8)] animate-pulse"></span>
              )}
            </button>

            <AnimatePresence>
              {showNotifications && (
                <motion.div 
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute right-0 mt-2 w-80 bg-[#121212] border border-white/10 rounded-2xl shadow-2xl overflow-hidden z-50"
                >
                  <div className="p-4 border-b border-white/10 flex justify-between items-center bg-black/20">
                    <h3 className="font-bold text-white flex items-center gap-2">
                      {t('notifications')}
                      {unreadCount > 0 && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-pink-500/20 text-pink-400 border border-pink-500/30">
                          {unreadCount} new
                        </span>
                      )}
                    </h3>
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-white/5">
                    {notifications.length === 0 ? (
                      <div className="p-8 text-center text-gray-500 flex flex-col items-center gap-2">
                        <span className="material-symbols-outlined text-4xl">notifications_off</span>
                        <p className="text-sm font-medium">No new notifications</p>
                      </div>
                    ) : (
                      notifications.map(notif => (
                        <div 
                          key={notif.id} 
                          className={`p-4 hover:bg-white/5 cursor-pointer flex gap-3 transition-colors relative group/item ${!notif.read ? 'bg-white/[0.02]' : ''}`}
                        >
                          <div className={`w-10 h-10 rounded-full ${notif.bgColor} flex items-center justify-center shrink-0`}>
                            <span className={`material-symbols-outlined ${notif.iconColor}`}>{notif.icon}</span>
                          </div>
                          <div className="flex-1 min-w-0 pr-4">
                            <p className={`text-sm font-medium truncate ${!notif.read ? 'text-white' : 'text-gray-300'}`}>{notif.title}</p>
                            <p className="text-xs text-gray-400 mt-1 line-clamp-2">{notif.message}</p>
                            <span className="text-[10px] text-gray-500 mt-1 block">{notif.time}</span>
                          </div>
                          <button 
                            onClick={(e) => { e.stopPropagation(); deleteNotification(notif.id); }}
                            className="absolute right-3 top-4 text-gray-600 hover:text-red-400 opacity-0 group-hover/item:opacity-100 transition-opacity"
                            title="Delete"
                          >
                            <span className="material-symbols-outlined text-[18px]">close</span>
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                  {notifications.length > 0 && (
                    <div className="p-3 text-center border-t border-white/10 bg-black/10">
                      <button 
                        onClick={() => { markAllNotificationsAsRead(); }}
                        className="text-xs font-bold text-gray-400 hover:text-white transition-colors"
                      >
                        {t('markAllRead')}
                      </button>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="relative hidden md:block" ref={settingsRef}>
            <button 
              onClick={() => { setShowSettings(!showSettings); setShowNotifications(false); }}
              className="flex items-center justify-center w-10 h-10 rounded-full text-gray-300 hover:text-white hover:bg-white/10 transition-all duration-300 group"
            >
              <span className={`material-symbols-outlined text-xl transition-transform duration-500 ${showSettings ? 'rotate-180 text-white' : 'group-hover:rotate-180'}`}>settings</span>
            </button>

            <AnimatePresence>
              {showSettings && (
                <motion.div 
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute right-0 mt-2 w-72 bg-[#121212] border border-white/10 rounded-2xl shadow-2xl overflow-hidden z-50 py-2"
                >
                  <div className="px-4 py-2 border-b border-white/10 mb-2">
                    <h3 className="font-bold text-white text-sm">{t('preferences')}</h3>
                  </div>
                  
                  <div className="flex flex-col gap-4 p-4">
                    
                    {/* Toggles */}
                    <div className="flex flex-col gap-3">
                      <label className="flex items-center justify-between cursor-pointer group">
                        <div className="flex items-center gap-2">
                          <span className="material-symbols-outlined text-gray-400 group-hover:text-white transition-colors text-sm">high_quality</span>
                          <span className="text-sm text-gray-300 group-hover:text-white transition-colors">{t('highQuality')}</span>
                        </div>
                        <div className={`w-10 h-5 rounded-full relative transition-colors ${highQuality ? 'bg-purple-500' : 'bg-gray-600'}`} onClick={(e) => { e.preventDefault(); setHighQuality(!highQuality); }}>
                          <div className={`absolute top-1 left-1 w-3 h-3 bg-white rounded-full transition-transform ${highQuality ? 'translate-x-5' : 'translate-x-0'}`}></div>
                        </div>
                      </label>

                      <label className="flex items-center justify-between cursor-pointer group">
                        <div className="flex items-center gap-2">
                          <span className="material-symbols-outlined text-gray-400 group-hover:text-white transition-colors text-sm">data_usage</span>
                          <span className="text-sm text-gray-300 group-hover:text-white transition-colors">{t('dataSaver')}</span>
                        </div>
                        <div className={`w-10 h-5 rounded-full relative transition-colors ${dataSaver ? 'bg-purple-500' : 'bg-gray-600'}`} onClick={(e) => { e.preventDefault(); setDataSaver(!dataSaver); }}>
                          <div className={`absolute top-1 left-1 w-3 h-3 bg-white rounded-full transition-transform ${dataSaver ? 'translate-x-5' : 'translate-x-0'}`}></div>
                        </div>
                      </label>

                      <label className="flex items-center justify-between cursor-pointer group">
                        <div className="flex items-center gap-2">
                          <span className="material-symbols-outlined text-gray-400 group-hover:text-white transition-colors text-sm">graphic_eq</span>
                          <span className="text-sm text-gray-300 group-hover:text-white transition-colors">{t('crossfade')}</span>
                        </div>
                        <div className={`w-10 h-5 rounded-full relative transition-colors ${crossfade ? 'bg-purple-500' : 'bg-gray-600'}`} onClick={(e) => { e.preventDefault(); setCrossfade(!crossfade); }}>
                          <div className={`absolute top-1 left-1 w-3 h-3 bg-white rounded-full transition-transform ${crossfade ? 'translate-x-5' : 'translate-x-0'}`}></div>
                        </div>
                      </label>
                    </div>

                    <div className="w-full h-px bg-white/10 my-1"></div>

                    {/* Theme */}
                    <div className="flex flex-col gap-2">
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">{t('accentColor')}</p>
                      <div className="flex gap-3 mt-1">
                        <button onClick={() => setThemeColor('purple')} className={`w-8 h-8 rounded-full bg-purple-500 flex items-center justify-center transition-all ${themeColor === 'purple' ? 'ring-2 ring-white scale-110' : 'opacity-70 hover:opacity-100'}`}>
                          {themeColor === 'purple' && <span className="material-symbols-outlined text-white text-sm">check</span>}
                        </button>
                        <button onClick={() => setThemeColor('cyan')} className={`w-8 h-8 rounded-full bg-cyan-400 flex items-center justify-center transition-all ${themeColor === 'cyan' ? 'ring-2 ring-white scale-110' : 'opacity-70 hover:opacity-100'}`}>
                          {themeColor === 'cyan' && <span className="material-symbols-outlined text-[#0a0a0a] text-sm">check</span>}
                        </button>
                        <button onClick={() => setThemeColor('pink')} className={`w-8 h-8 rounded-full bg-pink-500 flex items-center justify-center transition-all ${themeColor === 'pink' ? 'ring-2 ring-white scale-110' : 'opacity-70 hover:opacity-100'}`}>
                          {themeColor === 'pink' && <span className="material-symbols-outlined text-white text-sm">check</span>}
                        </button>
                      </div>
                    </div>

                    <div className="w-full h-px bg-white/10 my-1"></div>

                    {/* Actions */}
                    <button 
                      onClick={() => { clearData(); setShowSettings(false); }}
                      className="text-left text-sm text-red-400 hover:bg-white/5 p-2 -mx-2 rounded-lg transition-colors flex items-center gap-2"
                    >
                      <span className="material-symbols-outlined text-sm">delete</span> {t('clearLocalData')}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Profile Menu */}
          <div 
            className="relative group border-l border-white/10 pl-4 md:pl-6 ml-2"
            ref={profileRef}
          >
            {user ? (
              <div 
                className="w-10 h-10 rounded-full overflow-hidden ring-2 ring-purple-500/30 hover:ring-purple-500 transition-all duration-300 bg-gray-800 cursor-pointer relative"
                onClick={() => { setShowProfileMenu(!showProfileMenu); setShowNotifications(false); setShowSettings(false); }}
              >
                <img
                  alt={user.name}
                  className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500"
                  src={user.avatar}
                />
                <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-[#0a0a0a] rounded-full"></div>
              </div>
            ) : (
              <button 
                onClick={() => setShowLoginModal(true)}
                className="px-4 py-2 bg-white text-black font-bold text-sm rounded-full hover:bg-gray-200 transition-colors"
              >
                {t('login')}
              </button>
            )}

            <AnimatePresence>
              {showProfileMenu && user && (
                <motion.div 
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute right-0 mt-2 w-48 bg-[#121212] border border-white/10 rounded-xl shadow-2xl overflow-hidden z-50 py-2"
                >
                  <div className="px-4 py-2 border-b border-white/10 mb-2">
                    <p className="text-sm font-bold text-white truncate">{user.name}</p>
                    <p className="text-xs text-gray-400">{user.type}</p>
                  </div>
                  <button 
                    onClick={() => { navigate('/dashboard'); setShowProfileMenu(false); }}
                    className="w-full text-left px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-white/5 transition-colors flex items-center gap-2"
                  >
                    <span className="material-symbols-outlined text-sm">dashboard</span> {t('dashboard')}
                  </button>
                  <button 
                    onClick={() => { navigate('/dashboard?tab=library'); setShowProfileMenu(false); }}
                    className="w-full text-left px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-white/5 transition-colors flex items-center gap-2"
                  >
                    <span className="material-symbols-outlined text-sm">library_music</span> {t('library')}
                  </button>
                  <button 
                    onClick={() => { logout(); setShowProfileMenu(false); }}
                    className="w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-white/5 transition-colors flex items-center gap-2 mt-1"
                  >
                    <span className="material-symbols-outlined text-sm">logout</span> {t('logout')}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      <LoginModal 
        isOpen={showLoginModal} 
        onClose={() => setShowLoginModal(false)} 
        onLogin={login}
      />
    </>
  );
}
