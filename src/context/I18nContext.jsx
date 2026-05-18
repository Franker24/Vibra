import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const I18nContext = createContext(null);

const dictionary = {
  en: {
    searchPlaceholder: 'Search for artists, tracks, or genres...',
    mobileSearch: 'Search',
    notifications: 'Notifications',
    markAllRead: 'Mark all as read',
    preferences: 'Preferences',
    highQuality: 'High Quality Audio',
    dataSaver: 'Data Saver Mode',
    crossfade: 'Crossfade',
    accentColor: 'Accent Color',
    clearLocalData: 'Clear Local Data',
    login: 'Log in',
    logout: 'Log out',
    dashboard: 'Dashboard',
    library: 'Library',
    discover: 'Discover',
    trending: 'Trending',
    genres: 'Genres',
    artists: 'Artists',
    events: 'Events',
    guest: 'Guest',
    clickToLogin: 'Click to log in',
    signIn: 'Sign in',
    signUp: 'Sign up',
    createAccount: 'Create account',
    signInSubtitle: 'Sign in to keep your library and history on this device.',
    signUpSubtitle: 'Create a demo profile to explore Vibra like a real account.',
    name: 'Name',
    email: 'Email',
    password: 'Password',
    demoPasswordHint: 'Password must be at least 8 characters.',
    fillAllFields: 'Please fill in all fields.',
    passwordTooShort: 'Password must be at least 8 characters.',
    noAccount: "Don't have an account?",
    hasAccount: 'Already have an account?',
    signUpFree: 'Sign up for free',
    backToSignIn: 'Back to sign in',
    demoOnly: 'Demo access only. No real account is created.',
    previewMode: 'Preview mode',
    enterDemo: 'Enter demo',
    overview: 'Overview',
    playlists: 'Playlists',
    history: 'History',
    editProfile: 'Edit Profile',
    openLibrary: 'Open Library',
    likedSongs: 'Liked Songs',
    listeningHistory: 'Listening History',
    findYourFrequency: 'Find Your Frequency',
    searchInputPlaceholder: 'Search tracks, artists, moods...',
    searchAgain: 'Search again...',
    searchResults: 'Search Results',
    resultsFor: 'Results for',
    tracks: 'Tracks',
  },
  es: {
    searchPlaceholder: 'Buscar artistas, canciones o géneros...',
    mobileSearch: 'Buscar',
    notifications: 'Notificaciones',
    markAllRead: 'Marcar todo como leído',
    preferences: 'Preferencias',
    highQuality: 'Audio en alta calidad',
    dataSaver: 'Modo ahorro de datos',
    crossfade: 'Crossfade',
    accentColor: 'Color principal',
    clearLocalData: 'Borrar datos locales',
    login: 'Entrar',
    logout: 'Salir',
    dashboard: 'Panel',
    library: 'Biblioteca',
    discover: 'Descubrir',
    trending: 'Tendencias',
    genres: 'Géneros',
    artists: 'Artistas',
    events: 'Eventos',
    guest: 'Invitado',
    clickToLogin: 'Click para entrar',
    signIn: 'Iniciar sesión',
    signUp: 'Registrarse',
    createAccount: 'Crear cuenta',
    signInSubtitle: 'Inicia sesión para guardar tu biblioteca e historial en este dispositivo.',
    signUpSubtitle: 'Crea un perfil demo para explorar Vibra como si fuera una cuenta real.',
    name: 'Nombre',
    email: 'Email',
    password: 'Contraseña',
    demoPasswordHint: 'La contraseña debe tener al menos 8 caracteres.',
    fillAllFields: 'Completá todos los campos.',
    passwordTooShort: 'La contraseña debe tener al menos 8 caracteres.',
    noAccount: '¿No tenés cuenta?',
    hasAccount: '¿Ya tenés cuenta?',
    signUpFree: 'Registrate gratis',
    backToSignIn: 'Volver a iniciar sesión',
    demoOnly: 'Acceso demo. No se crea una cuenta real.',
    previewMode: 'Modo preview',
    enterDemo: 'Entrar demo',
    overview: 'Resumen',
    playlists: 'Playlists',
    history: 'Historial',
    editProfile: 'Editar perfil',
    openLibrary: 'Abrir biblioteca',
    likedSongs: 'Canciones favoritas',
    listeningHistory: 'Historial de escucha',
    findYourFrequency: 'Encontrá tu frecuencia',
    searchInputPlaceholder: 'Buscar canciones, artistas, moods...',
    searchAgain: 'Buscar de nuevo...',
    searchResults: 'Resultados',
    resultsFor: 'Resultados para',
    tracks: 'Canciones',
  },
};

export function I18nProvider({ children }) {
  const [language, setLanguage] = useState(() => localStorage.getItem('vibra_language') || 'en');

  useEffect(() => {
    localStorage.setItem('vibra_language', language);
    document.documentElement.lang = language;
  }, [language]);

  const value = useMemo(() => ({
    language,
    setLanguage,
    toggleLanguage: () => setLanguage((current) => (current === 'en' ? 'es' : 'en')),
    t: (key) => dictionary[language]?.[key] || dictionary.en[key] || key,
  }), [language]);

  return (
    <I18nContext.Provider value={value}>
      {children}
    </I18nContext.Provider>
  );
}

export const useI18n = () => useContext(I18nContext);
