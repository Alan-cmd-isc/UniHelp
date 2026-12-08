import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Inbox, MessageSquare, Ticket } from 'lucide-react';
import { api } from '../api/client';
import { PriorityBadge, StatusBadge } from '../components/Badge';
import { formatDate } from '../utils/labels';

const TABS = [
  { id: 'active', label: 'Activas', match: (item) => ['ASIGNADA', 'EN_PROCESO'].includes(item.status) },
  { id: 'resolved', label: 'Resueltas', match: (item) => item.status === 'RESUELTA' },
  { id: 'all', label: 'Todas', match: () => true },
];

export default function Assignments() {
  const [incidences, setIncidences] = useState([]);
  const [tab, setTab] = useState('active');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api
      .get('/assignments/my-incidences')
      .then((data) => {
        if (active) setIncidences(data.incidences);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const counts = useMemo(
    () =>
      TABS.reduce((acc, current) => {
        acc[current.id] = incidences.filter(current.match).length;
        return acc;
      }, {}),
    [incidences],
  );

  const visible = incidences.filter(TABS.find((item) => item.id === tab).match);

  return (
    <div className="stack-lg">
      <header className="page-header">
        <div>
          <h2>Mi bandeja operativa</h2>
          <p className="page-subtitle">Incidencias asignadas a ti, ordenadas por prioridad y fecha.</p>
        </div>
      </header>

      {error ? (
        <div className="alert alert--error">
          <AlertCircle size={18} /> {error}
        </div>
      ) : null}

      <div className="tabs">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`tab ${tab === item.id ? 'tab--active' : ''}`}
            onClick={() => setTab(item.id)}
          >
            {item.label}
            <span className="tab__count">{counts[item.id]}</span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="card empty">
          <div className="spinner" />
          <p>Cargando bandeja…</p>
        </div>
      ) : null}

      {!loading && visible.length === 0 ? (
        <div className="card empty">
          <Inbox size={28} />
          <p>No tienes incidencias en esta pestaña.</p>
        </div>
      ) : null}

      {!loading && visible.length > 0 ? (
        <div className="grid grid--cards">
          {visible.map((incidence) => (
            <Link className="card incidence-card" key={incidence.id} to={`/incidences/${incidence.id}`}>
              <div className="incidence-card__top">
                <PriorityBadge priority={incidence.priority} />
                <StatusBadge status={incidence.status} />
              </div>
              <strong className="incidence-card__title">{incidence.title}</strong>
              <p className="incidence-card__meta">
                {incidence.category?.name} · {incidence.location}
              </p>
              <div className="incidence-card__footer">
                <span>
                  <Ticket size={14} /> Reportó {incidence.reporter?.name}
                </span>
                <span>
                  <MessageSquare size={14} /> {incidence.historyCount} registro(s)
                </span>
              </div>
              <span className="incidence-card__date">{formatDate(incidence.createdAt)}</span>
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );
}
