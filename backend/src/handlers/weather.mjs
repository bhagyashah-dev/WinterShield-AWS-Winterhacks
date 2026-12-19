import { fetchOpenMeteoArea } from '../services/openMeteo.mjs';
import { badRequest, json, withErrors } from '../lib/http.mjs';

/** GET /weather?bounds=south,west,north,east */
export const handler = withErrors(async (event) => {
  const bounds = event.queryStringParameters?.bounds;
  if (!bounds) return badRequest('bounds is required');

  try {
    return json(200, await fetchOpenMeteoArea(bounds));
  } catch (error) {
    return badRequest(error.message);
  }
});
