import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Eye, Filter, Hand, PlusCircle, Ticket } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { PriorityBadge, StatusBadge } from '../components/Badge';
import { PRIORITIES, PRIORITY_LABELS, STATUSES, STATUS_LABELS, formatDate } from '../utils/labels';

const EMPTY_FILTERS = { search: '', status: '', priority: '', categoryId: '' };

export default function Incidences() {
  const { user } = useAuth();
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [incidences, setIncidences] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [takingId, setTakingId] = useState(null);
  const requestId = useRef(0);

  useEffect(() => {
    api
      .get('/categories')
      .then((data) => setCategories(data.categories))
      .catch(() => setCategories([]));
  }, []);

  const fetchIncidences = useCallback(async () => {
    const current = ++requestId.current;
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.set(key, value);
    });
    const query = params.toString();

    setLoading(true);
    try {
      const data = await api.get(`/incidences${query ? `?${query}` : ''}`);
      if (current !== requestId.current) return;
      setIncidences(data.incidences);
      setError('');
    } catch (err) {
      if (current !== requestId.current) return;
      setError(err.message);
    } finally {
      if (current === requestId.current) setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const timer = setTimeout(fetchIncidences, 300);
    return () => clearTimeout(timer);
  }, [fetchIncidences]);

  const handleFilter = (event) => {
    const { name, value } = event.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleTake = async (incidenceId) => {
    setTakingId(incidenceId);
    try {
      await api.patch(`/incidences/${incidenceId}/self-assign`);
      await fetchIncidences();
    } catch (err) {
      setError(err.message);
    } finally {
      setTakingId(null);
    }
  };

  return (
    <div className="stack-lg">
      <header className="page-header">
        <div>
          <h2>Incidencias</h2>
          <p className="page-subtitle">
            {user?.role === 'ALUMNO' || user?.role === 'DOCENTE'
              ? 'Solo ves las incidencias que reportaste'
              : user?.role === 'SOPORTE'
                ? 'Pendientes disponibles y las asignadas a ti'
                : 'Todas las incidencias del sistema'}
          </p>
        </div>
        <Link className="btn btn--primary" to="/incidences/new">
          <PlusCircle size={16} /> Nueva incidencia
        </Link>
      </header>

      <section className="card filters">
        <div className="filters__title">
          <Filter size={16} /> Filtros
        </div>
        <div className="filters__grid">
          <input
            className="input"
            name="search"
            value={filters.search}
            onChange={handleFilter}
            placeholder="Buscar por título, descripción o ubicación"
          />
          <select className="select" name="status" value={filters.status} onChange={handleFilter}>
            <option value="">Todos los estados</option>
            {STATUSES.map((status) => (
              <option key={status} value={status}>
                {STATUS_LABELS[status]}
              </option>
            ))}
          </select>
          <select className="select" name="priority" value={filters.priority} onChange={handleFilter}>
            <option value="">Todas las prioridades</option>
            {PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>
                {PRIORITY_LABELS[priority]}
              </option>
            ))}
          </select>
          <select className="select" name="categoryId" value={filters.categoryId} onChange={handleFilter}>
            <option value="">Todas las categorías</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
        <div className="filters__footer">
          <span>{incidences.length} resultado(s)</span>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => setFilters(EMPTY_FILTERS)}>
            Limpiar filtros
          </button>
        </div>
      </section>

      {error ? (
        <div className="alert alert--error">
          <AlertCircle size={18} /> {error}
        </div>
      ) : null}

      {loading ? (
        <div className="card empty">
          <div className="spinner" />
          <p>Cargando incidencias…</p>
        </div>
      ) : null}

      {!loading && incidences.length === 0 ? (
        <div className="card empty">
          <Ticket size={28} />
          <p>No hay incidencias que coincidan con los filtros.</p>
        </div>
      ) : null}

      {!loading && incidences.length > 0 ? (
        <section className="card table-card">
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Incidencia</th>
                  <th>Categoría</th>
                  <th>Prioridad</th>
                  <th>Estado</th>
                  <th>Reportó</th>
                  <th>Técnico</th>
                  <th>Creada</th>
                  <th aria-label="Acciones" />
                </tr>
              </thead>
              <tbody>
                {incidences.map((incidence) => (
                  <tr key={incidence.id}>
                    <td>
                      <Link className="table-link" to={`/incidences/${incidence.id}`}>
                        {incidence.title}
                      </Link>
                      <span className="table-meta">{incidence.location}</span>
                    </td>
                    <td>{incidence.category?.name}</td>
                    <td>
                      <PriorityBadge priority={incidence.priority} />
                    </td>
                    <td>
                      <StatusBadge status={incidence.status} />
                    </td>
                    <td>
                      <span className="table-meta">{incidence.reporter?.name}</span>
                    </td>
                    <td>
                      <span className="table-meta">{incidence.assignee?.name || 'Sin asignar'}</span>
                    </td>
                    <td>
                      <span className="table-meta">{formatDate(incidence.createdAt)}</span>
                    </td>
                    <td>
                      <div className="row-actions">
                        <Link className="btn btn--ghost btn--sm" to={`/incidences/${incidence.id}`}>
                          <Eye size={14} /> Ver
                        </Link>
                        {user?.role === 'SOPORTE' &&
                        incidence.status === 'PENDIENTE' &&
                        !incidence.assigneeId ? (
                          <button
                            type="button"
                            className="btn btn--primary btn--sm"
                            onClick={() => handleTake(incidence.id)}
                            disabled={takingId === incidence.id}
                          >
                            <Hand size={14} />
                            {takingId === incidence.id ? 'Tomando…' : 'Tomar incidencia'}
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
    </div>
  );
}
