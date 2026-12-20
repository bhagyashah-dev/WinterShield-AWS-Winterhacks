import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Building2, Check, Eye, EyeOff, HandHelping, LogIn, ShieldCheck, User, X } from 'lucide-react';
import { useAuth } from '@/state/Auth';
import { useAppState } from '@/state/AppState';
import { DEMO_USERS } from '@/data/users';
import { ROLES, areaLabel } from '@/lib/permissions';
import { LogoMark } from '@/components/layout/Logo';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/form';
import { cn } from '@/lib/utils';

export const ROLE_ICONS = { citizen: User, volunteer: HandHelping, ngo: Building2, admin: ShieldCheck };

function AccountCard({ account, selected, onUse }) {
  const role = ROLES[account.role];
  const Icon = ROLE_ICONS[account.role];
  return (
    <li>
      <Card className={cn('flex h-full flex-col p-4', selected && 'border-primary/60 bg-selected/40')}>
        <div className="flex items-start gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-md bg-elevated">
            <Icon className="size-[18px] text-primary" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium">{role.label}</p>
            <p className="text-xs text-fg-3">
              {account.name}
              {account.organisation ? `, ${account.organisation}` : ''}
            </p>
          </div>
        </div>

        <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 rounded-md border border-line bg-canvas px-3 py-2 text-xs">
          <dt className="text-fg-3">Email</dt>
          <dd className="truncate text-fg select-all">{account.email}</dd>
          <dt className="text-fg-3">Password</dt>
          <dd className="text-fg select-all">{account.password}</dd>
          <dt className="text-fg-3">Area</dt>
          <dd className="text-fg-2">{areaLabel(account)}</dd>
        </dl>

        <ul className="mt-3 flex-1 space-y-1 text-xs">
          {role.can.map((item) => (
            <li key={item} className="flex gap-1.5 text-fg-2">
              <Check className="mt-0.5 size-3 shrink-0 text-success" aria-label="Can" />
              {item}
            </li>
          ))}
          {role.cannot.map((item) => (
            <li key={item} className="flex gap-1.5 text-fg-3">
              <X className="mt-0.5 size-3 shrink-0 text-critical" aria-label="Cannot" />
              {item}
            </li>
          ))}
        </ul>

        <Button size="sm" variant={selected ? 'primary' : 'secondary'} className="mt-4" onClick={() => onUse(account)}>
          {selected ? 'Selected' : 'Use this account'}
        </Button>
      </Card>
    </li>
  );
}

export default function Login() {
  const { user, signIn } = useAuth();
  const { state, dispatch, toast } = useAppState();
  const navigate = useNavigate();
  const location = useLocation();
  const first = DEMO_USERS[0];
  const [email, setEmail] = useState(first.email);
  const [password, setPassword] = useState(first.password);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  if (user) return <Navigate to="/" replace />;

  const use = (account) => {
    setEmail(account.email);
    setPassword(account.password);
    setError('');
  };

  const submit = (e) => {
    e.preventDefault();
    const result = signIn(email, password);
    if (result.error) {
      setError(result.error);
      return;
    }
    // Responders start in the area they cover. Others keep a live or searched place,
    // and otherwise start on their default region.
    if (result.user.region !== 'all') dispatch({ type: 'region', region: result.user.region });
    else if (state.location.source === 'region') dispatch({ type: 'region', region: state.settings.defaultRegion });
    toast(`Signed in as ${result.user.name}`, ROLES[result.user.role].label);
    navigate(location.state?.from ?? '/', { replace: true });
  };

  return (
    <div className="min-h-dvh px-4 py-8 md:px-8 md:py-12">
      <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[380px_1fr] lg:gap-10">
        <div className="lg:sticky lg:top-12 lg:self-start">
          <div className="flex items-center gap-3">
            <LogoMark className="size-10" />
            <div className="leading-tight">
              <p className="text-base font-semibold tracking-tight">WinterShield</p>
              <p className="text-xs text-fg-3">Winter Intelligence System</p>
            </div>
          </div>

          <Card className="mt-6 p-5">
            <h1 className="text-xl font-medium">Sign in</h1>
            <p className="mt-1 text-sm text-fg-2">What you can do depends on your role.</p>

            <form onSubmit={submit} className="mt-5 space-y-4" noValidate autoComplete="off">
              <Field label="Email" htmlFor="login-email">
                <Input
                  id="login-email"
                  type="email"
                  autoComplete="off"
                  data-1p-ignore
                  data-lpignore="true"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={Boolean(error)}
                />
              </Field>
              <Field label="Password" htmlFor="login-password">
                <div className="relative">
                  <Input
                    id="login-password"
                    // Demo passwords are printed on this page, so this is a text field masked
                    // with CSS. A real password field makes Chrome offer to save these shared
                    // passwords and warn that they appear in data breaches.
                    type="text"
                    autoComplete="off"
                    spellCheck={false}
                    data-1p-ignore
                    data-lpignore="true"
                    style={showPassword ? undefined : { WebkitTextSecurity: 'disc' }}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    aria-invalid={Boolean(error)}
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute top-1/2 right-1 grid size-7 -translate-y-1/2 place-items-center rounded text-fg-3 hover:text-fg"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </Field>
              {error && (
                <p role="alert" className="text-xs text-critical">
                  {error}
                </p>
              )}
              <Button type="submit" variant="primary" className="w-full">
                <LogIn /> Sign in
              </Button>
            </form>
          </Card>

          <p className="mt-4 text-xs leading-5 text-fg-3">
            These are demo accounts for Winter Hacks judging. Sign-in happens in your browser and is not real
            authentication. Production sign-in will use Amazon Cognito.
          </p>
        </div>

        <section aria-labelledby="demo-accounts">
          <h2 id="demo-accounts" className="text-lg font-medium">Demo accounts</h2>
          <p className="mt-1 text-sm text-fg-2">Pick a role to fill in its email and password, then sign in.</p>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2">
            {DEMO_USERS.map((account) => (
              <AccountCard key={account.id} account={account} selected={account.email === email} onUse={use} />
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
