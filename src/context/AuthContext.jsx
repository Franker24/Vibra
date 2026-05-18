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

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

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

  const login = (credentials) => {
    const newUser = {
      ...mockUser,
      email: credentials?.email || mockUser.email,
      name: credentials?.name || (credentials?.email ? credentials.email.split('@')[0] : mockUser.name)
    };
    setUser(newUser);
    localStorage.setItem('vibra_user', JSON.stringify(newUser));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('vibra_user');
  };

  const updateUser = (updates) => {
    setUser((current) => {
      const nextUser = {
        ...(current || mockUser),
        ...updates
      };
      localStorage.setItem('vibra_user', JSON.stringify(nextUser));
      return nextUser;
    });
  };

  const clearData = () => {
    localStorage.removeItem('vibra_history');
    localStorage.removeItem('vibra_likes');
    // We can dispatch a custom event to notify other components if needed
    window.dispatchEvent(new Event('vibra_data_cleared'));
  };

  return (
    <AuthContext.Provider value={{ 
      user, loading, login, logout, updateUser, clearData,
      themeColor, setThemeColor,
      highQuality, setHighQuality,
      dataSaver, setDataSaver,
      crossfade, setCrossfade
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
