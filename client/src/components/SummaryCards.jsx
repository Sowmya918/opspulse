import { Activity, CircleDot, Clock3, CheckCircle2, Siren } from 'lucide-react';

const cards = [
  ['total', 'Total incidents', Activity, 'blue'],
  ['open', 'Open', CircleDot, 'red'],
  ['investigating', 'Investigating', Clock3, 'amber'],
  ['resolved', 'Resolved', CheckCircle2, 'green'],
  ['criticalOpen', 'Critical · P1', Siren, 'purple']
];
export default function SummaryCards({ stats }) {
  return <section className="summary-grid" aria-label="Incident summary">{cards.map(([key, label, Icon, tone]) => <article className="summary-card" key={key}><div className={`summary-icon ${tone}`}><Icon size={17}/></div><p>{label}</p><strong>{stats[key] ?? 0}</strong></article>)}</section>;
}
