import { Link, useLocation } from 'react-router-dom';
import { useTrail, animated } from '@react-spring/web';
import { useAuth } from '../../context/AuthContext';
import { useI18n } from '../../context/I18nContext';

export default function Sidebar() {
  const location = useLocation();
  const { user, login, logout } = useAuth();
  const { t } = useI18n();

  const navItems = [
    { name: t('discover'), path: '/discover', icon: 'auto_awesome' },
    { name: t('trending'), path: '/trending', icon: 'trending_up' },
    { name: t('genres'), path: '/genres', icon: 'category' },
    { name: t('artists'), path: '/artists', icon: 'artist' },
    { name: t('events'), path: '/events', icon: 'confirmation_number' },
    { name: t('dashboard'), path: '/dashboard', icon: 'dashboard' },
  ];

  // Animación en cascada (trail) para los items del menú
  const trail = useTrail(navItems.length, {
    from: { opacity: 0, x: -30 },
    to: { opacity: 1, x: 0 },
    config: { mass: 1, tension: 120, friction: 14 },
  });

  return (
    <aside className="fixed left-0 top-0 z-[60] h-full hidden lg:flex flex-col w-72 bg-[#0a0a0a]/90 backdrop-blur-3xl border-r border-white/5 shadow-[20px_0_60px_rgba(0,0,0,0.8)]">
      
      {/* LOGO */}
      <div className="px-8 pt-10 pb-8 flex items-center gap-3">
        <div className="w-10 h-10 bg-gradient-to-tr from-purple-600 to-cyan-400 rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(0,219,233,0.3)]">
          <span className="material-symbols-outlined text-white" style={{ fontVariationSettings: "'FILL' 1" }}>graphic_eq</span>
        </div>
        <span className="text-3xl font-black text-white tracking-tighter uppercase">Vibra</span>
      </div>

      {/* NAV */}
      <nav className="flex flex-col gap-2 flex-1 px-4 overflow-y-auto [&::-webkit-scrollbar]:hidden">
        {trail.map((style, index) => {
          const item = navItems[index];
          const isActive = location.pathname === item.path || (item.path === '/discover' && location.pathname === '/');

          return (
            <animated.div key={item.name} style={style}>
              <Link
                to={item.path}
                className={`group flex items-center gap-4 px-4 py-3.5 rounded-xl transition-all duration-300 ${isActive
                  ? 'text-white font-bold bg-white/10 shadow-inner'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }`}
              >
                <span
                  className={`material-symbols-outlined transition-transform duration-300 ${isActive ? 'scale-110 text-cyan-400' : 'group-hover:scale-110'}`}
                  style={isActive ? { fontVariationSettings: "'FILL' 1" } : {}}
                >
                  {item.icon}
                </span>
                <span className="text-sm tracking-wide">{item.name}</span>

                {/* Indicador activo sutil a la derecha */}
                {isActive && (
                  <div className="ml-auto w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.8)]" />
                )}
              </Link>
            </animated.div>
          );
        })}
      </nav>

      {/* USER PROFILE WIDGET (Bottom) */}
      <div className="p-4 mt-auto">
        {user ? (
          <div 
            onClick={logout}
            className="bg-white/5 border border-white/10 rounded-2xl p-4 flex items-center gap-3 cursor-pointer hover:bg-red-500/10 hover:border-red-500/30 transition-colors group relative"
          >
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 p-[2px] shadow-lg shadow-purple-500/20 shrink-0">
              <div className="w-full h-full rounded-full bg-[#0a0a0a] flex items-center justify-center overflow-hidden">
                <img
                  alt={user.name}
                  className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity duration-300"
                  src={user.avatar}
                />
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-bold text-white tracking-tight truncate group-hover:text-red-400 transition-colors">{user.name}</h3>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mt-0.5">{t('logout')}</p>
            </div>
            <span className="material-symbols-outlined text-gray-500 group-hover:text-red-400 transition-colors">logout</span>
          </div>
        ) : (
          <div 
            onClick={login}
            className="bg-purple-500/10 border border-purple-500/30 rounded-2xl p-4 flex items-center gap-3 cursor-pointer hover:bg-purple-500/20 transition-colors group relative"
          >
            <div className="w-10 h-10 rounded-full bg-[#1a1a1a] flex items-center justify-center shrink-0 border border-white/10 group-hover:border-purple-500/50 transition-colors">
              <span className="material-symbols-outlined text-gray-400 group-hover:text-purple-400">login</span>
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-bold text-white tracking-tight truncate group-hover:text-purple-400 transition-colors">{t('guest')}</h3>
              <p className="text-xs font-bold text-purple-400 uppercase tracking-widest mt-0.5">{t('clickToLogin')}</p>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
