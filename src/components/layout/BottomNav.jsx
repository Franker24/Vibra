import { Link, useLocation } from 'react-router-dom';
import { useI18n } from '../../context/I18nContext';
// Opcional: si querés que la barra entre con animación al cargar la app en mobile
// import { useSpring, animated } from '@react-spring/web';

export default function BottomNav() {
  const location = useLocation();
  const { t } = useI18n();

  const navItems = [
    { name: t('discover'), path: '/discover', icon: 'home' },
    { name: t('trending'), path: '/trending', icon: 'explore' },
    { name: 'Now Playing', path: '/now-playing', icon: 'electric_bolt', isCenter: true },
    { name: t('dashboard'), path: '/dashboard', icon: 'person' },
    { name: t('genres'), path: '/genres', icon: 'category' },
  ];

  return (
    <nav className="lg:hidden fixed bottom-0 w-full z-50 flex justify-around items-center px-4 pb-4 pt-2 bg-[#0a0a0a]/80 backdrop-blur-2xl border-t border-white/5 shadow-[0_-10px_40px_rgba(0,0,0,0.5)]">
      {navItems.map((item) => {
        const isActive = location.pathname === item.path || (item.path === '/discover' && location.pathname === '/');

        // Renderizado especial para el botón central destacado
        if (item.isCenter) {
          return (
            <Link
              key={item.name}
              to={item.path}
              className="relative -top-6" // Eleva el botón fuera de la barra
            >
              <div className={`flex items-center justify-center w-14 h-14 rounded-full shadow-lg transition-all duration-300 active:scale-90 ${isActive
                  ? 'bg-gradient-to-br from-purple-500 to-pink-500 shadow-[0_0_20px_rgba(168,85,247,0.5)] text-white'
                  : 'bg-[#1a1a1a] border border-white/10 text-gray-300 hover:text-white hover:border-purple-500/50 hover:shadow-[0_0_15px_rgba(168,85,247,0.3)]'
                }`}>
                <span className="material-symbols-outlined text-3xl" style={isActive ? { fontVariationSettings: "'FILL' 1" } : {}}>
                  {item.icon}
                </span>
              </div>
            </Link>
          );
        }

        // Renderizado para los items normales
        return (
          <Link
            key={item.name}
            to={item.path}
            className="flex flex-col items-center justify-center p-2 group"
          >
            <div className="relative flex flex-col items-center transition-all duration-300 active:scale-90">
              <span
                className={`material-symbols-outlined text-2xl transition-all duration-300 ${isActive ? 'text-purple-500 -translate-y-1 scale-110' : 'text-gray-400 group-hover:text-gray-200'
                  }`}
                style={isActive ? { fontVariationSettings: "'FILL' 1" } : {}}
              >
                {item.icon}
              </span>

              {/* Micro-interacción: Punto indicador para la ruta activa */}
              <div
                className={`w-1 h-1 rounded-full bg-purple-500 absolute -bottom-2 transition-all duration-300 ${isActive ? 'opacity-100 scale-100' : 'opacity-0 scale-0'
                  }`}
              />
            </div>
          </Link>
        );
      })}
    </nav>
  );
}
