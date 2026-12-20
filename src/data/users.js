/**
 * Demo accounts for the hackathon build.
 *
 * Sign-in runs entirely in the browser and these passwords are printed on the
 * sign-in page on purpose, so judges can try every role. This is not
 * production authentication: replace it with Amazon Cognito before real use.
 */
export const DEMO_USERS = [
  {
    id: 'u-citizen',
    role: 'citizen',
    name: 'Riya Sharma',
    email: 'citizen@wintershield.in',
    password: 'Citizen@123',
    region: 'all',
    organisation: null,
    assigneeLabel: null,
  },
  {
    id: 'u-volunteer',
    role: 'volunteer',
    name: 'Priya Verma',
    email: 'volunteer@wintershield.in',
    password: 'Volunteer@123',
    region: 'delhi',
    organisation: null,
    // Matches the name volunteers are listed under on ColdSOS requests.
    assigneeLabel: 'Priya (volunteer)',
  },
  {
    id: 'u-ngo',
    role: 'ngo',
    name: 'Arjun Mehta',
    email: 'ngo@wintershield.in',
    password: 'Ngo@123',
    region: 'delhi',
    organisation: 'Sardi Seva Collective',
    assigneeLabel: 'Sardi Seva Collective',
  },
  {
    id: 'u-admin',
    role: 'admin',
    name: 'Meera Iyer',
    email: 'admin@wintershield.in',
    password: 'Admin@123',
    region: 'all',
    organisation: 'State emergency control room',
    assigneeLabel: 'State control room',
  },
];

export function findUser(id) {
  return DEMO_USERS.find((u) => u.id === id) ?? null;
}

/** Never hand the password to the rest of the app. */
export function publicUser(user) {
  if (!user) return null;
  const { password: _password, ...rest } = user;
  return rest;
}
