import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import BottomNav from './BottomNav';
import FloatingPlayer from '../player/FloatingPlayer';
import { useAuth } from '../../context/AuthContext';

export default function Layout() {
  const location = useLocation();
  const { themeColor } = useAuth();
  const isNowPlayingPage = location.pathname === '/now-playing';

  // Dynamic background gradient based on theme
  const getBgGradient = () => {
    switch(themeColor) {
      case 'cyan': return 'from-cyan-900/20 via-[#050505] to-[#0a0a0a]';
      case 'pink': return 'from-pink-900/20 via-[#050505] to-[#0a0a0a]';
      case 'purple': 
      default: return 'from-purple-900/20 via-[#050505] to-[#0a0a0a]';
    }
  };

  return (
    <div className={`relative min-h-screen text-white selection:bg-purple-500/30 bg-[#050505] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] ${getBgGradient()} transition-colors duration-1000`}>

      {/* Fondo de partículas - Se le agrega fixed, inset y z-0 para que no interfiera con los clicks */}
      <div className="particle-bg fixed inset-0 z-0 pointer-events-none"></div>

      {/* Navegación Condicional */}
      {!isNowPlayingPage && (
        <>
          <Navbar />
          <Sidebar />
          <BottomNav />
        </>
      )}

      {/* Main Content Area */}
      {/* 
        pt-24: Espacio para el Navbar
        pb-32: Espacio para BottomNav + FloatingPlayer en mobile
        lg:pl-72: Espacio lateral para el Sidebar en pantallas grandes
        lg:pb-24: Menos padding inferior en desktop porque no hay BottomNav
      */}
      <main
        className={`relative z-10 transition-all duration-300 min-h-screen flex flex-col ${isNowPlayingPage
          ? 'p-0'
          : 'pt-24 pb-40 lg:pl-72 lg:pb-32'
          }`}
      >
        <div className="flex-1 w-full mx-auto p-4 md:p-8">
          <Outlet />
        </div>
      </main>

      {/* Reproductor Global */}
      {!isNowPlayingPage && (
        <div className="relative z-[55]">
          <FloatingPlayer />
        </div>
      )}
    </div>
  );
}