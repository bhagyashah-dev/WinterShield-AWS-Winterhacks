/**
 * Data access layer.
 *
 * Every screen reads and writes through these functions only.
 *
 * - Without VITE_API_URL: demonstration data, resolved after a short delay.
 * - With VITE_API_URL set to the backend's ApiUrl output (see backend/README.md),
 *   hazards, alerts, reports and ColdSOS requests come from API Gateway + Lambda
 *   + DynamoDB:
 *
 *     GET   /bootstrap
 *     POST  /reports
 *     POST  /reports/{id}/confirm
 *     POST  /requests
 *     PATCH /requests/{id}
 *
 * Weather and AQI series stay on demo data until the backend adds a
 * /regions/{id}/snapshot endpoint.
 *
 * Return shapes are the same in both modes, so the UI does not change.
 */
import { HAZARDS } from '@/data/hazards';
import { ALERTS } from '@/data/alerts';
import { COMMUNITY_REPORTS } from '@/data/reports';
import { REQUESTS, NGOS, VOLUNTEERS } from '@/data/coldsos';
import { hourlySeries, dailyAqi, dailyWeather, currentConditions } from '@/data/series';

const API_URL = import.meta.env.VITE_API_URL?.replace(/\/$/, '');
export const DATA_MODE = API_URL ? 'api' : 'demo';
export const DEMO_SOURCE_NOTE = 'Demonstration data. Readings are simulated, not live.';

const wait = (ms = 350) => new Promise((r) => setTimeout(r, ms));
const clone = (v) => structuredClone(v);
const newId = (prefix) => `${prefix}-${Math.random().toString(36).slice(2, 8)}`;

async function http(path, { method = 'GET', body } = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: body ? { 'content-type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? `Request failed (${res.status})`);
  return data;
}

export async function fetchBootstrap() {
  if (API_URL) return http('/bootstrap');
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
  if (API_URL) return http('/reports', { method: 'POST', body: { ...input, reporter: 'Community member' } });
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

export async function confirmCommunityReport(id) {
  if (API_URL) return http(`/reports/${id}/confirm`, { method: 'POST' });
  await wait(200);
  return { id };
}

export async function createAssistanceRequest(input) {
  if (API_URL) return http('/requests', { method: 'POST', body: input });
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
  if (API_URL) return http(`/requests/${id}`, { method: 'PATCH', body: { status, assignee } });
  await wait(250);
  return { id, status, assignee, at: new Date().toISOString() };
}

export async function saveSettings(settings) {
  await wait(400);
  return settings;
}
