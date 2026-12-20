import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Modal } from '@/components/ui/modal';
import { Field, Input, Textarea, Segmented } from '@/components/ui/form';
import { PlaceField, placeFromLocation } from '@/components/location/PlaceField';
import { Button } from '@/components/ui/button';
import { FOG_INTENSITY } from '@/lib/weather';
import { submitCommunityReport } from '@/services/api';
import { useAppState } from '@/state/AppState';
import { useAuth } from '@/state/Auth';

const EMPTY = { place: null, intensity: 'thick', visibility: '120', description: '' };

export function ReportFogDialog({ open, onOpenChange }) {
  const { state, dispatch, toast } = useAppState();
  const { user } = useAuth();
  // Starts on the live or searched place the app is following, if any.
  const blank = { ...EMPTY, place: placeFromLocation(state.location) };
  const [form, setForm] = useState(blank);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  // When the form opens, start on the place the app is following if none is chosen yet.
  useEffect(() => {
    if (open) setForm((f) => (f.place ? f : { ...f, place: placeFromLocation(state.location) }));
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v?.target ? v.target.value : v }));

  const validate = () => {
    const e = {};
    if (!form.place) e.place = 'Choose the road or place you are reporting.';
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
    const { place } = form;
    // Monitored roads get a small offset so the report does not hide the sensor marker.
    const offset = place.known ? 0.004 : 0;
    try {
      const report = await submitCommunityReport({
        category: 'fog',
        reporter: user.name,
        reporterId: user.id,
        placeId: place.id,
        location: place.name,
        area: place.area,
        region: place.region,
        lat: place.latitude + offset,
        lng: place.longitude + offset,
        intensity: form.intensity,
        visibility: Math.round(Number(form.visibility)),
        description: form.description.trim(),
      });
      dispatch({ type: 'reportAdd', report });
      toast('Fog report submitted', 'It shows as unverified until 3 people confirm it.');
      setForm(blank);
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
        <Field label="Location" htmlFor="fog-place" error={errors.place}>
          <PlaceField id="fog-place" value={form.place} onChange={set('place')} invalid={!!errors.place} />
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
