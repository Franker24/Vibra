const BASE_URL = 'https://api.deezer.com';

export default async function handler(request, response) {
  const endpoint = request.query.endpoint;

  if (!endpoint || typeof endpoint !== 'string' || !endpoint.startsWith('/')) {
    return response.status(400).json({ error: 'Missing or invalid Deezer endpoint.' });
  }

  if (endpoint.startsWith('//') || endpoint.includes('://')) {
    return response.status(400).json({ error: 'External URLs are not allowed.' });
  }

  try {
    const deezerResponse = await fetch(`${BASE_URL}${endpoint}`, {
      headers: {
        Accept: 'application/json',
        'User-Agent': 'Vibra/1.0',
      },
    });

    const contentType = deezerResponse.headers.get('content-type') || '';
    const payload = contentType.includes('application/json')
      ? await deezerResponse.json()
      : { error: await deezerResponse.text() };

    response.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');

    if (!deezerResponse.ok) {
      return response.status(deezerResponse.status).json(payload);
    }

    return response.status(200).json(payload);
  } catch (error) {
    return response.status(500).json({
      error: 'Unable to reach Deezer API.',
      detail: error instanceof Error ? error.message : String(error),
    });
  }
}
