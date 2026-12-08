import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  const handleChange = (event) => {
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (form.password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres.');
      return;
    }

    if (form.password !== form.confirm) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    setSubmitting(true);
    try {
      await register({ name: form.name.trim(), email: form.email.trim(), password: form.password });
      navigate('/login', { replace: true, state: { registered: true } });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">
          <div className="brand-mark brand-mark--lg">U</div>
          <div>
            <h1>Crear cuenta</h1>
            <p>Registro público de alumnos</p>
          </div>
        </div>

        {error ? (
          <div className="alert alert--error">
            <AlertCircle size={18} />
            {error}
          </div>
        ) : null}

        <form className="stack" onSubmit={handleSubmit}>
          <label className="field">
            <span>Nombre completo</span>
            <input
              name="name"
              className="input"
              value={form.name}
              onChange={handleChange}
              placeholder="Ana Martínez"
              required
            />
          </label>

          <label className="field">
            <span>Correo institucional</span>
            <input
              name="email"
              type="email"
              className="input"
              value={form.email}
              onChange={handleChange}
              placeholder="ana@unihelp.edu"
              required
            />
          </label>

          <label className="field">
            <span>Contraseña</span>
            <input
              name="password"
              type="password"
              className="input"
              value={form.password}
              onChange={handleChange}
              placeholder="Mínimo 8 caracteres"
              required
            />
          </label>

          <label className="field">
            <span>Confirmar contraseña</span>
            <input
              name="confirm"
              type="password"
              className="input"
              value={form.confirm}
              onChange={handleChange}
              placeholder="Repite la contraseña"
              required
            />
          </label>

          <button type="submit" className="btn btn--primary btn--full" disabled={submitting}>
            <UserPlus size={18} />
            {submitting ? 'Creando cuenta…' : 'Registrarme'}
          </button>
        </form>

        <p className="auth-footer">
          ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
        </p>
      </div>
    </div>
  );
}
