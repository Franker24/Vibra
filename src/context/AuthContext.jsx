import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  // Default simulated user for development
  const mockUser = {
    id: 'user_001',
    name: 'Audiophile Prime',
    type: 'Pro Member',
    email: 'prime@vibra.com',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=150&q=80',
    joinDate: '2023-01-15'
  };

  const defaultNotifications = [
    {
      id: 'welcome_01',
      type: 'welcome',
      title: 'Welcome to Vibra!',
      message: 'Discover your sound with millions of tracks and dynamic playlists.',
      icon: 'graphic_eq',
      iconColor: 'text-purple-500',
      bgColor: 'bg-purple-500/20',
      time: 'Just now',
      read: false
    },
    {
      id: 'welcome_02',
      type: 'pro',
      title: 'Premium Streaming Active',
      message: 'You have access to 320kbps High Fidelity audio. Enjoy the studio quality!',
      icon: 'high_quality',
      iconColor: 'text-cyan-400',
      bgColor: 'bg-cyan-500/20',
      time: '5m ago',
      read: false
    }
  ];

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState(defaultNotifications);

  // Settings
  const [highQuality, setHighQuality] = useState(true);
  const [dataSaver, setDataSaver] = useState(false);
  const [crossfade, setCrossfade] = useState(false);
  const [themeColor, setThemeColor] = useState('purple'); // 'purple', 'cyan', 'pink'

  useEffect(() => {
    // Simulate loading user and settings from session/local storage
    const storedUser = localStorage.getItem('vibra_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }

    const savedNotifs = localStorage.getItem('vibra_notifications');
    if (savedNotifs) {
      setNotifications(JSON.parse(savedNotifs));
    }
    
    const settings = localStorage.getItem('vibra_settings');
    if (settings) {
      const parsed = JSON.parse(settings);
      setHighQuality(parsed.highQuality ?? true);
      setDataSaver(parsed.dataSaver ?? false);
      setCrossfade(parsed.crossfade ?? false);
      setThemeColor(parsed.themeColor ?? 'purple');
    }

    setLoading(false);
  }, []);

  // Save settings when they change
  useEffect(() => {
    if (!loading) {
      localStorage.setItem('vibra_settings', JSON.stringify({
        highQuality,
        dataSaver,
        crossfade,
        themeColor
      }));
    }
  }, [highQuality, dataSaver, crossfade, themeColor, loading]);

  // Save notifications
  useEffect(() => {
    if (!loading) {
      localStorage.setItem('vibra_notifications', JSON.stringify(notifications));
    }
  }, [notifications, loading]);

  const addNotification = (title, message, type = 'info') => {
    const iconMap = {
      welcome: 'graphic_eq',
      pro: 'high_quality',
      info: 'info',
      like: 'favorite',
      music: 'album',
      settings: 'settings',
      profile: 'person'
    };
    const colorMap = {
      welcome: { text: 'text-purple-500', bg: 'bg-purple-500/20' },
      pro: { text: 'text-cyan-400', bg: 'bg-cyan-500/20' },
      info: { text: 'text-blue-400', bg: 'bg-blue-500/20' },
      like: { text: 'text-pink-500', bg: 'bg-pink-500/20' },
      music: { text: 'text-yellow-400', bg: 'bg-yellow-500/20' },
      settings: { text: 'text-emerald-400', bg: 'bg-emerald-500/20' },
      profile: { text: 'text-indigo-400', bg: 'bg-indigo-500/20' }
    };

    const newNotif = {
      id: `notif_${Date.now()}`,
      type,
      title,
      message,
      icon: iconMap[type] || 'info',
      iconColor: colorMap[type]?.text || 'text-blue-400',
      bgColor: colorMap[type]?.bg || 'bg-blue-500/20',
      time: 'Just now',
      read: false
    };

    setNotifications(prev => [newNotif, ...prev].slice(0, 25)); // Cap at 25
  };

  const markAllNotificationsAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const deleteNotification = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const login = (credentials) => {
    const newUser = {
      ...mockUser,
      email: credentials?.email || mockUser.email,
      name: credentials?.name || (credentials?.email ? credentials.email.split('@')[0] : mockUser.name)
    };
    setUser(newUser);
    localStorage.setItem('vibra_user', JSON.stringify(newUser));
    addNotification('Access Granted', `Welcome back, ${newUser.name}!`, 'profile');
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('vibra_user');
    addNotification('Session Closed', 'You have been successfully logged out.', 'info');
  };

  const updateUser = (updates) => {
    const nextUser = {
      ...(user || mockUser),
      ...updates
    };
    setUser(nextUser);
    localStorage.setItem('vibra_user', JSON.stringify(nextUser));
    addNotification('Profile Updated', 'Your profile details and settings have been saved.', 'profile');
  };

  const clearData = () => {
    localStorage.removeItem('vibra_history');
    localStorage.removeItem('vibra_likes');
    localStorage.removeItem('vibra_notifications');
    setNotifications([]);
    window.dispatchEvent(new Event('vibra_data_cleared'));
  };

  return (
    <AuthContext.Provider value={{ 
      user, loading, login, logout, updateUser, clearData,
      themeColor, setThemeColor,
      highQuality, setHighQuality,
      dataSaver, setDataSaver,
      crossfade, setCrossfade,
      notifications, addNotification, markAllNotificationsAsRead, deleteNotification
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
