import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Modal } from '@/components/ui/modal';
import { Field, Input, Textarea, Segmented } from '@/components/ui/form';
import { PlaceField, placeFromLocation } from '@/components/location/PlaceField';
import { Button } from '@/components/ui/button';
import { ASSISTANCE_CATEGORIES, URGENCY } from '@/data/coldsos';
import { createAssistanceRequest } from '@/services/api';
import { useAppState } from '@/state/AppState';
import { useAuth } from '@/state/Auth';

const EMPTY = { name: '', place: null, category: 'blankets', people: '1', urgency: 'high', description: '' };

export function RequestAssistanceDialog({ open, onOpenChange }) {
  const { state, dispatch, toast } = useAppState();
  const { user } = useAuth();
  // Filled with the signed-in name; it can be changed when asking for someone else.
  const blank = { ...EMPTY, name: user.name, place: placeFromLocation(state.location) };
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
    if (form.name.trim().length < 2) e.name = 'Enter a name so volunteers know who to ask for.';
    if (!form.place) e.place = 'Choose where help is needed.';
    const n = Number(form.people);
    if (!Number.isInteger(n) || n < 1 || n > 200) e.people = 'Enter a whole number between 1 and 200.';
    setErrors(e);
    return !Object.keys(e).length;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    setSaving(true);
    const { place } = form;
    const offset = place.known ? 0.003 : 0;
    try {
      const request = await createAssistanceRequest({
        name: form.name.trim(),
        createdBy: user.id,
        category: form.category,
        people: Number(form.people),
        urgency: form.urgency,
        description: form.description.trim() || 'No details given.',
        placeId: place.id,
        location: place.name,
        area: place.area,
        region: place.region,
        lat: place.latitude + offset,
        lng: place.longitude - offset,
      });
      dispatch({ type: 'requestAdd', request });
      toast('Request sent', 'Nearby volunteers can now see and accept it.');
      setForm(blank);
      onOpenChange(false);
    } catch (err) {
      toast('Request not sent', `${err.message}. Check your connection and try again.`, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onOpenChange={onOpenChange} title="Request assistance" description="For yourself or for people you can see who need help tonight.">
      <form onSubmit={submit} noValidate className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name" htmlFor="req-name" error={errors.name}>
            <Input id="req-name" value={form.name} onChange={set('name')} autoComplete="name" aria-invalid={!!errors.name} />
          </Field>
          <Field label="Number of people" htmlFor="req-people" error={errors.people}>
            <Input id="req-people" type="number" inputMode="numeric" min={1} max={200} value={form.people} onChange={set('people')} aria-invalid={!!errors.people} />
          </Field>
        </div>
        <Field label="Where help is needed" htmlFor="req-place" error={errors.place}>
          <PlaceField id="req-place" value={form.place} onChange={set('place')} invalid={!!errors.place} />
        </Field>
        <Field label="What is needed" htmlFor="req-cat">
          <Segmented label="Assistance category" className="flex w-full [&>button]:flex-1" value={form.category} onChange={set('category')} options={ASSISTANCE_CATEGORIES.map((c) => ({ value: c.id, label: c.label }))} />
        </Field>
        <Field label="Urgency" htmlFor="req-urgency" hint={URGENCY.find((u) => u.id === form.urgency).hint}>
          <Segmented label="Urgency" className="flex w-full [&>button]:flex-1" value={form.urgency} onChange={set('urgency')} options={URGENCY.map((u) => ({ value: u.id, label: u.label }))} />
        </Field>
        <Field label="Description (optional)" htmlFor="req-desc">
          <Textarea id="req-desc" value={form.description} onChange={set('description')} placeholder="Anything that helps volunteers find you or prepare, such as children or elderly people in the group" />
        </Field>
        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button type="submit" variant="primary" disabled={saving}>
            {saving && <Loader2 className="animate-spin" />} Send request
          </Button>
        </div>
      </form>
    </Modal>
  );
}
