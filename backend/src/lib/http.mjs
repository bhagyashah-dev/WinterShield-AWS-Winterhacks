import { randomUUID } from 'node:crypto';

export const json = (statusCode, body) => ({
  statusCode,
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify(body),
});

export const badRequest = (message) => json(400, { error: message });
export const notFound = (message = 'Not found') => json(404, { error: message });

export function parseBody(event) {
  if (!event.body) return {};
  const raw = event.isBase64Encoded ? Buffer.from(event.body, 'base64').toString('utf8') : event.body;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export const newId = (prefix) => `${prefix}-${randomUUID().slice(0, 8)}`;
export const now = () => new Date().toISOString();

/** Wraps a handler so unexpected errors return a clean 500 and are logged. */
export const withErrors = (fn) => async (event) => {
  try {
    return await fn(event);
  } catch (err) {
    console.error(err);
    return json(500, { error: 'Something went wrong on the server.' });
  }
};
