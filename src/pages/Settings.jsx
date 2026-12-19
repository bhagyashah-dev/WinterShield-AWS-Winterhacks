import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useAppState } from '@/state/AppState';
import { saveSettings } from '@/services/api';
import { REGIONS } from '@/data/regions';
import { CATEGORY_META, CATEGORY_ORDER } from '@/lib/categories';
import { Card, CardHeader, CardBody } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Field, Input, Select, Switch } from '@/components/ui/form';
import { PageHeader } from '@/components/dashboard/PageHeader';

export default function Settings() {
  const { state, dispatch, toast } = useAppState();
  const [form, setForm] = useState(state.settings);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const setIn = (group, k, v) => setForm((f) => ({ ...f, [group]: { ...f[group], [k]: v } }));
  const dirty = JSON.stringify(form) !== JSON.stringify(state.settings);

  const save = async (e) => {
    e.preventDefault();
    if (form.name.trim().length < 2) {
      setError('Enter your name.');
      return;
    }
    setError('');
    setSaving(true);
    const saved = await saveSettings(form);
    dispatch({ type: 'settings', settings: saved });
    if (saved.defaultRegion !== state.region) dispatch({ type: 'region', region: saved.defaultRegion });
    toast('Settings saved');
    setSaving(false);
  };

  return (
    <form onSubmit={save} className="mx-auto max-w-3xl">
      <PageHeader title="Settings" description="Your profile, locations and how you get alerted." showRegion={false} />

      <div className="space-y-4">
        <Card>
          <CardHeader title="Profile" />
          <CardBody className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name" htmlFor="set-name" error={error}>
              <Input id="set-name" value={form.name} onChange={(e) => set('name', e.target.value)} aria-invalid={!!error} />
            </Field>
            <Field label="Role" htmlFor="set-role">
              <Select id="set-role" value={form.role} onChange={(e) => set('role', e.target.value)}>
                {['Regional coordinator', 'Volunteer', 'Farmer', 'Commuter', 'NGO staff'].map((r) => <option key={r}>{r}</option>)}
              </Select>
            </Field>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Location preferences" description="Used as the starting view on every page" />
          <CardBody className="grid gap-4 sm:grid-cols-2">
            <Field label="Default location" htmlFor="set-region">
              <Select id="set-region" value={form.defaultRegion} onChange={(e) => set('defaultRegion', e.target.value)}>
                {REGIONS.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </Select>
            </Field>
            <Field label="Alert radius" htmlFor="set-radius" hint="Alerts outside this distance are not sent to you.">
              <Select id="set-radius" value={form.radius} onChange={(e) => set('radius', e.target.value)}>
                {['10', '25', '50', '100'].map((r) => <option key={r} value={r}>{r} km</option>)}
              </Select>
            </Field>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Notification preferences" description="Where alerts reach you" />
          <CardBody className="divide-y divide-line">
            <Switch id="ch-push" label="Push notifications" description="On this device" checked={form.channels.push} onChange={(v) => setIn('channels', 'push', v)} />
            <Switch id="ch-sms" label="SMS" description="Works without mobile data" checked={form.channels.sms} onChange={(v) => setIn('channels', 'sms', v)} />
            <Switch id="ch-email" label="Email digest" description="A summary every morning at 06:00" checked={form.channels.email} onChange={(v) => setIn('channels', 'email', v)} />
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Hazard alert preferences" description="Choose which hazards you hear about" />
          <CardBody>
            <div className="divide-y divide-line">
              {CATEGORY_ORDER.map((c) => (
                <Switch key={c} id={`cat-${c}`} label={CATEGORY_META[c].hazardLabel} description={`From ${CATEGORY_META[c].module}`} checked={form.categories[c]} onChange={(v) => setIn('categories', c, v)} />
              ))}
            </div>
            <Field label="Minimum severity" htmlFor="set-sev" className="mt-3 sm:w-64">
              <Select id="set-sev" value={form.minSeverity} onChange={(e) => set('minSeverity', e.target.value)}>
                <option value="critical">Critical only</option>
                <option value="warning">Warning and above</option>
                <option value="advisory">Advisory and above</option>
              </Select>
            </Field>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Account" />
          <CardBody className="grid gap-4 sm:grid-cols-2">
            <Field label="Language" htmlFor="set-lang">
              <Select id="set-lang" value={form.language} onChange={(e) => set('language', e.target.value)}>
                <option value="en">English</option>
                <option value="hi">हिन्दी (Hindi)</option>
                <option value="pa">ਪੰਜਾਬੀ (Punjabi)</option>
              </Select>
            </Field>
            <Field label="Units" htmlFor="set-units">
              <Select id="set-units" value={form.units} onChange={(e) => set('units', e.target.value)}>
                <option value="metric">Metric (°C, m, km/h)</option>
                <option value="imperial">Imperial (°F, ft, mph)</option>
              </Select>
            </Field>
            <p className="text-xs text-fg-3 sm:col-span-2">Sign-in and account management will be available when the AWS backend is connected.</p>
          </CardBody>
        </Card>
      </div>

      <div className="sticky bottom-16 mt-4 flex items-center justify-end gap-2 rounded-xl border border-line bg-sidebar/95 p-3 md:bottom-4">
        <span className="mr-auto text-xs text-fg-3">{dirty ? 'You have unsaved changes.' : 'All changes saved.'}</span>
        <Button type="button" variant="ghost" disabled={!dirty} onClick={() => setForm(state.settings)}>Discard</Button>
        <Button type="submit" variant="primary" disabled={!dirty || saving}>
          {saving && <Loader2 className="animate-spin" />} Save changes
        </Button>
      </div>
    </form>
  );
}
