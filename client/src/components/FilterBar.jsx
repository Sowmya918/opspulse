import { Search, RotateCcw } from 'lucide-react';

export default function FilterBar({ filters, onChange, onReset }) {
  return <div className="filter-bar"><label className="search-field"><Search size={17}/><input aria-label="Search title or service" placeholder="Search incidents or services…" value={filters.q} onChange={(e) => onChange({ ...filters, q: e.target.value })}/></label><select aria-label="Filter status" value={filters.status} onChange={(e) => onChange({ ...filters, status: e.target.value })}><option value="">All statuses</option><option>Open</option><option>Investigating</option><option>Resolved</option></select><select aria-label="Filter severity" value={filters.severity} onChange={(e) => onChange({ ...filters, severity: e.target.value })}><option value="">All severities</option><option>P1</option><option>P2</option><option>P3</option></select><button className="button button-quiet reset-button" onClick={onReset}><RotateCcw size={15}/> Reset</button></div>;
}
