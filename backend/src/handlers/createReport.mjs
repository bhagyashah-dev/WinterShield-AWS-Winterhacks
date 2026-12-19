import { PutCommand } from '@aws-sdk/lib-dynamodb';
import { db, TABLES } from '../lib/db.mjs';
import { badRequest, json, newId, now, parseBody, withErrors } from '../lib/http.mjs';
import { checkReport } from '../lib/validate.mjs';

/** POST /reports: a community observation. Starts unverified. */
export const handler = withErrors(async (event) => {
  const b = parseBody(event);
  if (!b) return badRequest('Body must be valid JSON');
  const error = checkReport(b);
  if (error) return badRequest(error);

  const item = {
    id: newId('cr'),
    category: b.category,
    placeId: b.placeId ?? null,
    location: b.location.trim(),
    area: b.area ?? '',
    region: b.region,
    lat: b.lat,
    lng: b.lng,
    intensity: b.intensity ?? null,
    visibility: b.visibility ?? null,
    description: b.description.trim(),
    reporter: b.reporter ?? 'Anonymous',
    createdAt: now(),
    verification: 'unverified',
    confirmations: 0,
  };
  await db.send(new PutCommand({ TableName: TABLES.reports, Item: item }));
  return json(201, item);
});
