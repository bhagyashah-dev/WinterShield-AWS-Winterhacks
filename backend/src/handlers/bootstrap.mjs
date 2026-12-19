import { TABLES, scanAll } from '../lib/db.mjs';
import { json, withErrors } from '../lib/http.mjs';

/** GET /bootstrap: everything the dashboard needs on first load. */
export const handler = withErrors(async () => {
  const [hazards, alerts, reports, requests, ngos, volunteerRows] = await Promise.all([
    scanAll(TABLES.hazards),
    scanAll(TABLES.alerts),
    scanAll(TABLES.reports),
    scanAll(TABLES.requests),
    scanAll(TABLES.ngos),
    scanAll(TABLES.volunteers),
  ]);
  const volunteers = Object.fromEntries(volunteerRows.map((v) => [v.region, v.count ?? 0]));
  return json(200, { hazards, alerts, reports, requests, ngos, volunteers });
});
