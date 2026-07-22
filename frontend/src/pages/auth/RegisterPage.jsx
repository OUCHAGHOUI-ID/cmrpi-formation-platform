import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LoaderCircle, UserPlus, Mail, Phone, MapPin, User } from 'lucide-react';
import { register as registerService } from '../../services/auth.service';
import './auth.css';

const initialState = {
  first_name: '',
  last_name: '',
  email: '',
  phone: '',
  address: '',
  password: '',
  confirm_password: '',
};

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialState);
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const [success, setSuccess] = useState('');

  const validate = () => {
    const nextErrors = {};
    if (!form.first_name.trim()) nextErrors.first_name = 'Le prénom est obligatoire.';
    if (!form.last_name.trim()) nextErrors.last_name = 'Le nom est obligatoire.';
    if (!form.email.trim()) nextErrors.email = 'L\'email est obligatoire.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) nextErrors.email = 'Email invalide.';
    if (!form.phone.trim()) nextErrors.phone = 'Le téléphone est obligatoire.';
    if (!form.address.trim()) nextErrors.address = 'L\'adresse est obligatoire.';
    if (!form.password) nextErrors.password = 'Le mot de passe est obligatoire.';
    else if (form.password.length < 6) nextErrors.password = 'Le mot de passe doit contenir au moins 6 caractères.';
    if (!form.confirm_password) nextErrors.confirm_password = 'La confirmation est obligatoire.';
    else if (form.confirm_password !== form.password) nextErrors.confirm_password = 'La confirmation ne correspond pas.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError('');
    setSuccess('');
    if (!validate()) return;

    setLoading(true);
    try {
      await registerService({ ...form, role_name: 'Apprenant' });
      setSuccess('Inscription réussie. Vous pouvez maintenant vous connecter.');
      setTimeout(() => navigate('/login', { replace: true }), 1200);
    } catch (error) {
      setServerError(error.message || 'Échec de l\'inscription.');
    } finally {
      setLoading(false);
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
            <h1>Rejoignez le réseau CMRPI</h1>
            <p>Créez votre compte et accédez à une plateforme complète de formations certifiantes.</p>
          </div>

          <div className="auth-features">
            <div className="auth-feature-item">Formations reconnues et certifiantes</div>
            <div className="auth-feature-item">Parcours professionnel personnalisé</div>
            <div className="auth-feature-item">Accès à une communauté d'experts</div>
            <div className="auth-feature-item">Suivi et accompagnement continu</div>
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
                <UserPlus size={32} />
              </div>
              <h2>Créer un compte</h2>
              <p>Rejoignez la plateforme CMRPI</p>
            </div>

            <form onSubmit={handleSubmit} className="auth-form" noValidate>
              {/* First Name & Last Name - Grid */}
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Prénom</label>
                  <div className="form-input-wrapper">
                    <User size={18} className="form-input-icon" />
                    <input
                      type="text"
                      value={form.first_name}
                      onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                      className="form-input"
                      placeholder="Votre prénom"
                    />
                  </div>
                  {errors.first_name && <p className="form-error">{errors.first_name}</p>}
                </div>

                <div className="form-group">
                  <label className="form-label">Nom</label>
                  <div className="form-input-wrapper">
                    <User size={18} className="form-input-icon" />
                    <input
                      type="text"
                      value={form.last_name}
                      onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                      className="form-input"
                      placeholder="Votre nom"
                    />
                  </div>
                  {errors.last_name && <p className="form-error">{errors.last_name}</p>}
                </div>
              </div>

              {/* Email */}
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

              {/* Phone */}
              <div className="form-group">
                <label className="form-label">Téléphone</label>
                <div className="form-input-wrapper">
                  <Phone size={18} className="form-input-icon" />
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="form-input"
                    placeholder="+212 6XX XXX XXX"
                  />
                </div>
                {errors.phone && <p className="form-error">{errors.phone}</p>}
              </div>

              {/* Address */}
              <div className="form-group">
                <label className="form-label">Adresse</label>
                <div className="form-input-wrapper">
                  <MapPin size={18} className="form-input-icon" />
                  <input
                    type="text"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    className="form-input"
                    placeholder="Votre adresse complète"
                  />
                </div>
                {errors.address && <p className="form-error">{errors.address}</p>}
              </div>

              {/* Password */}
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

              {/* Confirm Password */}
              <div className="form-group">
                <label className="form-label">Confirmer le mot de passe</label>
                <div className="form-input-wrapper">
                  <div className="form-input-icon">🔒</div>
                  <input
                    type={showConfirm ? 'text' : 'password'}
                    value={form.confirm_password}
                    onChange={(e) => setForm({ ...form, confirm_password: e.target.value })}
                    className="form-input"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((prev) => !prev)}
                    className="form-password-toggle"
                  >
                    {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {errors.confirm_password && <p className="form-error">{errors.confirm_password}</p>}
              </div>

              {/* Alerts */}
              {serverError && <div className="alert alert-error">{serverError}</div>}
              {success && <div className="alert alert-success">{success}</div>}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary"
              >
                {loading && <LoaderCircle className="btn-loading" size={18} />}
                {loading ? 'Inscription...' : 'S\'inscrire'}
              </button>
            </form>

            <div className="auth-footer">
              <span>Vous avez déjà un compte? </span>
              <Link to="/login">Se connecter</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
