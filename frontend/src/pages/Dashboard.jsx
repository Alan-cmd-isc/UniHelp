import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  Clock,
  Inbox,
  PlusCircle,
  Ticket,
  Wrench,
} from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/StatCard';
import { PRIORITY_LABELS, ROLE_LABELS, STATUS_LABELS } from '../utils/labels';

function count(metrics, key, value) {
  const list = metrics?.[key] ?? [];
  return list.find((item) => item[key === 'byStatus' ? 'status' : 'priority'] === value)?.count ?? 0;
}

function BarList({ items, labelKey, labels }) {
  const max = Math.max(1, ...items.map((item) => item.count));

  return (
    <div className="bar-list">
      {items.map((item) => (
        <div className="bar-row" key={item[labelKey]}>
          <span className="bar-row__label">{labels[item[labelKey]] || item[labelKey]}</span>
          <div className="bar-row__track">
            <div
              className="bar-row__fill"
              style={{ width: `${Math.round((item.count / max) * 100)}%` }}
            />
          </div>
          <strong className="bar-row__value">{item.count}</strong>
        </div>
      ))}
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api
      .get('/incidences/stats')
      .then((data) => {
        if (active) setMetrics(data.metrics);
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

  const role = user?.role;
  const isStaff = role === 'COORDINADOR' || role === 'ADMINISTRADOR';

  return (
    <div className="stack-lg">
      <header className="page-header">
        <div>
          <h2>Hola, {user?.name?.split(' ')[0]}</h2>
          <p className="page-subtitle">
            {ROLE_LABELS[role]} · {isStaff ? 'Vista global del sistema' : 'Resumen de tu actividad'}
          </p>
        </div>
        <div className="page-actions">
          <Link className="btn btn--ghost" to="/incidences">
            <Ticket size={16} /> Ver incidencias
          </Link>
          <Link className="btn btn--primary" to="/incidences/new">
            <PlusCircle size={16} /> Reportar incidencia
          </Link>
        </div>
      </header>

      {error ? (
        <div className="alert alert--error">
          <AlertCircle size={18} /> {error}
        </div>
      ) : null}

      {loading ? (
        <div className="card empty">
          <div className="spinner" />
          <p>Cargando métricas…</p>
        </div>
      ) : null}

      {!loading && metrics ? (
        <>
          {(role === 'ALUMNO' || role === 'DOCENTE') && (
            <>
              <div className="grid grid--stats">
                <StatCard label="Mis incidencias" value={count(metrics, 'byStatus', 'PENDIENTE') + count(metrics, 'byStatus', 'ASIGNADA') + count(metrics, 'byStatus', 'EN_PROCESO') + count(metrics, 'byStatus', 'RESUELTA') + count(metrics, 'byStatus', 'CANCELADA')} icon={ClipboardList} />
                <StatCard label="Pendientes" value={count(metrics, 'byStatus', 'PENDIENTE')} tone="amber" icon={Clock} />
                <StatCard label="En proceso" value={count(metrics, 'byStatus', 'EN_PROCESO')} tone="indigo" icon={Wrench} />
                <StatCard label="Resueltas" value={count(metrics, 'byStatus', 'RESUELTA')} tone="green" icon={CheckCircle2} />
              </div>

              <div className="grid grid--two">
                <section className="card">
                  <h3>Por estado</h3>
                  <BarList items={metrics.byStatus} labelKey="status" labels={STATUS_LABELS} />
                </section>
                <section className="card">
                  <h3>Por prioridad</h3>
                  <BarList items={metrics.byPriority} labelKey="priority" labels={PRIORITY_LABELS} />
                </section>
              </div>
            </>
          )}

          {role === 'SOPORTE' && (
            <>
              <div className="grid grid--stats">
                <StatCard label="Asignadas a mí" value={metrics.totals.assignedToMe} icon={Ticket} />
                <StatCard label="Disponibles sin asignar" value={metrics.totals.availablePending} tone="amber" icon={ClipboardList} />
                <StatCard label="Resueltas por mí" value={metrics.totals.resolvedByMe} tone="green" icon={CheckCircle2} />
              </div>

              <div className="grid grid--two">
                <section className="card">
                  <h3>Mis asignadas por estado</h3>
                  <BarList items={metrics.byStatus} labelKey="status" labels={STATUS_LABELS} />
                </section>
                <section className="card">
                  <h3>Mis asignadas por prioridad</h3>
                  <BarList items={metrics.byPriority} labelKey="priority" labels={PRIORITY_LABELS} />
                </section>
              </div>

              <Link className="card quick-link" to="/assignments">
                <Inbox size={22} />
                <div>
                  <strong>Ir a mi bandeja operativa</strong>
                  <span>Revisa las incidencias asignadas y su avance</span>
                </div>
              </Link>
            </>
          )}

          {isStaff && (
            <>
              <div className="grid grid--stats">
                <StatCard label="Total de incidencias" value={metrics.totals.total} icon={ClipboardList} />
                <StatCard label="Pendientes" value={count(metrics, 'byStatus', 'PENDIENTE')} tone="amber" icon={Clock} />
                <StatCard label="En proceso" value={count(metrics, 'byStatus', 'EN_PROCESO')} tone="indigo" icon={Wrench} />
                <StatCard label="Resueltas" value={count(metrics, 'byStatus', 'RESUELTA')} tone="green" icon={CheckCircle2} />
              </div>

              <div className="grid grid--two">
                <section className="card">
                  <h3>Incidencias por estado</h3>
                  <BarList items={metrics.byStatus} labelKey="status" labels={STATUS_LABELS} />
                </section>
                <section className="card">
                  <h3>Incidencias por prioridad</h3>
                  <BarList items={metrics.byPriority} labelKey="priority" labels={PRIORITY_LABELS} />
                </section>
              </div>

              <section className="card">
                <h3>Incidencias por categoría</h3>
                <BarList items={metrics.byCategory} labelKey="name" labels={{}} />
              </section>
            </>
          )}
        </>
      ) : null}
    </div>
  );
}
