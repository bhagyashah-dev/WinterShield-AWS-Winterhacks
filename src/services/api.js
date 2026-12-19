/**
 * Data access layer.
 *
 * Every screen reads and writes through these functions only. Today they
 * resolve demonstration data after a short delay. To connect the AWS
 * backend, replace each body with a fetch to API Gateway, e.g.
 *
 *   GET  /hazards?region=        Lambda → DynamoDB `Hazards`
 *   GET  /alerts?region=         Lambda → DynamoDB `Alerts` (published via SNS)
 *   GET  /regions/{id}/snapshot  Lambda → DynamoDB `Observations`
 *   POST /reports                Lambda → DynamoDB `CommunityReports`
 *   POST /requests               Lambda → DynamoDB `AssistanceRequests` → SNS
 *   PATCH /requests/{id}         Lambda → DynamoDB `AssistanceRequests`
 *
 * Return shapes match the demo objects so the UI does not change.
 */
import { HAZARDS } from '@/data/hazards';
import { ALERTS } from '@/data/alerts';
import { COMMUNITY_REPORTS } from '@/data/reports';
import { REQUESTS, NGOS, VOLUNTEERS } from '@/data/coldsos';
import { hourlySeries, dailyAqi, dailyWeather, currentConditions } from '@/data/series';

export const DATA_MODE = 'demo';
export const DEMO_SOURCE_NOTE = 'Demonstration data. Readings are simulated, not live.';

const wait = (ms = 350) => new Promise((r) => setTimeout(r, ms));
const clone = (v) => structuredClone(v);
const newId = (prefix) => `${prefix}-${Math.random().toString(36).slice(2, 8)}`;

export async function fetchBootstrap() {
  await wait(450);
  return clone({
    hazards: HAZARDS,
    alerts: ALERTS,
    reports: COMMUNITY_REPORTS,
    requests: REQUESTS,
    ngos: NGOS,
    volunteers: VOLUNTEERS,
  });
}

export async function fetchRegionSnapshot(regionId) {
  await wait(300);
  const current = currentConditions(regionId);
  return {
    regionId,
    source: 'Demo station network',
    observedAt: current.observedAt,
    current,
    hourly: hourlySeries(regionId),
  };
}

export async function fetchAqiHistory(regionId) {
  await wait(300);
  return dailyAqi(regionId, 30);
}

export async function fetchAgriWeather(regionId) {
  await wait(300);
  return dailyWeather(regionId, 7);
}

export async function submitCommunityReport(input) {
  await wait(500);
  return {
    ...input,
    id: newId('cr'),
    reporter: 'You',
    createdAt: new Date().toISOString(),
    verification: 'unverified',
    confirmations: 0,
  };
}

export async function createAssistanceRequest(input) {
  await wait(500);
  const now = new Date().toISOString();
  return {
    ...input,
    id: newId('cs'),
    status: 'open',
    assignee: null,
    createdAt: now,
    history: [{ status: 'open', at: now }],
  };
}

export async function updateAssistanceRequest(id, status, assignee) {
  await wait(250);
  return { id, status, assignee, at: new Date().toISOString() };
}

export async function saveSettings(settings) {
  await wait(400);
  return settings;
}
