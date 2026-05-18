const BASE_URL = 'https://api.deezer.com';

async function readJson(fetchResponse) {
  const text = await fetchResponse.text();

  try {
    return JSON.parse(text);
  } catch {
    return { error: text || `HTTP ${fetchResponse.status}` };
  }
}

async function fetchJson(url) {
  const fetchResponse = await fetch(url, {
    headers: {
      Accept: 'application/json',
      'User-Agent': 'Mozilla/5.0 Vibra/1.0',
    },
  });

  return {
    ok: fetchResponse.ok,
    status: fetchResponse.status,
    payload: await readJson(fetchResponse),
  };
}

export default async function handler(request, response) {
  const endpoint = request.query.endpoint;

  if (!endpoint || typeof endpoint !== 'string' || !endpoint.startsWith('/')) {
    return response.status(400).json({ error: 'Missing or invalid Deezer endpoint.' });
  }

  if (endpoint.startsWith('//') || endpoint.includes('://')) {
    return response.status(400).json({ error: 'External URLs are not allowed.' });
  }

  try {
    const deezerUrl = `${BASE_URL}${endpoint}`;
    const fallbackUrls = [
      deezerUrl,
      `https://corsproxy.io/?${encodeURIComponent(deezerUrl)}`,
      `https://api.allorigins.win/raw?url=${encodeURIComponent(deezerUrl)}`,
    ];

    response.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');

    let lastResult = null;

    for (const url of fallbackUrls) {
      const result = await fetchJson(url);
      lastResult = result;

      if (result.ok && !result.payload?.error) {
        return response.status(200).json(result.payload);
      }

      if (![403, 429, 500, 502, 503, 504].includes(result.status)) {
        break;
      }
    }

    return response.status(lastResult?.status || 502).json({
      error: 'Deezer request failed.',
      detail: lastResult?.payload || null,
    });
  } catch (error) {
    return response.status(500).json({
      error: 'Unable to reach Deezer API.',
      detail: error instanceof Error ? error.message : String(error),
    });
  }
}
