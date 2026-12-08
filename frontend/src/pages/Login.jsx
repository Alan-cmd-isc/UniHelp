import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, LogIn, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ROLE_LABELS } from '../utils/labels';

const DEMO_USERS = [
  { role: 'ALUMNO', email: 'alumno@unihelp.edu' },
  { role: 'DOCENTE', email: 'docente@unihelp.edu' },
  { role: 'SOPORTE', email: 'soporte@unihelp.edu' },
  { role: 'COORDINADOR', email: 'coordinador@unihelp.edu' },
  { role: 'ADMINISTRADOR', email: 'admin@unihelp.edu' },
];

const DEMO_PASSWORD = 'Admin123!';

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [demoLoading, setDemoLoading] = useState('');

  if (user) return <Navigate to="/dashboard" replace />;

  const doLogin = async (mail, pass) => {
    setError('');
    await login(mail, pass);
    navigate('/dashboard', { replace: true });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      await doLogin(email.trim(), password);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemo = async (demoEmail) => {
    setDemoLoading(demoEmail);
    try {
      await doLogin(demoEmail, DEMO_PASSWORD);
    } catch (err) {
      setError(err.message);
    } finally {
      setDemoLoading('');
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">
          <div className="brand-mark brand-mark--lg">U</div>
          <div>
            <h1>UniHelp</h1>
            <p>Sistema Centralizado de Reportes e Incidencias</p>
          </div>
        </div>

        {location.state?.registered ? (
          <div className="alert alert--success">
            <CheckCircle2 size={18} />
            Cuenta creada correctamente. Ya puedes iniciar sesión.
          </div>
        ) : null}

        {error ? (
          <div className="alert alert--error">
            <AlertCircle size={18} />
            {error}
          </div>
        ) : null}

        <form className="stack" onSubmit={handleSubmit}>
          <label className="field">
            <span>Correo institucional</span>
            <input
              type="email"
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="usuario@unihelp.edu"
              autoComplete="email"
              required
            />
          </label>

          <label className="field">
            <span>Contraseña</span>
            <input
              type="password"
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
              required
            />
          </label>

          <button type="submit" className="btn btn--primary btn--full" disabled={submitting}>
            <LogIn size={18} />
            {submitting ? 'Ingresando…' : 'Iniciar sesión'}
          </button>
        </form>

        <div className="demo-block">
          <div className="demo-block__title">
            <ShieldCheck size={16} />
            Acceso rápido de demostración
          </div>
          <p className="demo-block__hint">
            Contraseña para todos los perfiles: <code>{DEMO_PASSWORD}</code>
          </p>
          <div className="demo-grid">
            {DEMO_USERS.map((demo) => (
              <button
                key={demo.role}
                type="button"
                className="demo-btn"
                onClick={() => handleDemo(demo.email)}
                disabled={Boolean(demoLoading)}
              >
                <strong>{ROLE_LABELS[demo.role]}</strong>
                <span>{demoLoading === demo.email ? 'Ingresando…' : demo.email}</span>
              </button>
            ))}
          </div>
        </div>

        <p className="auth-footer">
          ¿No tienes cuenta? <Link to="/register">Regístrate como alumno</Link>
        </p>
      </div>
    </div>
  );
}
