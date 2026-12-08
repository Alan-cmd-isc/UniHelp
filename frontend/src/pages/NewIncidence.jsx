import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Send } from 'lucide-react';
import { api } from '../api/client';
import { PRIORITIES, PRIORITY_LABELS } from '../utils/labels';

const INITIAL_FORM = {
  title: '',
  description: '',
  location: '',
  categoryId: '',
  priority: 'MEDIA',
};

export default function NewIncidence() {
  const navigate = useNavigate();
  const [form, setForm] = useState(INITIAL_FORM);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .get('/categories')
      .then((data) => setCategories(data.categories))
      .catch((err) => setError(err.message));
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!form.location.trim()) {
      setError('La ubicación (aula o laboratorio) es obligatoria.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await api.post('/incidences', {
        title: form.title.trim(),
        description: form.description.trim(),
        location: form.location.trim(),
        categoryId: Number(form.categoryId),
        priority: form.priority,
      });
      navigate(`/incidences/${data.incidence.id}`, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="stack-lg">
      <header className="page-header">
        <div>
          <h2>Reportar incidencia</h2>
          <p className="page-subtitle">Describe el problema e indica el aula o laboratorio exacto.</p>
        </div>
        <Link className="btn btn--ghost" to="/incidences">
          <ArrowLeft size={16} /> Volver al listado
        </Link>
      </header>

      {error ? (
        <div className="alert alert--error">
          <AlertCircle size={18} /> {error}
        </div>
      ) : null}

      <form className="card form-card" onSubmit={handleSubmit}>
        <label className="field">
          <span>Título *</span>
          <input
            name="title"
            className="input"
            value={form.title}
            onChange={handleChange}
            placeholder="Ej. Proyector del aula A-101 no enciende"
            required
          />
        </label>

        <label className="field">
          <span>Descripción *</span>
          <textarea
            name="description"
            className="textarea"
            rows={4}
            value={form.description}
            onChange={handleChange}
            placeholder="Detalla qué ocurre, desde cuándo y cualquier dato útil."
            required
          />
        </label>

        <div className="form-grid">
          <label className="field">
            <span>Ubicación (aula / laboratorio) *</span>
            <input
              name="location"
              className="input"
              value={form.location}
              onChange={handleChange}
              placeholder="Ej. Laboratorio 3, edificio B"
              required
            />
          </label>

          <label className="field">
            <span>Categoría *</span>
            <select
              name="categoryId"
              className="select"
              value={form.categoryId}
              onChange={handleChange}
              required
            >
              <option value="">Selecciona una categoría</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Prioridad</span>
            <select name="priority" className="select" value={form.priority} onChange={handleChange}>
              {PRIORITIES.map((priority) => (
                <option key={priority} value={priority}>
                  {PRIORITY_LABELS[priority]}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="form-actions">
          <Link className="btn btn--ghost" to="/incidences">
            Cancelar
          </Link>
          <button type="submit" className="btn btn--primary" disabled={submitting}>
            <Send size={16} />
            {submitting ? 'Enviando…' : 'Registrar incidencia'}
          </button>
        </div>
      </form>
    </div>
  );
}
