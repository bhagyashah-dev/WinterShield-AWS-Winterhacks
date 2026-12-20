import { getRegion } from '@/data/regions';

/**
 * Who can do what. Every restriction in the UI comes from this file, so the
 * rules stay in one place and the backend can enforce the same ones later.
 */
export const ROLES = {
  citizen: {
    label: 'Citizen',
    summary: 'Members of the public who see hazards and ask for help.',
    can: [
      'View every module, map and alert',
      'Report fog and confirm other people’s reports, once each',
      'Request assistance for yourself or others',
    ],
    cannot: [
      'Accept or update ColdSOS requests',
      'See the names of people who asked for help',
    ],
  },
  volunteer: {
    label: 'Volunteer',
    summary: 'Registered volunteers who respond to requests in their area.',
    can: [
      'Everything a citizen can do',
      'Accept open requests in your area',
      'Update requests you are handling',
      'See requester names to find people',
    ],
    cannot: [
      'Act on requests outside your area',
      'Update requests handled by someone else',
    ],
  },
  ngo: {
    label: 'NGO coordinator',
    summary: 'Partner NGO staff who manage the response in their area.',
    can: [
      'Everything a volunteer can do',
      'Accept requests on behalf of your organisation',
      'Update any request in your area',
    ],
    cannot: [
      'Act on requests outside your area',
      'Verify reports without community confirmations',
    ],
  },
  admin: {
    label: 'Control room admin',
    summary: 'State emergency control room with full access.',
    can: [
      'Everything an NGO coordinator can do, in every area',
      'Verify community reports immediately',
    ],
    cannot: [],
  },
};

const RESPONDERS = ['volunteer', 'ngo', 'admin'];

export function roleLabel(role) {
  return ROLES[role]?.label ?? role;
}

export function areaLabel(user) {
  return user.region === 'all' ? 'All areas' : getRegion(user.region).name;
}

function inArea(user, item) {
  return user.region === 'all' || item.region === user.region;
}

/** Whether a community report can be confirmed by this user, and why not. */
export function canConfirmReport(user, report) {
  if (!user) return { allowed: false };
  if (report.verification === 'verified') return { allowed: false };
  if (report.reporterId === user.id) return { allowed: false, reason: 'Your report. Others need to confirm it.' };
  if (report.confirmedBy?.includes(user.id)) return { allowed: false, reason: 'You confirmed this.' };
  return { allowed: true };
}

export function canVerifyReport(user, report) {
  return Boolean(user) && user.role === 'admin' && report.verification !== 'verified';
}

export function canSeeRequester(user, request) {
  if (!user) return false;
  return RESPONDERS.includes(user.role) || request.createdBy === user.id;
}

/** Whether this user can move a ColdSOS request to its next step, and why not. */
export function canAdvanceRequest(user, request) {
  if (!user || request.status === 'resolved') return { allowed: false };
  if (!RESPONDERS.includes(user.role)) return { allowed: false, reason: 'Volunteers and NGOs update requests.' };
  if (user.role === 'admin') return { allowed: true };
  if (!inArea(user, request)) return { allowed: false, reason: `Outside your area (${areaLabel(user)}).` };
  if (user.role === 'ngo') return { allowed: true };
  // Volunteers: accept anything open in their area, then only update their own.
  if (request.status === 'open') return { allowed: true };
  if (request.assignee === user.assigneeLabel) return { allowed: true };
  return { allowed: false, reason: 'Only the handler or an NGO coordinator can update this.' };
}
