import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute, { RoleRoute } from './components/ProtectedRoute';
import MainLayout from './components/MainLayout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Incidences from './pages/Incidences';
import NewIncidence from './pages/NewIncidence';
import IncidenceDetail from './pages/IncidenceDetail';
import Assignments from './pages/Assignments';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<MainLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/incidences" element={<Incidences />} />
              <Route path="/incidences/new" element={<NewIncidence />} />
              <Route path="/incidences/:id" element={<IncidenceDetail />} />

              <Route element={<RoleRoute roles={['SOPORTE', 'COORDINADOR', 'ADMINISTRADOR']} />}>
                <Route path="/assignments" element={<Assignments />} />
              </Route>
            </Route>
          </Route>

          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
