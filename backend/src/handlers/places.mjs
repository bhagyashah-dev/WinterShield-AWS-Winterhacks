import { searchPlaces } from '../services/geocoding.mjs';
import { badRequest, json, withErrors } from '../lib/http.mjs';

/** GET /places?q=place-name */
export const handler = withErrors(async (event) => {
  const query = event.queryStringParameters?.q;
  if (!query) return badRequest('q is required');

  try {
    return json(200, await searchPlaces(query));
  } catch (error) {
    return badRequest(error.message);
  }
});
