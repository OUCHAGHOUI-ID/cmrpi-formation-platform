import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LoaderCircle, LogIn, Mail } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { getDashboardPath } from '../../utils/roleUtils';
import './auth.css';

const initialState = {
  email: 'idriss@gmail.com',
  password: '123456',
};

export default function LoginPage() {
  const navigate = useNavigate();
  const { login, loading } = useAuthStore();
  const [form, setForm] = useState(initialState);
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');

  const validate = () => {
    const nextErrors = {};
    if (!form.email.trim()) nextErrors.email = 'L\'email est obligatoire.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) nextErrors.email = 'Email invalide.';
    if (!form.password) nextErrors.password = 'Le mot de passe est obligatoire.';
    if (form.password && form.password.length < 6) nextErrors.password = 'Le mot de passe doit contenir au moins 6 caractères.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const resolvePendingRegistration = (roleName) => {
    const raw = sessionStorage.getItem('pendingRegistration');
    if (!raw) return null;

    let parsed = null;
    try {
      parsed = JSON.parse(raw);
    } catch {
      sessionStorage.removeItem('pendingRegistration');
      return null;
    }

    const formationId = parsed?.formationId;
    const validFormationId = formationId !== undefined && formationId !== null && String(formationId).trim() !== '';
    if (!validFormationId) {
      sessionStorage.removeItem('pendingRegistration');
      return null;
    }

    const normalizedRole = (roleName || '').toString().toLowerCase();
    const isApprenant = normalizedRole.includes('apprenant') || normalizedRole.includes('étudiant') || normalizedRole.includes('etudiant');

    if (!isApprenant) {
      sessionStorage.removeItem('pendingRegistration');
      return null;
    }

    sessionStorage.removeItem('pendingRegistration');
    return String(formationId);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError('');
    if (!validate()) return;

    try {
      const data = await login(form);
      const roleName = data?.user?.role_name || data?.user?.role || '';
      const pendingFormationId = resolvePendingRegistration(roleName);

      if (pendingFormationId) {
        navigate(`/formations/${pendingFormationId}/inscription`, { replace: true });
        return;
      }

      const destination = getDashboardPath(roleName);
      navigate(destination, { replace: true });
    } catch (error) {
      setServerError(error.message || 'Échec de la connexion.');
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-wrapper">
        <div className="auth-left-panel">
          <div className="auth-left-content">
            <div className="auth-logo-badge">
              <span>✓</span>
              CMRPI
            </div>
            <h1>Accédez à votre espace de formation</h1>
            <p>Une plateforme moderne pour gérer vos formations, inscriptions et parcours professionnel.</p>
          </div>

          <div className="auth-features">
            <div className="auth-feature-item">Formations certifiantes reconnues</div>
            <div className="auth-feature-item">Parcours personnalisés et adaptatifs</div>
            <div className="auth-feature-item">Accompagnement expert 24/7</div>
            <div className="auth-feature-item">Communauté d'apprenants active</div>
          </div>
        </div>

        <div className="auth-right-panel">
          <div className="auth-form-card">
            <div className="auth-brand" aria-label="CMRPI">
              <span>CM</span>
              <strong>CMRPI</strong>
            </div>
            <div className="auth-header">
              <div className="auth-logo-icon">
                <LogIn size={32} />
              </div>
              <h2>Connexion</h2>
              <p>Bienvenue sur la plateforme CMRPI</p>
            </div>

            <form onSubmit={handleSubmit} className="auth-form" noValidate>
              <div className="form-group">
                <label className="form-label">Email</label>
                <div className="form-input-wrapper">
                  <Mail size={18} className="form-input-icon" />
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="form-input"
                    placeholder="vous@exemple.com"
                  />
                </div>
                {errors.email && <p className="form-error">{errors.email}</p>}
              </div>

              <div className="form-group">
                <label className="form-label">Mot de passe</label>
                <div className="form-input-wrapper">
                  <div className="form-input-icon">🔒</div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    className="form-input"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="form-password-toggle"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {errors.password && <p className="form-error">{errors.password}</p>}
              </div>

              {serverError && <div className="alert alert-error">{serverError}</div>}

              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary"
              >
                {loading && <LoaderCircle className="btn-loading" size={18} />}
                {loading ? 'Connexion...' : 'Se connecter'}
              </button>
            </form>

            <div className="auth-footer">
              <span>Vous n\'avez pas de compte? </span>
              <Link to="/register">Créer un compte</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
