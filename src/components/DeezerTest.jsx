import { useState } from 'react';

export default function DeezerTest() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const searchDeezer = async (e) => {
    e.preventDefault();
    if (!query) return;

    setLoading(true);
    setError(null);

    try {
      // Usamos un proxy CORS (corsproxy.io) para evitar el bloqueo del navegador
      const url = `https://corsproxy.io/?https://api.deezer.com/search?q=${encodeURIComponent(query)}`;
      const response = await fetch(url);
      
      if (!response.ok) throw new Error('Error al conectar con la API');
      
      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error.message);
      }

      setResults(data.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto mt-xl p-md bg-surface border border-outline-variant rounded-2xl shadow-lg z-20 relative">
      <h2 className="text-2xl font-bold mb-md text-white">Prueba de API Deezer</h2>
      
      <form onSubmit={searchDeezer} className="flex gap-sm mb-md">
        <input 
          type="text" 
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Busca una canción o artista..."
          className="flex-1 bg-surface-variant border border-outline rounded-full px-md py-sm text-white focus:border-primary focus:outline-none"
        />
        <button 
          type="submit" 
          disabled={loading}
          className="px-xl py-sm rounded-full bg-primary text-on-primary font-bold hover:bg-primary/90 transition-all disabled:opacity-50"
        >
          {loading ? 'Buscando...' : 'Buscar'}
        </button>
      </form>

      {error && <div className="text-red-400 mb-md">{error}</div>}

      <div className="flex flex-col gap-sm max-h-[400px] overflow-y-auto pr-sm">
        {results.map((track) => (
          <div key={track.id} className="flex items-center gap-md p-sm bg-surface-variant rounded-xl hover:bg-white/5 transition-all">
            <img 
              src={track.album.cover_small} 
              alt={track.album.title} 
              className="w-12 h-12 rounded-md object-cover"
            />
            <div className="flex-1 min-w-0">
              <h3 className="text-white font-semibold truncate">{track.title}</h3>
              <p className="text-outline text-sm truncate">{track.artist.name}</p>
            </div>
            {track.preview && (
              <audio 
                controls 
                src={track.preview} 
                className="w-32 h-8"
              />
            )}
          </div>
        ))}
        {results.length === 0 && !loading && !error && (
          <p className="text-outline text-center py-md">No hay resultados. Prueba a buscar algo.</p>
        )}
      </div>
    </div>
  );
}
