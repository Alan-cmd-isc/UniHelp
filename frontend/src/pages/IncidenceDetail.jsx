import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  MessageSquare,
  Send,
  UserCheck,
} from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { PriorityBadge, RoleBadge, StatusBadge } from '../components/Badge';
import {
  CLOSED_STATUSES,
  STATUSES,
  STATUS_LABELS,
  TRANSITIONS,
  formatDate,
} from '../utils/labels';

function statusOptionsFor(role, incidence, userId) {
  if (!incidence) return [];

  if (role === 'ADMINISTRADOR') {
    return STATUSES.filter((status) => status !== incidence.status);
  }

  if (role === 'COORDINADOR') {
    return TRANSITIONS[incidence.status] ?? [];
  }

  if (role === 'ALUMNO' || role === 'DOCENTE') {
    return incidence.reporterId === userId && incidence.status === 'PENDIENTE'
      ? ['CANCELADA']
      : [];
  }

  if (role === 'SOPORTE') {
    if (incidence.assigneeId !== userId) return [];
    return (TRANSITIONS[incidence.status] ?? []).filter((status) =>
      ['EN_PROCESO', 'RESUELTA', 'CANCELADA'].includes(status),
    );
  }

  return [];
}

export default function IncidenceDetail() {
  const { id } = useParams();
  const { user } = useAuth();

  const [incidence, setIncidence] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [notice, setNotice] = useState({ type: '', text: '' });
  const [busy, setBusy] = useState(false);

  const [supportUsers, setSupportUsers] = useState([]);
  const [assigneeId, setAssigneeId] = useState('');
  const [statusTarget, setStatusTarget] = useState('');
  const [statusComment, setStatusComment] = useState('');
  const [comment, setComment] = useState('');

  const load = useCallback(async () => {
    try {
      const data = await api.get(`/incidences/${id}`);
      setIncidence(data.incidence);
      setLoadError('');
    } catch (err) {
      setLoadError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const canAssign =
    Boolean(incidence) &&
    ['COORDINADOR', 'ADMINISTRADOR'].includes(user?.role) &&
    !CLOSED_STATUSES.includes(incidence.status);

  useEffect(() => {
    if (!canAssign) return;
    let active = true;
    api
      .get('/users/support')
      .then((data) => {
        if (active) setSupportUsers(data.users);
      })
      .catch(() => {
        if (active) setSupportUsers([]);
      });
    return () => {
      active = false;
    };
  }, [canAssign]);

  const statusOptions = useMemo(
    () => statusOptionsFor(user?.role, incidence, user?.id),
    [user?.role, user?.id, incidence],
  );

  const runAction = async (action, successMessage) => {
    setBusy(true);
    setNotice({ type: '', text: '' });
    try {
      await action();
      setNotice({ type: 'success', text: successMessage });
      await load();
      return true;
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
      return false;
    } finally {
      setBusy(false);
    }
  };

  const handleAssign = async (event) => {
    event.preventDefault();
    if (!assigneeId) {
      setNotice({ type: 'error', text: 'Selecciona un técnico de soporte.' });
      return;
    }
    const ok = await runAction(
      () => api.patch(`/incidences/${id}/assign`, { assigneeId: Number(assigneeId) }),
      'Técnico asignado correctamente.',
    );
    if (ok) setAssigneeId('');
  };

  const handleStatus = async (event) => {
    event.preventDefault();
    if (!statusTarget) {
      setNotice({ type: 'error', text: 'Selecciona el nuevo estado.' });
      return;
    }
    if (['RESUELTA', 'CANCELADA'].includes(statusTarget) && !statusComment.trim()) {
      setNotice({
        type: 'error',
        text: 'El comentario es obligatorio para resolver o cancelar la incidencia.',
      });
      return;
    }
    const ok = await runAction(
      () =>
        api.patch(`/incidences/${id}/status`, {
          status: statusTarget,
          comment: statusComment.trim() || undefined,
        }),
      `Estado actualizado a ${STATUS_LABELS[statusTarget] || statusTarget}.`,
    );
    if (ok) {
      setStatusTarget('');
      setStatusComment('');
    }
  };

  const handleComment = async (event) => {
    event.preventDefault();
    if (!comment.trim()) {
      setNotice({ type: 'error', text: 'Escribe un comentario de seguimiento.' });
      return;
    }
    const ok = await runAction(
      () => api.post(`/incidences/${id}/comments`, { comment: comment.trim() }),
      'Comentario registrado en el historial.',
    );
    if (ok) setComment('');
  };

  if (loading) {
    return (
      <div className="card empty">
        <div className="spinner" />
        <p>Cargando incidencia…</p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="stack-lg">
        <Link className="back-link" to="/incidences">
          <ArrowLeft size={16} /> Volver al listado
        </Link>
        <div className="alert alert--error">
          <AlertCircle size={18} /> {loadError}
        </div>
      </div>
    );
  }

  if (!incidence) return null;

  const isClosed = CLOSED_STATUSES.includes(incidence.status);

  return (
    <div className="stack-lg">
      <header className="page-header">
        <div>
          <Link className="back-link" to="/incidences">
            <ArrowLeft size={16} /> Incidencias
          </Link>
          <h2>{incidence.title}</h2>
          <div className="badge-row">
            <StatusBadge status={incidence.status} />
            <PriorityBadge priority={incidence.priority} />
            <span className="badge badge--muted">{incidence.category?.name}</span>
            <span className="badge badge--muted">#{incidence.id}</span>
          </div>
        </div>
      </header>

      {notice.text ? (
        <div className={`alert alert--${notice.type}`}>
          {notice.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          {notice.text}
        </div>
      ) : null}

      <div className="detail-grid">
        <div className="stack-lg">
          <section className="card">
            <h3>Descripción</h3>
            <p className="pre-line">{incidence.description}</p>
            <div className="meta-grid">
              <div>
                <span className="meta-label">Ubicación</span>
                <span>{incidence.location}</span>
              </div>
              <div>
                <span className="meta-label">Creada</span>
                <span>{formatDate(incidence.createdAt)}</span>
              </div>
              <div>
                <span className="meta-label">Última actualización</span>
                <span>{formatDate(incidence.updatedAt)}</span>
              </div>
            </div>
          </section>

          {canAssign ? (
            <section className="card">
              <h3>
                <UserCheck size={18} /> Asignación de técnico
              </h3>
              <form className="inline-form" onSubmit={handleAssign}>
                <select
                  className="select"
                  value={assigneeId}
                  onChange={(event) => setAssigneeId(event.target.value)}
                >
                  <option value="">Selecciona un técnico de soporte</option>
                  {supportUsers.map((support) => (
                    <option key={support.id} value={support.id}>
                      {support.name} ({support.email})
                    </option>
                  ))}
                </select>
                <button type="submit" className="btn btn--primary" disabled={busy}>
                  <UserCheck size={16} />
                  {incidence.assignee ? 'Reasignar' : 'Asignar'}
                </button>
              </form>
              {supportUsers.length === 0 ? (
                <p className="hint">No hay técnicos de soporte activos disponibles.</p>
              ) : null}
            </section>
          ) : null}

          {statusOptions.length > 0 ? (
            <section className="card">
              <h3>Cambio de estado</h3>
              <form className="stack" onSubmit={handleStatus}>
                <label className="field">
                  <span>Nuevo estado</span>
                  <select
                    className="select"
                    value={statusTarget}
                    onChange={(event) => setStatusTarget(event.target.value)}
                  >
                    <option value="">Selecciona el nuevo estado</option>
                    {statusOptions.map((status) => (
                      <option key={status} value={status}>
                        {STATUS_LABELS[status]}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="field">
                  <span>
                    Comentario
                    {statusTarget === 'RESUELTA' || statusTarget === 'CANCELADA'
                      ? ' (obligatorio)'
                      : ' (opcional)'}
                  </span>
                  <textarea
                    className="textarea"
                    rows={3}
                    value={statusComment}
                    onChange={(event) => setStatusComment(event.target.value)}
                    placeholder="Describe la acción realizada o el motivo del cambio."
                  />
                </label>

                <button type="submit" className="btn btn--primary" disabled={busy}>
                  <Send size={16} />
                  {busy ? 'Guardando…' : 'Actualizar estado'}
                </button>
              </form>
            </section>
          ) : null}

          {!isClosed ? (
            <section className="card">
              <h3>
                <MessageSquare size={18} /> Comentario de seguimiento
              </h3>
              <form className="stack" onSubmit={handleComment}>
                <label className="field">
                  <span>Nota para el historial</span>
                  <textarea
                    className="textarea"
                    rows={3}
                    value={comment}
                    onChange={(event) => setComment(event.target.value)}
                    placeholder="Agrega avances, observaciones o coordinación con el usuario."
                  />
                </label>
                <button type="submit" className="btn btn--ghost" disabled={busy}>
                  <MessageSquare size={16} />
                  Registrar comentario
                </button>
              </form>
            </section>
          ) : null}

          <section className="card">
            <h3>Historial inmutable</h3>
            {incidence.histories.length === 0 ? (
              <p className="hint">Sin registros por ahora.</p>
            ) : (
              <ol className="timeline">
                {incidence.histories.map((entry) => {
                  const isComment = entry.previousStatus === entry.newStatus;
                  return (
                    <li className="timeline__item" key={entry.id}>
                      <span className={`timeline__dot ${isComment ? 'timeline__dot--comment' : ''}`} />
                      <div className="timeline__body">
                        <div className="timeline__head">
                          <strong>{entry.user?.name}</strong>
                          <RoleBadge role={entry.user?.role} />
                          <span className="timeline__date">{formatDate(entry.createdAt)}</span>
                        </div>
                        {isComment ? (
                          <p className="timeline__transition timeline__transition--comment">
                            Comentario de seguimiento
                          </p>
                        ) : (
                          <p className="timeline__transition">
                            {entry.previousStatus
                              ? STATUS_LABELS[entry.previousStatus]
                              : 'Creación'}{' '}
                            → {STATUS_LABELS[entry.newStatus] || entry.newStatus}
                          </p>
                        )}
                        {entry.comment ? <p className="timeline__comment">{entry.comment}</p> : null}
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </section>
        </div>

        <aside className="stack-lg">
          <section className="card">
            <h3>Detalle</h3>
            <dl className="detail-list">
              <div>
                <dt>Solicitante</dt>
                <dd>
                  <span>{incidence.reporter?.name}</span>
                  <RoleBadge role={incidence.reporter?.role} />
                </dd>
              </div>
              <div>
                <dt>Técnico asignado</dt>
                <dd>
                  {incidence.assignee ? (
                    <>
                      <span>{incidence.assignee.name}</span>
                      <RoleBadge role={incidence.assignee.role} />
                    </>
                  ) : (
                    <span className="muted">Sin asignar</span>
                  )}
                </dd>
              </div>
              <div>
                <dt>Categoría</dt>
                <dd>{incidence.category?.name}</dd>
              </div>
              <div>
                <dt>Ubicación</dt>
                <dd>{incidence.location}</dd>
              </div>
              <div>
                <dt>Prioridad</dt>
                <dd>
                  <PriorityBadge priority={incidence.priority} />
                </dd>
              </div>
              <div>
                <dt>Estado</dt>
                <dd>
                  <StatusBadge status={incidence.status} />
                </dd>
              </div>
            </dl>
          </section>
        </aside>
      </div>
    </div>
  );
}
