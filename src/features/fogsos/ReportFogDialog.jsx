import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Modal } from '@/components/ui/modal';
import { Field, Input, Select, Textarea, Segmented } from '@/components/ui/form';
import { Button } from '@/components/ui/button';
import { PLACES, getPlace } from '@/data/places';
import { FOG_INTENSITY } from '@/lib/weather';
import { submitCommunityReport } from '@/services/api';
import { useAppState } from '@/state/AppState';
import { useAuth } from '@/state/Auth';

const EMPTY = { placeId: '', intensity: 'thick', visibility: '120', description: '' };

export function ReportFogDialog({ open, onOpenChange }) {
  const { dispatch, toast } = useAppState();
  const { user } = useAuth();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v?.target ? v.target.value : v }));

  const validate = () => {
    const e = {};
    if (!form.placeId) e.placeId = 'Choose the road or place you are reporting.';
    const vis = Number(form.visibility);
    if (!form.visibility || Number.isNaN(vis) || vis < 5 || vis > 2000) e.visibility = 'Enter a visibility between 5 and 2000 metres.';
    if (form.description.trim().length < 10) e.description = 'Describe what you see in at least 10 characters.';
    setErrors(e);
    return !Object.keys(e).length;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    setSaving(true);
    const place = getPlace(form.placeId);
    try {
      const report = await submitCommunityReport({
        category: 'fog',
        reporter: user.name,
        reporterId: user.id,
        placeId: place.id,
        location: place.name,
        area: place.area,
        region: place.region,
        lat: place.lat + 0.004,
        lng: place.lng + 0.004,
        intensity: form.intensity,
        visibility: Math.round(Number(form.visibility)),
        description: form.description.trim(),
      });
      dispatch({ type: 'reportAdd', report });
      toast('Fog report submitted', 'It shows as unverified until 3 people confirm it.');
      setForm(EMPTY);
      onOpenChange(false);
    } catch (err) {
      toast('Report not submitted', `${err.message}. Check your connection and try again.`, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onOpenChange={onOpenChange} title="Report fog" description="Tell other road users what you can see right now.">
      <form onSubmit={submit} noValidate className="space-y-4">
        <Field label="Location" htmlFor="fog-place" error={errors.placeId}>
          <Select id="fog-place" value={form.placeId} onChange={set('placeId')} aria-invalid={!!errors.placeId}>
            <option value="">Select a road or place</option>
            {PLACES.filter((p) => p.road).map((p) => (
              <option key={p.id} value={p.id}>{p.name}, {p.area}</option>
            ))}
          </Select>
        </Field>
        <Field label="Fog intensity" htmlFor="fog-intensity">
          <Segmented
            label="Fog intensity"
            className="flex w-full [&>button]:flex-1"
            value={form.intensity}
            onChange={(v) => setForm((f) => ({ ...f, intensity: v, visibility: String(FOG_INTENSITY.find((i) => i.id === v).visibility) }))}
            options={FOG_INTENSITY.map((i) => ({ value: i.id, label: i.label }))}
          />
          <p className="text-xs text-fg-3">{FOG_INTENSITY.find((i) => i.id === form.intensity).hint} visibility</p>
        </Field>
        <Field label="Estimated visibility (metres)" htmlFor="fog-vis" error={errors.visibility} hint="How far ahead you can clearly see a vehicle.">
          <Input id="fog-vis" type="number" inputMode="numeric" min={5} max={2000} value={form.visibility} onChange={set('visibility')} aria-invalid={!!errors.visibility} />
        </Field>
        <Field label="Description" htmlFor="fog-desc" error={errors.description}>
          <Textarea id="fog-desc" value={form.description} onChange={set('description')} placeholder="For example: trucks stopped on the shoulder, fog thickest near the bridge" aria-invalid={!!errors.description} />
        </Field>
        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button type="submit" variant="primary" disabled={saving}>
            {saving && <Loader2 className="animate-spin" />} Submit report
          </Button>
        </div>
      </form>
    </Modal>
  );
}
