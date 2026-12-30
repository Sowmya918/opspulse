import { useCallback, useEffect, useState } from 'react';
import { Activity, Bell, Plus, Radio, RefreshCw } from 'lucide-react';
import { createIncident, deleteIncident, getIncidents, getStats, updateIncident } from '../api/incidents';
import SummaryCards from '../components/SummaryCards';
import IncidentForm from '../components/IncidentForm';
import FilterBar from '../components/FilterBar';
import IncidentList from '../components/IncidentList';

const cleanFilters = { q: '', status: '', severity: '' };
export default function Dashboard() {
  const [incidents, setIncidents] = useState([]); const [stats, setStats] = useState({});
  const [filters, setFilters] = useState(cleanFilters); const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null); const [loading, setLoading] = useState(true); const [saving, setSaving] = useState(false); const [error, setError] = useState('');
  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { const [list, summary] = await Promise.all([getIncidents(filters), getStats()]); setIncidents(list.data); setStats(summary.data); }
    catch (e) { setError(e.message); } finally { setLoading(false); }
  }, [filters]);
  useEffect(() => { const timer = setTimeout(load, filters.q ? 250 : 0); return () => clearTimeout(timer); }, [load]);
  async function save(data) { setSaving(true); setError(''); try { if (editing) await updateIncident(editing._id, data); else await createIncident(data); setFormOpen(false); setEditing(null); await load(); } catch (e) { setError(e.message); } finally { setSaving(false); } }
  async function changeStatus(item, status) { setError(''); try { await updateIncident(item._id, { status }); await load(); } catch (e) { setError(e.message); } }
  async function remove(item) { if (!window.confirm(`Delete “${item.title}”? This cannot be undone.`)) return; setError(''); try { await deleteIncident(item._id); await load(); } catch (e) { setError(e.message); } }
  function edit(item) { setEditing(item); setFormOpen(true); }
  return <div className="app-shell"><header className="topbar"><a href="#home" className="brand"><span className="brand-mark"><Activity size={19}/></span><span>ops<span className="brand-pulse">pulse</span></span><span className="brand-divider"/><span className="brand-caption">INCIDENT DESK</span></a><div className="topbar-right"><span className="live-indicator"><i/> Systems operational</span><button className="icon-button top-bell" aria-label="Notifications"><Bell size={17}/><i/></button><span className="avatar">OP</span></div></header><main className="main-content"><div className="page-heading"><div><div className="breadcrumb"><span>WORKSPACE</span><span>/</span><span>OVERVIEW</span></div><h1>Incident overview</h1><p>Track, triage, and resolve service disruptions.</p></div><div className="heading-actions"><button className="button button-quiet refresh-button" onClick={load}><RefreshCw size={15}/> Refresh</button><button className="button button-primary" onClick={() => { setEditing(null); setFormOpen(true); }}><Plus size={17}/> New incident</button></div></div><SummaryCards stats={stats}/><section className="incidents-panel"><div className="panel-head"><div><div className="panel-title"><h2>All incidents</h2><span className="count-pill">{incidents.length}</span></div><p>Monitor and manage your active incidents</p></div><div className="panel-status"><Radio size={14}/><span>LIVE FEED</span></div></div><FilterBar filters={filters} onChange={setFilters} onReset={() => setFilters(cleanFilters)}/>{error && <div role="alert" className="error-banner"><span>{error}</span><button onClick={() => setError('')}>Dismiss</button></div>}{loading ? <div className="loading-state"><span className="spinner"/> Loading incidents…</div> : <IncidentList incidents={incidents} onEdit={edit} onDelete={remove} onStatus={changeStatus}/>}<footer className="panel-footer"><span>Showing <strong>{incidents.length}</strong> {incidents.length === 1 ? 'incident' : 'incidents'}</span><span>Updated just now <i className="footer-dot"/></span></footer></section><footer className="page-footer"><span>OpsPulse <span>v1.0</span></span><span>Stay ahead of the incident.</span></footer></main>{formOpen && <IncidentForm incident={editing} onSave={save} onClose={() => { setFormOpen(false); setEditing(null); }} saving={saving}/>}</div>;
}
