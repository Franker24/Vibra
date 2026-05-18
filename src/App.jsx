import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Landing from './pages/Landing';
import Discover from './pages/Discover';
import Genres from './pages/Genres';
import GenreDetail from './pages/GenreDetail';
import PlaylistDetail from './pages/PlaylistDetail';
import Artists from './pages/Artists';
import NowPlaying from './pages/NowPlaying';
import Dashboard from './pages/Dashboard';
import Trending from './pages/Trending';
import Events from './pages/Events';
import Search from './pages/Search';
import { PlayerProvider } from './context/PlayerContext';
import { AuthProvider } from './context/AuthContext';
import { I18nProvider } from './context/I18nContext';

function App() {
  return (
    <I18nProvider>
      <AuthProvider>
        <PlayerProvider>
          <BrowserRouter>
            <Routes>
              <Route element={<Layout />}>
                <Route path="/" element={<Landing />} />
                <Route path="/discover" element={<Discover />} />
                <Route path="/genres" element={<Genres />} />
                <Route path="/genres/:id" element={<GenreDetail />} />
                <Route path="/playlist/:id" element={<PlaylistDetail />} />
                <Route path="/artists" element={<Artists />} />
                <Route path="/now-playing" element={<NowPlaying />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/trending" element={<Trending />} />
                <Route path="/events" element={<Events />} />
                <Route path="/search" element={<Search />} />
                <Route path="/biblioteca" element={<Dashboard />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </PlayerProvider>
      </AuthProvider>
    </I18nProvider>
  );
}

export default App;
