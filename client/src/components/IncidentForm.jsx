import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

const blank = { title: '', service: '', severity: 'P2', status: 'Open', rootCause: '', resolutionSteps: '' };
export default function IncidentForm({ incident, onSave, onClose, saving }) {
  const [form, setForm] = useState(blank);
  const [errors, setErrors] = useState({});
  useEffect(() => setForm(incident ? { ...blank, ...incident } : blank), [incident]);
  function submit(e) {
    e.preventDefault();
    const next = {};
    if (!form.title.trim()) next.title = 'Add an incident title.';
    else if (form.title.trim().length > 120) next.title = 'Keep the title under 120 characters.';
    if (!form.service.trim()) next.service = 'Add the affected service.';
    else if (form.service.trim().length > 60) next.service = 'Keep the service under 60 characters.';
    if (form.rootCause.length > 1000) next.rootCause = 'Keep the root cause under 1,000 characters.';
    if (form.resolutionSteps.length > 2000) next.resolutionSteps = 'Keep the steps under 2,000 characters.';
    setErrors(next);
    if (!Object.keys(next).length) onSave({ ...form, title: form.title.trim(), service: form.service.trim() });
  }
  const field = (key, value) => setForm({ ...form, [key]: value });
  return <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}><section className="form-modal" role="dialog" aria-modal="true" aria-labelledby="form-title"><div className="modal-head"><div><span className="eyebrow">INCIDENT RECORD</span><h2 id="form-title">{incident ? 'Edit incident' : 'Create incident'}</h2></div><button className="icon-button" onClick={onClose} aria-label="Close"><X size={19}/></button></div><form onSubmit={submit} noValidate><div className="form-grid"><label className="wide">Incident title<input autoFocus maxLength="120" value={form.title} onChange={(e) => field('title', e.target.value)} placeholder="What happened?"/>{errors.title && <small className="field-error">{errors.title}</small>}</label><label>Service<input maxLength="60" value={form.service} onChange={(e) => field('service', e.target.value)} placeholder="e.g. auth-api"/>{errors.service && <small className="field-error">{errors.service}</small>}</label><label>Severity<select value={form.severity} onChange={(e) => field('severity', e.target.value)}><option>P1</option><option>P2</option><option>P3</option></select></label><label>Status<select value={form.status} onChange={(e) => field('status', e.target.value)}><option>Open</option><option>Investigating</option><option>Resolved</option></select></label><label className="wide">Root cause<textarea maxLength="1000" rows="3" value={form.rootCause} onChange={(e) => field('rootCause', e.target.value)} placeholder="What caused the incident?"/>{errors.rootCause && <small className="field-error">{errors.rootCause}</small>}</label><label className="wide">Resolution steps<textarea maxLength="2000" rows="3" value={form.resolutionSteps} onChange={(e) => field('resolutionSteps', e.target.value)} placeholder="What was done to resolve it?"/>{errors.resolutionSteps && <small className="field-error">{errors.resolutionSteps}</small>}</label></div><div className="modal-actions"><button type="button" className="button button-quiet" onClick={onClose}>Cancel</button><button className="button button-primary" disabled={saving}>{saving ? 'Saving…' : incident ? 'Save changes' : 'Create incident'}</button></div></form></section></div>;
}
