import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fetchOpenMeteoArea } from './src/services/openMeteo.mjs';
import { searchPlaces } from './src/services/geocoding.mjs';

const PORT = Number(process.env.PORT ?? 3001);
const NGOS = JSON.parse(await readFile(new URL('./src/data/ngos.json', import.meta.url), 'utf8'));

const cors = {
  'access-control-Allow-origin': '*',
  'access-control-Allow-methods': 'GET, OPTIONS',
  'access-control-Allow-headers': 'content-type',
  'content-type': 'application/json',
};

function send(response, statusCode, body) {
  response.writeHead(statusCode, cors);
  response.end(JSON.stringify(body));
}

function distanceKm(lat1, lng1, lat2, lng2) {
  const radius = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * radius * Math.asin(Math.sqrt(a));
}

const server = createServer(async (request, response) => {
  if (request.method === 'OPTIONS') {
    response.writeHead(204, cors);
    response.end();
    return;
  }

  const url = new URL(request.url ?? '/', `http://${request.headers.host ?? 'localhost'}`);
  if (request.method === 'GET' && url.pathname === '/health') {
    send(response, 200, { status: 'ok', service: 'wintershield-open-meteo' });
    return;
  }

  if (request.method === 'GET' && url.pathname === '/places') {
    const query = url.searchParams.get('q');
    if (!query) {
      send(response, 400, { error: 'q is required' });
      return;
    }
    try {
      send(response, 200, await searchPlaces(query));
    } catch (error) {
      send(response, 502, { error: error.message });
    }
    return;
  }

  if (request.method === 'GET' && url.pathname === '/ngos') {
    const latParam = url.searchParams.get('lat');
    const lngParam = url.searchParams.get('lng');
    const lat = latParam === null ? Number.NaN : Number(latParam);
    const lng = lngParam === null ? Number.NaN : Number(lngParam);
    const service = url.searchParams.get('service');
    const limit = Math.min(100, Math.max(1, Number(url.searchParams.get('limit') ?? 100)));
    let records = service ? NGOS.filter((ngo) => ngo.services.includes(service)) : NGOS;
    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      records = records
        .map((ngo) => ({ ...ngo, distance: distanceKm(lat, lng, ngo.lat, ngo.lng) }))
        .sort((a, b) => a.distance - b.distance)
        .slice(0, limit);
    }
    send(response, 200, records);
    return;
  }

  if (request.method === 'GET' && url.pathname === '/weather') {
    const bounds = url.searchParams.get('bounds');
    if (!bounds) {
      send(response, 400, { error: 'bounds is required' });
      return;
    }

    try {
      send(response, 200, await fetchOpenMeteoArea(bounds));
    } catch (error) {
      console.error(error);
      send(response, 502, { error: error.message });
    }
    return;
  }

  send(response, 404, { error: 'Not found' });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`WinterShield backend: http://localhost:${PORT}`);
});
